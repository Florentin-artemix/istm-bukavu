import { z } from 'zod';
import { SexeEnum } from './common.schema.js';

// Étape 1 : Identité et Origine/Résidence
export const Step1IdentitySchema = z.object({
  nom: z.string().trim().min(2, 'Nom obligatoire (min 2 caractères)'),
  postnom: z.string().trim().min(2, 'Postnom obligatoire (min 2 caractères)'),
  prenom: z.string().trim().min(2, 'Prénom obligatoire (min 2 caractères)'),
  sexe: SexeEnum,
  dateNaissance: z.coerce.date().refine((date) => {
    const age = (new Date().getTime() - date.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
    return age >= 14 && age <= 75;
  }, 'Âge invalide (doit avoir entre 14 et 75 ans)'),
  lieuNaissance: z.string().trim().min(2, 'Lieu de naissance obligatoire'),
  nationalite: z.string().trim().min(2, 'Nationalité obligatoire').default('Congolaise'),
  provinceOrigine: z.string().trim().min(2, 'Province d’origine obligatoire'),
  villeTerritoire: z.string().trim().min(2, 'Ville/Territoire obligatoire'),
  commune: z.string().trim().min(2, 'Commune obligatoire'),
  quartier: z.string().trim().min(2, 'Quartier obligatoire'),
  avenueRue: z.string().trim().min(2, 'Avenue/Rue obligatoire'),
  numeroMaison: z.string().trim().optional().or(z.literal('')),
  typeInscription: z.string().trim().default('Nouvelle inscription'),
});

export type Step1IdentityInput = z.infer<typeof Step1IdentitySchema>;

// Étape 2 : Parcours Scolaire et Choix Académiques (Object base)
export const Step2AcademicObject = z.object({
  ecoleProvenance: z.string().trim().min(2, 'École de provenance obligatoire'),
  optionSecondaire: z.string().trim().min(2, 'Option secondaire obligatoire'),
  pourcentageExetat: z.coerce
    .number()
    .min(50, 'Le pourcentage minimal d’Exetat est 50%')
    .max(100, 'Pourcentage invalide'),
  anneeObtentionExetat: z
    .string()
    .trim()
    .regex(/^\d{4}$/, 'Année d’obtention invalide (ex: 2024)'),
  filiereChoix1Id: z.string().uuid('Veuillez sélectionner une filière principale'),
  niveauChoix1Id: z.string().uuid('Veuillez sélectionner un niveau d’étude'),
  filiereChoix2Id: z.string().uuid().optional().or(z.literal('')),
  niveauChoix2Id: z.string().uuid().optional().or(z.literal('')),
});

export const Step2AcademicSchema = Step2AcademicObject.refine(
  (data) => {
    if (
      data.filiereChoix2Id &&
      data.filiereChoix2Id !== '' &&
      data.filiereChoix1Id === data.filiereChoix2Id
    ) {
      return false;
    }
    return true;
  },
  {
    message: 'Le second choix doit être différent du premier choix',
    path: ['filiereChoix2Id'],
  },
);

export type Step2AcademicInput = z.infer<typeof Step2AcademicSchema>;

// Étape 3 : Filiation et Urgence
export const Step3FamilySchema = z.object({
  nomPere: z.string().trim().min(2, 'Nom du père obligatoire'),
  professionPere: z.string().trim().optional().or(z.literal('')),
  nomMere: z.string().trim().min(2, 'Nom de la mère obligatoire'),
  professionMere: z.string().trim().optional().or(z.literal('')),
  nomTuteur: z.string().trim().min(2, 'Nom de la personne de référence/tuteur obligatoire'),
  telephoneTuteur: z.string().trim().min(8, 'Téléphone du tuteur invalide'),
  relationTuteur: z.string().trim().min(2, 'Relation obligatoire (ex: Père, Oncle, Tuteur)'),
});

export type Step3FamilyInput = z.infer<typeof Step3FamilySchema>;

// Étape 4 : Coordonnées et Motivation
export const Step4ContactSchema = z.object({
  email: z.string().trim().email('Adresse email invalide').toLowerCase(),
  telephone: z.string().trim().min(8, 'Numéro de téléphone invalide'),
  adresseResidence: z.string().trim().min(5, 'Adresse complète obligatoire'),
  lettreMotivation: z
    .string()
    .trim()
    .max(3000, 'La lettre de motivation ne doit pas dépasser 3000 caractères')
    .optional()
    .or(z.literal('')),
});

export type Step4ContactInput = z.infer<typeof Step4ContactSchema>;

// Schéma complet d'inscription (les 4 premières étapes + consentement)
export const CompleteApplicationSchema = Step1IdentitySchema.merge(Step2AcademicObject)
  .merge(Step3FamilySchema)
  .merge(Step4ContactSchema)
  .extend({
    declarationHonneur: z.literal(true, {
      errorMap: () => ({ message: 'Vous devez certifier l’exactitude de vos déclarations' }),
    }),
  })
  .refine(
    (data) => {
      if (
        data.filiereChoix2Id &&
        data.filiereChoix2Id !== '' &&
        data.filiereChoix1Id === data.filiereChoix2Id
      ) {
        return false;
      }
      return true;
    },
    {
      message: 'Le second choix doit être différent du premier choix',
      path: ['filiereChoix2Id'],
    },
  );

export type CompleteApplicationInput = z.infer<typeof CompleteApplicationSchema>;

export const ApplicationStatusEnum = z.enum(['EN_ATTENTE', 'VALIDE', 'REJETE']);
export type ApplicationStatusType = z.infer<typeof ApplicationStatusEnum>;

// Changement de statut de candidature avec machine à états et motif obligatoire
export const UpdateStatusSchema = z
  .object({
    statut: z.enum(['VALIDE', 'REJETE']),
    motifRejet: z.string().trim().optional(),
  })
  .refine(
    (data) => {
      if (data.statut === 'REJETE' && (!data.motifRejet || data.motifRejet.length < 5)) {
        return false;
      }
      return true;
    },
    {
      message: 'Un motif explicite (au moins 5 caractères) est obligatoire en cas de rejet',
      path: ['motifRejet'],
    },
  );

export type UpdateStatusInput = z.infer<typeof UpdateStatusSchema>;

// Filtres et pagination pour la liste des candidatures
export const ApplicationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  statut: ApplicationStatusEnum.optional(),
  filiereId: z.string().uuid().optional(),
  sortBy: z.enum(['createdAt', 'pourcentageExetat', 'nom']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type ApplicationQueryInput = z.infer<typeof ApplicationQuerySchema>;
