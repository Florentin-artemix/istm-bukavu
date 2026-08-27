import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().trim().email('Adresse email invalide').toLowerCase(),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const CreateAdminSchema = z.object({
  nom: z.string().trim().min(2, 'Le nom doit contenir au moins 2 caractères'),
  prenom: z.string().trim().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  email: z.string().trim().email('Adresse email invalide').toLowerCase(),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  role: z.enum(['SUPER_ADMIN', 'AGENT_ACADEMIQUE']),
});

export type CreateAdminInput = z.infer<typeof CreateAdminSchema>;
