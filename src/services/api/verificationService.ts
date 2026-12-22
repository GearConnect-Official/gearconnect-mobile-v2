import { ENV } from '@/config/env';
import type { VerificationRequest } from '@/types/verification.types';

const BASE = ENV.apiUrl;

/** Ne garde que les champs utiles à l'app (l'API renvoie aussi l'utilisateur). */
function toVerificationRequest(raw: VerificationRequest): VerificationRequest {
  return { status: raw.status, message: raw.message ?? null, createdAt: raw.createdAt };
}

/** Récupère ma demande de certification (GET /users/verification/request/check), ou null si je n'en ai pas. */
export async function getMyVerificationRequest(token: string): Promise<VerificationRequest | null> {
  const res = await fetch(`${BASE}/users/verification/request/check`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error('Impossible de charger ta demande de certification.');
  }
  return toVerificationRequest(await res.json());
}

/** Envoie ma demande de certification (POST /users/verification/request) ; remplace une demande refusée. */
export async function sendVerificationRequest(
  message: string,
  token: string,
): Promise<VerificationRequest> {
  const res = await fetch(`${BASE}/users/verification/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ message }),
  });
  if (res.status === 400) {
    throw new Error('Ton compte est déjà certifié ou ta demande est déjà en cours.');
  }
  if (!res.ok) {
    throw new Error("Impossible d'envoyer ta demande de certification.");
  }
  return toVerificationRequest(await res.json());
}
