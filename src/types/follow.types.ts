import type { UserSearchResult } from './user.types';

/** Liste ouverte depuis les compteurs d'un profil : ses abonnés ou ses abonnements. */
export type FollowListKind = 'followers' | 'following';

/** Page d'abonnés ou d'abonnements (`nextPage` null : dernière page). */
export interface FollowListPage {
  users: UserSearchResult[];
  nextPage: number | null;
}

/** Compteurs du profil suivi, renvoyés par POST /users/follow et /users/unfollow. */
export interface FollowCounts {
  /** Abonnés du profil suivi, hors comptes en cours de suppression. */
  followersCount: number;
  /** Abonnements du profil suivi, hors comptes en cours de suppression. */
  followingCount: number;
}
