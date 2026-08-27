import { Injectable, BadRequestException } from '@nestjs/common';
import * as path from 'path';

export interface FileSignatureValidationResult {
  valid: boolean;
  detectedMime: string | null;
  error?: string;
}

@Injectable()
export class UploadValidationService {
  private static readonly PDF_MAGIC = Buffer.from([0x25, 0x50, 0x44, 0x46]); // %PDF
  private static readonly JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]); // JPEG SOI
  private static readonly PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]); // PNG header

  /**
   * Détecte le type MIME réel d'un tampon binaire en inspectant ses octets magiques (Magic Bytes).
   */
  detectMimeType(buffer: Buffer): 'application/pdf' | 'image/jpeg' | 'image/png' | null {
    if (!buffer || buffer.length < 4) {
      return null;
    }

    // Vérification PDF (%PDF)
    if (buffer.subarray(0, 4).equals(UploadValidationService.PDF_MAGIC)) {
      return 'application/pdf';
    }

    // Vérification JPEG (SOI marker)
    if (buffer.subarray(0, 3).equals(UploadValidationService.JPEG_MAGIC)) {
      return 'image/jpeg';
    }

    // Vérification PNG (8-byte header)
    if (buffer.length >= 8 && buffer.subarray(0, 8).equals(UploadValidationService.PNG_MAGIC)) {
      return 'image/png';
    }

    return null;
  }

  /**
   * Valide rigoureusement un fichier téléversé :
   * 1. Contrôle de taille non nulle et respect du quota
   * 2. Assainissement du nom de fichier original (anti-traversal, suppression caractères dangereux)
   * 3. Vérification des octets magiques (le type binaire réel doit concorder avec l'un des types autorisés)
   * 4. Concordance entre l'extension déclarée et le contenu binaire réel
   */
  validateFile(
    file: Express.Multer.File,
    options: {
      allowedMimes: string[];
      maxSizeBytes: number;
      label: string;
    },
  ): { realMimeType: string; sanitizedOriginalName: string } {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException(`Le fichier pour ${options.label} est vide ou corrompu.`);
    }

    if (file.size > options.maxSizeBytes) {
      const maxMb = Math.round(options.maxSizeBytes / (1024 * 1024));
      throw new BadRequestException(
        `Le fichier ${options.label} dépasse la taille maximale autorisée (${maxMb} Mo).`,
      );
    }

    // Détection des magic bytes
    const detectedMime = this.detectMimeType(file.buffer);
    if (!detectedMime) {
      throw new BadRequestException(
        `Format binaire non reconnu pour ${options.label}. Le fichier ne correspond pas à un document PDF, JPEG ou PNG valide.`,
      );
    }

    if (!options.allowedMimes.includes(detectedMime)) {
      throw new BadRequestException(
        `Le type réel détecté (${detectedMime}) n'est pas autorisé pour ${options.label}. Formats attendus : ${options.allowedMimes.join(', ')}.`,
      );
    }

    // Contrôle de l'extension déclarée vs type binaire réel (empêche .exe ou .php masqué)
    const sanitizedName = this.sanitizeFilename(file.originalname);
    const ext = path.extname(sanitizedName).toLowerCase();
    this.verifyExtensionMatch(ext, detectedMime, options.label);

    return {
      realMimeType: detectedMime,
      sanitizedOriginalName: sanitizedName,
    };
  }

  /**
   * Assainit le nom de fichier original pour affichage et métadonnées en base :
   * - Supprime les chemins relatifs (../, ./)
   * - Élimine les caractères non imprimables ou réservés
   * - Limite la longueur maximale à 150 caractères
   */
  sanitizeFilename(originalName: string): string {
    const basename = path.basename(originalName);
    // Supprime caractères de contrôle, null bytes et séparateurs
    const sanitized = basename
      .replace(/[\x00-\x1f\x80-\x9f]/g, '')
      .replace(/[<>:"/\\|?*]/g, '_')
      .trim();

    return sanitized.substring(0, 150) || 'document_inconnu';
  }

  private verifyExtensionMatch(ext: string, detectedMime: string, label: string): void {
    const validMap: Record<string, string[]> = {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    };

    const expectedExts = validMap[detectedMime];
    if (!expectedExts || !expectedExts.includes(ext)) {
      throw new BadRequestException(
        `Incohérence détectée pour ${label} : l'extension "${ext}" ne correspond pas au format binaire réel (${detectedMime}).`,
      );
    }
  }
}
