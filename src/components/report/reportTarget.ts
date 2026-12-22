import type { ReportReason, ReportTarget } from '@/types/report.types';

export const REPORT_REASONS: readonly { value: ReportReason; label: string }[] = [
  { value: 'SPAM', label: 'Spam ou publicité' },
  { value: 'HARASSMENT', label: 'Harcèlement' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Contenu inapproprié' },
  { value: 'HATE_SPEECH', label: 'Propos haineux' },
  { value: 'VIOLENCE', label: 'Violence' },
  { value: 'SCAM', label: 'Arnaque' },
  { value: 'FAKE_ACCOUNT', label: 'Faux compte' },
  { value: 'OTHER', label: 'Autre' },
];

/** Adresse de l'écran de signalement pour `target` (lue par `parseReportTarget`). */
export function reportHref({ userId, postId, commentId }: ReportTarget) {
  return {
    pathname: '/report' as const,
    params: {
      userId,
      ...(postId !== undefined && { postId }),
      ...(commentId !== undefined && { commentId }),
    },
  };
}

function toId(value: string | undefined): number | undefined {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : undefined;
}

/** Lit ce qui est signalé dans les paramètres d'URL, ou null si le compte est absent ou invalide. */
export function parseReportTarget(params: {
  userId?: string;
  postId?: string;
  commentId?: string;
}): ReportTarget | null {
  const userId = toId(params.userId);
  if (userId === undefined) return null;
  return { userId, postId: toId(params.postId), commentId: toId(params.commentId) };
}

/** Titre de l'écran selon ce qui est signalé. */
export function reportTitle({ postId, commentId }: ReportTarget): string {
  if (commentId !== undefined) return 'Signaler un commentaire';
  if (postId !== undefined) return 'Signaler une publication';
  return 'Signaler un compte';
}
