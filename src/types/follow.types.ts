/** Compteurs du profil suivi, renvoyés par POST /users/follow et /users/unfollow. */
export interface FollowCounts {
  /** Abonnés du profil suivi, hors comptes en cours de suppression. */
  followersCount: number;
  /** Abonnements du profil suivi, hors comptes en cours de suppression. */
  followingCount: number;
}
