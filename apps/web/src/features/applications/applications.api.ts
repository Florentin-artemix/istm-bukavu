import { apiClient } from '../../lib/api-client';
import { ApplicationSubmissionResult, ApplicationTrackingStatus } from '@istm-bukavu/api-contracts';

/**
 * Envoie le formulaire d'inscription et les pièces justificatives multipart.
 */
export async function submitApplication(formData: FormData): Promise<ApplicationSubmissionResult> {
  return apiClient<ApplicationSubmissionResult>('/applications', {
    method: 'POST',
    body: formData,
  });
}

/**
 * Consulte l'état d'un dossier via son code de suivi unique (sans PII).
 */
export async function trackApplication(code: string): Promise<ApplicationTrackingStatus> {
  return apiClient<ApplicationTrackingStatus>(`/applications/track/${encodeURIComponent(code)}`);
}
