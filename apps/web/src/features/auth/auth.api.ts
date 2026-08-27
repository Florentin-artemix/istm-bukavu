import { apiClient } from '../../lib/api-client';

export interface AdminProfile {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: 'SUPER_ADMIN' | 'AGENT_ACADEMIQUE';
}

export async function loginAdmin(email: string, password: string): Promise<AdminProfile> {
  return apiClient<AdminProfile>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function logoutAdmin(): Promise<void> {
  await apiClient<{ message: string }>('/auth/logout', {
    method: 'POST',
  });
}

export async function fetchAdminProfile(): Promise<AdminProfile> {
  return apiClient<AdminProfile>('/auth/me');
}
