/** Utilisateur connecté tel qu'on en a besoin côté app (issu de /auth/me, source DB). */
export interface CurrentUser {
  id: number;
  username: string;
  profilePicture: string | null;
  /** Compte certifié : seul autorisé à créer un événement (vérifié aussi par l'API). */
  isVerify: boolean;
}

/** Profil public d'un utilisateur (issu de GET /users/:id), affiché sur l'écran profil. */
export interface UserProfile {
  id: number;
  username: string;
  name: string;
  description: string | null;
  profilePicture: string | null;
  isVerify: boolean;
  /** Vrai si l'utilisateur connecté suit ce profil (toujours faux sur son propre profil). */
  isFollowing: boolean;
  /** Abonnés, hors comptes en cours de suppression. */
  followersCount: number;
  /** Abonnements, hors comptes en cours de suppression. */
  followingCount: number;
}

/** Compteurs affichés sous l'identité. Une valeur absente = pas encore fournie par l'API (colonne masquée). */
export interface ProfileStats {
  posts?: number;
  followers?: number;
  following?: number;
  events?: number;
}

/** Champs modifiables du profil envoyés à PUT /users/:id. */
export interface UpdateProfileInput {
  description: string;
}

/** Membre renvoyé par GET /users/search. */
export interface UserSearchResult {
  id: number;
  username: string;
  name: string | null;
  profilePicture: string | null;
  isVerify: boolean;
}
