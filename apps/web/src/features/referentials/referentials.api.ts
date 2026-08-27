import { apiClient } from '../../lib/api-client';

export interface FiliereDTO {
  id: string;
  code: string;
  nom: string;
  mention: string;
  parcours: string;
  description?: string;
}

export interface NiveauDTO {
  id: string;
  code: string;
  libelle: string;
  ordre: number;
}

export async function fetchFilieres(): Promise<FiliereDTO[]> {
  return apiClient<FiliereDTO[]>('/referentials/filieres');
}

export async function fetchNiveaux(): Promise<NiveauDTO[]> {
  return apiClient<NiveauDTO[]>('/referentials/niveaux');
}
