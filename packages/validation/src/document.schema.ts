import { z } from 'zod';

export const DocumentTypeEnum = z.enum([
  'DIPLOME_EXETAT',
  'PIECE_IDENTITE',
  'PHOTO_PASSEPORT',
  'DOCUMENT_OPTIONNEL',
]);

export type DocumentType = z.infer<typeof DocumentTypeEnum>;

export const DocumentMetadataSchema = z.object({
  type: DocumentTypeEnum,
  originalName: z.string().trim().min(1),
  mimeType: z.enum(['application/pdf', 'image/jpeg', 'image/png']),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(5242880, 'La taille du fichier ne peut pas dépasser 5 Mo'),
});

export type DocumentMetadata = z.infer<typeof DocumentMetadataSchema>;
