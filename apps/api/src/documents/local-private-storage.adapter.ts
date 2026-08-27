import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrivateStoragePort, StoredFileMetadata } from './private-storage.port';
import { env } from '../config/env';
import * as fs from 'fs';
import * as path from 'path';
import { Readable } from 'stream';
import { randomUUID, createHash } from 'crypto';

@Injectable()
export class LocalPrivateStorageAdapter implements PrivateStoragePort {
  private readonly logger = new Logger(LocalPrivateStorageAdapter.name);
  private readonly storageRoot: string;

  constructor() {
    this.storageRoot = path.resolve(process.cwd(), env.PRIVATE_STORAGE_ROOT);
    this.ensureStorageDirectory();
  }

  private ensureStorageDirectory(): void {
    if (!fs.existsSync(this.storageRoot)) {
      fs.mkdirSync(this.storageRoot, { recursive: true });
      this.logger.log(`Répertoire de stockage privé local initialisé : ${this.storageRoot}`);
    }
  }

  /**
   * Enregistre un tampon binaire sous une clé aléatoire non devinable.
   */
  async store(buffer: Buffer, originalName: string, mimeType: string): Promise<StoredFileMetadata> {
    this.ensureStorageDirectory();

    const sanitizedExt = path
      .extname(originalName)
      .toLowerCase()
      .replace(/[^a-z0-9.]/g, '');
    const storageKey = `${randomUUID()}${sanitizedExt}`;
    const destinationPath = path.join(this.storageRoot, storageKey);

    // Calcul d'empreinte cryptographique SHA-256
    const hash = createHash('sha256').update(buffer).digest('hex');

    await fs.promises.writeFile(destinationPath, buffer);

    return {
      storageKey,
      originalName: path.basename(originalName).substring(0, 150),
      mimeType,
      sizeBytes: buffer.length,
      hash,
    };
  }

  /**
   * Ouvre un flux de lecture Readable pour le streaming HTTP direct.
   */
  async getReadStream(storageKey: string): Promise<Readable> {
    const filePath = this.getAbsolutePath(storageKey);
    const fileExists = await this.exists(storageKey);

    if (!fileExists) {
      this.logger.warn(`Fichier physique introuvable pour la clé : ${storageKey}`);
      throw new NotFoundException('Fichier physique introuvable dans le stockage sécurisé.');
    }

    return fs.createReadStream(filePath);
  }

  /**
   * Vérifie l'existence du fichier sur le disque.
   */
  async exists(storageKey: string): Promise<boolean> {
    const filePath = this.getAbsolutePath(storageKey);
    try {
      await fs.promises.access(filePath, fs.constants.R_OK);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Nettoie et supprime le fichier en cas d'annulation ou compensation.
   */
  async delete(storageKey: string): Promise<void> {
    try {
      const filePath = this.getAbsolutePath(storageKey);
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
        this.logger.debug(`Fichier privé supprimé : ${storageKey}`);
      }
    } catch (err) {
      this.logger.error(`Erreur lors de la suppression du fichier ${storageKey} :`, err);
    }
  }

  /**
   * Retourne le chemin physique absolu du fichier stocké.
   */
  getAbsolutePath(storageKey: string): string {
    // Empêche toute tentative de Directory Traversal
    const safeKey = path.basename(storageKey);
    return path.join(this.storageRoot, safeKey);
  }
}
