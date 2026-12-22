/** Motifs acceptés par l'API. */
export type ReportReason =
  | 'SPAM'
  | 'HARASSMENT'
  | 'INAPPROPRIATE_CONTENT'
  | 'FAKE_ACCOUNT'
  | 'VIOLENCE'
  | 'HATE_SPEECH'
  | 'SCAM'
  | 'OTHER';

/** Ce qui est signalé : un compte, ou un de ses contenus. */
export interface ReportTarget {
  /** Auteur du contenu (ou compte signalé) : permet aux admins d'agir aussi sur le compte. */
  userId: number;
  postId?: number;
  commentId?: number;
}

/** Signalement à envoyer (POST /reports). */
export interface CreateReportInput extends ReportTarget {
  reason: ReportReason;
  /** Précisions facultatives. */
  description?: string;
}
