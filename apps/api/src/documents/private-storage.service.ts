import { Injectable } from '@nestjs/common';
import { LocalPrivateStorageAdapter } from './local-private-storage.adapter';
import { StoredFileMetadata } from './private-storage.port';
import { Readable } from 'stream';

export type { StoredFileMetadata } from './private-storage.port';

@Injectable()
export class PrivateStorageService {
  constructor(private readonly adapter: LocalPrivateStorageAdapter) {}

  /**
   * Enregistre un fichier téléversé dans le stockage privé via l'adaptateur.
   */
  async storeFile(file: Express.Multer.File): Promise<StoredFileMetadata> {
    return this.adapter.store(file.buffer, file.originalname, file.mimetype);
  }

  /**
   * Obtient un flux de lecture Readable pour le streaming HTTP du document.
   */
  async getReadStream(storageKey: string): Promise<Readable> {
    return this.adapter.getReadStream(storageKey);
  }

  /**
   * Vérifie l'existence du fichier dans le stockage.
   */
  async exists(storageKey: string): Promise<boolean> {
    return this.adapter.exists(storageKey);
  }

  /**
   * Supprime un fichier stocké en cas d'erreur ou compensation.
   */
  async deleteFile(storageKey: string): Promise<void> {
    return this.adapter.delete(storageKey);
  }

  /**
   * Retourne le chemin physique absolu du fichier stocké.
   */
  getAbsolutePath(storageKey: string): string {
    return this.adapter.getAbsolutePath(storageKey);
  }
}
