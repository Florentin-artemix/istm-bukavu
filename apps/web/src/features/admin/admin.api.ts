import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api-client';
import {
  DashboardStatsResult,
  ApplicationListItem,
  ApplicationDetailResult,
  ApplicationListQuery,
  UpdateApplicationStatusDto,
} from './admin.types';

export interface PaginatedApplicationsResponse {
  items: ApplicationListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function fetchDashboardStats(): Promise<DashboardStatsResult> {
  return apiClient<DashboardStatsResult>('/admin/dashboard/stats');
}

export async function fetchApplications(
  query: ApplicationListQuery = {},
): Promise<PaginatedApplicationsResponse> {
  const params = new URLSearchParams();
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));
  if (query.search) params.set('search', query.search);
  if (query.statut) params.set('statut', query.statut);
  if (query.filiereId) params.set('filiereId', query.filiereId);
  if (query.sortBy) params.set('sortBy', query.sortBy);
  if (query.sortOrder) params.set('sortOrder', query.sortOrder);

  const qs = params.toString();
  return apiClient<PaginatedApplicationsResponse>(`/admin/applications${qs ? `?${qs}` : ''}`);
}

export async function fetchApplicationDetail(id: string): Promise<ApplicationDetailResult> {
  return apiClient<ApplicationDetailResult>(`/admin/applications/${id}`);
}

export async function updateApplicationStatusApi(
  id: string,
  dto: UpdateApplicationStatusDto,
): Promise<ApplicationDetailResult> {
  return apiClient<ApplicationDetailResult>(`/admin/applications/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

// Hooks TanStack Query
export function useDashboardStats() {
  return useQuery({
    queryKey: ['admin', 'dashboard', 'stats'],
    queryFn: fetchDashboardStats,
    refetchInterval: 30000, // rafraîchissement périodique toutes les 30s
  });
}

export function useApplications(query: ApplicationListQuery = {}) {
  return useQuery({
    queryKey: ['admin', 'applications', query],
    queryFn: () => fetchApplications(query),
  });
}

export function useApplicationDetail(id: string) {
  return useQuery({
    queryKey: ['admin', 'applications', id],
    queryFn: () => fetchApplicationDetail(id),
    enabled: !!id,
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateApplicationStatusDto }) =>
      updateApplicationStatusApi(id, dto),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard', 'stats'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'applications'] });
      queryClient.setQueryData(['admin', 'applications', variables.id], data);
    },
  });
}
