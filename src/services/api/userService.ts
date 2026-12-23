import { ENV } from '@/config/env';
import type { SelectedMedia } from '@/types/post.types';
import type { UpdateProfileInput, UserProfile, UserSearchResult } from '@/types/user.types';
import { toFormFile } from '@/utils/uploadUtils';

const BASE = ENV.apiUrl;

/**
 * Normalise la forme brute renvoyée par l'API (GET /users/:id, PUT /users/:id) en UserProfile.
 * Suivi et compteurs absents (PUT, ou API pas encore à jour) : `false` et `0`.
 */
function toUserProfile(raw: {
  id: number;
  username: string;
  name?: string | null;
  description?: string | null;
  profilePicture?: string | null;
  isVerify?: boolean;
  isFollowing?: boolean;
  followersCount?: number;
  followingCount?: number;
}): UserProfile {
  return {
    id: raw.id,
    username: raw.username,
    name: raw.name ?? '',
    description: raw.description ?? null,
    profilePicture: raw.profilePicture ?? null,
    isVerify: Boolean(raw.isVerify),
    isFollowing: Boolean(raw.isFollowing),
    followersCount: raw.followersCount ?? 0,
    followingCount: raw.followingCount ?? 0,
  };
}

/** Récupère le profil public d'un utilisateur (GET /users/:id). */
export async function getUserProfile(userId: number, token: string): Promise<UserProfile> {
  const res = await fetch(`${BASE}/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) {
    throw new Error("Ce compte n'est plus disponible.");
  }
  if (!res.ok) {
    throw new Error('Impossible de charger le profil.');
  }
  return toUserProfile(await res.json());
}

/** Recherche des membres par nom ou pseudo (GET /users/search). */
export async function searchUsers(
  query: string,
  token: string,
  limit = 10,
): Promise<UserSearchResult[]> {
  const res = await fetch(
    `${BASE}/users/search?query=${encodeURIComponent(query)}&limit=${limit}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!res.ok) {
    throw new Error('Impossible de rechercher des membres.');
  }
  const data = await res.json();
  return data.users;
}

/** Met à jour les champs texte du profil (PUT /users/:id) et renvoie le profil à jour. */
export async function updateProfile(
  userId: number,
  input: UpdateProfileInput,
  token: string,
): Promise<UserProfile> {
  const res = await fetch(`${BASE}/users/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ description: input.description }),
  });
  if (!res.ok) {
    throw new Error('Impossible de mettre à jour le profil.');
  }
  const data = await res.json();
  return toUserProfile(data.user);
}

/**
 * Envoie une nouvelle photo de profil (multipart) : le back l'uploade vers
 * Cloudinary (POST /users/:id/profile-picture-cloudinary) et renvoie le profil à jour.
 */
export async function uploadProfilePicture(
  userId: number,
  media: SelectedMedia,
  token: string,
): Promise<UserProfile> {
  const form = new FormData();
  form.append('profilePicture', await toFormFile(media));

  const res = await fetch(`${BASE}/users/${userId}/profile-picture-cloudinary`, {
    method: 'POST',
    // Pas de Content-Type manuel : fetch ajoute le boundary multipart lui-même.
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) {
    throw new Error('Impossible de mettre à jour la photo de profil.');
  }
  const data = await res.json();
  return toUserProfile(data.user);
}
