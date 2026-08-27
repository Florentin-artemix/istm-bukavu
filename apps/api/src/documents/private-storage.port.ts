import { Readable } from 'stream';

export interface StoredFileMetadata {
  storageKey: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  hash: string;
}

export const PRIVATE_STORAGE_PORT = 'PrivateStoragePort';

export interface PrivateStoragePort {
  /**
   * Enregistre un tampon binaire sous une clé aléatoire et retourne ses métadonnées.
   */
  store(buffer: Buffer, originalName: string, mimeType: string): Promise<StoredFileMetadata>;

  /**
   * Retourne un flux de lecture Readable pour le streaming HTTP contrôlé.
   */
  getReadStream(storageKey: string): Promise<Readable>;

  /**
   * Vérifie l'existence physique du fichier dans le stockage.
   */
  exists(storageKey: string): Promise<boolean>;

  /**
   * Supprime un fichier physique en cas d'erreur ou d'annulation.
   */
  delete(storageKey: string): Promise<void>;

  /**
   * Obtient le chemin physique absolu (si stockage local).
   */
  getAbsolutePath(storageKey: string): string;
}
