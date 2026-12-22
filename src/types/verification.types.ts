/** État d'une demande de certification, décidé par les admins. */
export type VerificationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

/** Demande de certification de l'utilisateur connecté (une seule par compte). */
export interface VerificationRequest {
  status: VerificationStatus;
  message: string | null;
  createdAt: string;
}
