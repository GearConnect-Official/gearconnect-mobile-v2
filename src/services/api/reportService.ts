import { ENV } from '@/config/env';
import type { CreateReportInput } from '@/types/report.types';

const BASE = ENV.apiUrl;

/** Signale un compte ou un contenu à la modération (POST /reports). */
export async function createReport(input: CreateReportInput, token: string): Promise<void> {
  const res = await fetch(`${BASE}/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      reportedUserId: input.userId,
      reportedPostId: input.postId,
      reportedCommentId: input.commentId,
      reason: input.reason,
      description: input.description,
    }),
  });
  if (!res.ok) {
    throw new Error("Impossible d'envoyer le signalement.");
  }
}
