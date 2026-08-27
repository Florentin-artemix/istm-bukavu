import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { UploadValidationService } from '../src/documents/upload-validation';
import { LocalPrivateStorageAdapter } from '../src/documents/local-private-storage.adapter';
import { createHash } from 'crypto';

describe('Phase 5 — Sécurisation Documentaire & Stockage Privé', () => {
  const validator = new UploadValidationService();
  const storageAdapter = new LocalPrivateStorageAdapter();

  // Échantillons binaires valides
  const validPdfBuffer = Buffer.from('%PDF-1.5 test content');
  const validJpegBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
  const validPngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);

  // Échantillons invalides / malicieux
  const fakePhpScript = Buffer.from('<?php echo "malicious code"; ?>');
  const fakeExeBuffer = Buffer.from([0x4d, 0x5a, 0x90, 0x00]); // MZ header

  describe('1. Détection des Magic Bytes', () => {
    it('reconnaît la signature binaire d’un vrai document PDF (%PDF)', () => {
      const mime = validator.detectMimeType(validPdfBuffer);
      assert.equal(mime, 'application/pdf');
    });

    it('reconnaît la signature binaire d’une vraie image JPEG (SOI)', () => {
      const mime = validator.detectMimeType(validJpegBuffer);
      assert.equal(mime, 'image/jpeg');
    });

    it('reconnaît la signature binaire d’une vraie image PNG', () => {
      const mime = validator.detectMimeType(validPngBuffer);
      assert.equal(mime, 'image/png');
    });

    it('retourne null pour un fichier texte ou exécutable inconnu', () => {
      assert.equal(validator.detectMimeType(fakePhpScript), null);
      assert.equal(validator.detectMimeType(fakeExeBuffer), null);
    });

    it('retourne null pour un tampon trop court (< 4 octets)', () => {
      assert.equal(validator.detectMimeType(Buffer.from([0x01, 0x02])), null);
    });
  });

  describe('2. Validation stricte des fichiers téléversés', () => {
    it('valide avec succès un fichier PDF conforme', () => {
      const file = {
        fieldname: 'diplome',
        originalname: 'mon_diplome.pdf',
        encoding: '7bit',
        mimetype: 'application/pdf',
        size: validPdfBuffer.length,
        buffer: validPdfBuffer,
      } as Express.Multer.File;

      const result = validator.validateFile(file, {
        allowedMimes: ['application/pdf'],
        maxSizeBytes: 5 * 1024 * 1024,
        label: 'Diplôme',
      });

      assert.equal(result.realMimeType, 'application/pdf');
      assert.equal(result.sanitizedOriginalName, 'mon_diplome.pdf');
    });

    it('rejette un script PHP déguisé en .pdf (incohérence magic bytes)', () => {
      const file = {
        fieldname: 'diplome',
        originalname: 'diplome_truque.pdf',
        encoding: '7bit',
        mimetype: 'application/pdf',
        size: fakePhpScript.length,
        buffer: fakePhpScript,
      } as Express.Multer.File;

      assert.throws(
        () =>
          validator.validateFile(file, {
            allowedMimes: ['application/pdf'],
            maxSizeBytes: 5 * 1024 * 1024,
            label: 'Diplôme',
          }),
        /Format binaire non reconnu/i,
      );
    });

    it('rejette un fichier avec extension trompeuse (PNG binaire nommé .jpg)', () => {
      const file = {
        fieldname: 'photo',
        originalname: 'photo.jpg',
        encoding: '7bit',
        mimetype: 'image/jpeg',
        size: validPngBuffer.length,
        buffer: validPngBuffer,
      } as Express.Multer.File;

      assert.throws(
        () =>
          validator.validateFile(file, {
            allowedMimes: ['image/jpeg', 'image/png'],
            maxSizeBytes: 2 * 1024 * 1024,
            label: 'Photo',
          }),
        /Incohérence détectée/i,
      );
    });

    it('rejette un fichier dépassant la limite de taille', () => {
      const file = {
        fieldname: 'diplome',
        originalname: 'gros_fichier.pdf',
        encoding: '7bit',
        mimetype: 'application/pdf',
        size: 10 * 1024 * 1024,
        buffer: validPdfBuffer,
      } as Express.Multer.File;

      assert.throws(
        () =>
          validator.validateFile(file, {
            allowedMimes: ['application/pdf'],
            maxSizeBytes: 5 * 1024 * 1024,
            label: 'Diplôme',
          }),
        /dépasse la taille maximale/i,
      );
    });
  });

  describe('3. Assainissement du nom de fichier original (Anti-Traversal)', () => {
    it('élimine les tentatives de traversée de répertoire (../../)', () => {
      const sanitized = validator.sanitizeFilename('../../../etc/passwd.pdf');
      assert.equal(sanitized, 'passwd.pdf');
      assert.equal(sanitized.includes('..'), false);
      assert.equal(sanitized.includes('/'), false);
    });

    it('supprime les caractères de contrôle et caractères interdits', () => {
      const sanitized = validator.sanitizeFilename('test\x00<bad>:file.png');
      assert.equal(sanitized, 'test_bad__file.png');
    });
  });

  describe('4. Stockage Privé Local & Streaming', () => {
    it('enregistre un document avec hash SHA-256 exact et permet sa suppression', async () => {
      const testBuffer = Buffer.from('%PDF-1.4 test secure storage');
      const expectedHash = createHash('sha256').update(testBuffer).digest('hex');

      const meta = await storageAdapter.store(testBuffer, 'test_diplome.pdf', 'application/pdf');

      assert.equal(meta.hash, expectedHash);
      assert.equal(meta.sizeBytes, testBuffer.length);
      assert.equal(meta.originalName, 'test_diplome.pdf');

      // Vérification physique de l'existence
      const existsBefore = await storageAdapter.exists(meta.storageKey);
      assert.equal(existsBefore, true);

      // Vérification de l'ouverture et lecture du flux de streaming
      const stream = await storageAdapter.getReadStream(meta.storageKey);
      let chunksRead = 0;
      for await (const chunk of stream) {
        chunksRead += chunk.length;
      }
      assert.equal(chunksRead, testBuffer.length);

      // Suppression et nettoyage après fermeture du flux
      await storageAdapter.delete(meta.storageKey);
      const existsAfter = await storageAdapter.exists(meta.storageKey);
      assert.equal(existsAfter, false);
    });
  });
});
