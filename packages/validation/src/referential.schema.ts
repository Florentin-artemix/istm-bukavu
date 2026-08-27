import { z } from 'zod';

export const CreateFiliereSchema = z.object({
  code: z.string().trim().min(2).max(20).toUpperCase(),
  nom: z.string().trim().min(2),
  mention: z.string().trim().min(2),
  parcours: z.string().trim().min(2),
  description: z.string().trim().optional(),
  active: z.boolean().default(true),
});

export type CreateFiliereInput = z.infer<typeof CreateFiliereSchema>;

export const CreateNiveauSchema = z.object({
  code: z.string().trim().min(1).max(10).toUpperCase(),
  libelle: z.string().trim().min(2),
  ordre: z.number().int().min(1).default(1),
  actif: z.boolean().default(true),
});

export type CreateNiveauInput = z.infer<typeof CreateNiveauSchema>;
