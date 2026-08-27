import { useQuery } from '@tanstack/react-query';
import { fetchFilieres, fetchNiveaux, FiliereDTO, NiveauDTO } from './referentials.api';

export function useFilieres() {
  return useQuery<FiliereDTO[], Error>({
    queryKey: ['referentials', 'filieres'],
    queryFn: fetchFilieres,
    staleTime: 1000 * 60 * 30, // Cache 30 minutes
  });
}

export function useNiveaux() {
  return useQuery<NiveauDTO[], Error>({
    queryKey: ['referentials', 'niveaux'],
    queryFn: fetchNiveaux,
    staleTime: 1000 * 60 * 30, // Cache 30 minutes
  });
}
