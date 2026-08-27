export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta: {
    requestId: string;
    timestamp: string;
    pagination?:
      | {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        }
      | undefined;
  };
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  fields?: Record<string, string[]> | undefined;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
  meta: {
    requestId: string;
    timestamp: string;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export type ApplicationStatus = 'EN_ATTENTE' | 'VALIDE' | 'REJETE';

export interface ApplicationTrackingStatus {
  codeSuivi: string;
  statut: ApplicationStatus;
  dateSoumission: string;
  filiereNom: string;
  niveauLibelle: string;
  motifRejet?: string | null | undefined;
}

export interface ApplicationSubmissionResult {
  id: string;
  codeSuivi: string;
  nom: string;
  postnom: string;
  prenom: string;
  email: string;
  statut: ApplicationStatus;
  filiereNom: string;
  niveauLibelle: string;
  dateSoumission: string;
}

export interface ApplicationListItem {
  id: string;
  codeSuivi: string;
  nom: string;
  postnom: string;
  prenom: string;
  sexe: 'M' | 'F';
  email: string;
  telephone: string;
  filiereNom: string;
  niveauLibelle: string;
  pourcentageExetat: number;
  statut: ApplicationStatus;
  createdAt: string;
}

export interface ApplicationDocumentMetadata {
  id: string;
  type: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  downloadUrl: string;
}

export interface ApplicationDetailResult {
  id: string;
  codeSuivi: string;

  // Identité & Naissance
  nom: string;
  postnom: string;
  prenom: string;
  sexe: 'M' | 'F';
  dateNaissance: string;
  lieuNaissance: string;
  nationalite: string;
  provinceOrigine: string;
  villeTerritoire: string;
  commune: string;
  quartier: string;
  avenueRue: string;
  numeroMaison?: string | undefined;
  typeInscription: string;

  // Scolarité & Choix
  ecoleProvenance: string;
  optionSecondaire: string;
  pourcentageExetat: number;
  anneeObtentionExetat: string;
  filiereChoix1: { id: string; nom: string; code: string; mention: string };
  niveauChoix1: { id: string; libelle: string; code: string };
  filiereChoix2?: { id: string; nom: string; code: string; mention: string } | null | undefined;
  niveauChoix2?: { id: string; libelle: string; code: string } | null | undefined;

  // Filiation & Urgence
  nomPere: string;
  professionPere?: string | undefined;
  nomMere: string;
  professionMere?: string | undefined;
  nomTuteur: string;
  telephoneTuteur: string;
  relationTuteur: string;

  // Contact
  email: string;
  telephone: string;
  adresseResidence: string;
  lettreMotivation?: string | undefined;

  // Décision et statut
  statut: ApplicationStatus;
  motifRejet?: string | null | undefined;
  dateTraitement?: string | null | undefined;
  adminTraitant?: { id: string; nom: string; prenom: string; email: string } | null | undefined;

  // Documents joints
  documents: ApplicationDocumentMetadata[];

  createdAt: string;
  updatedAt: string;
}

export interface DashboardStatsResult {
  totalApplications: number;
  statusCounts: Record<ApplicationStatus, number>;
  filiereCounts: {
    filiereId: string;
    filiereNom: string;
    filiereCode: string;
    count: number;
  }[];
  genderCounts: { M: number; F: number };
  recentApplications: ApplicationListItem[];
}

export interface UpdateApplicationStatusDto {
  statut: ApplicationStatus;
  motifRejet?: string | undefined;
}

export interface ApplicationListQuery {
  page?: number | undefined;
  limit?: number | undefined;
  search?: string | undefined;
  statut?: ApplicationStatus | undefined;
  filiereId?: string | undefined;
  sortBy?: 'createdAt' | 'pourcentageExetat' | 'nom' | undefined;
  sortOrder?: 'asc' | 'desc' | undefined;
}
