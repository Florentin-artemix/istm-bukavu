import { z } from 'zod';

export const SexeEnum = z.enum(['M', 'F']);
export type Sexe = z.infer<typeof SexeEnum>;

export const StatutCandidatureEnum = z.enum(['EN_ATTENTE', 'VALIDE', 'REJETE']);
export type StatutCandidature = z.infer<typeof StatutCandidatureEnum>;

export const RoleAdminEnum = z.enum(['SUPER_ADMIN', 'AGENT_ACADEMIQUE']);
export type RoleAdmin = z.infer<typeof RoleAdminEnum>;

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  statut: StatutCandidatureEnum.optional(),
  filiereId: z.string().uuid().optional(),
});

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;
