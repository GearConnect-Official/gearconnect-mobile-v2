import type { FeedComment } from '@/types/comment.types';

/** Nombre de réponses affichées sous un commentaire avant « Voir les autres réponses ». */
export const REPLY_PREVIEW_COUNT = 2;

/** Ligne de la liste des commentaires : un commentaire (racine ou réponse) ou le bouton de repli. */
export type CommentRow =
  | { type: 'comment'; key: string; comment: FeedComment; isReply: boolean }
  | { type: 'toggle'; key: string; rootId: number; hiddenCount: number; expanded: boolean };

/** Libellé du bouton de repli : « Voir l'autre réponse », « Voir les N autres réponses » ou « Masquer… ». */
export function toggleRepliesLabel(hiddenCount: number, expanded: boolean): string {
  if (expanded) return hiddenCount > 1 ? 'Masquer les réponses' : 'Masquer la réponse';
  return hiddenCount > 1 ? `Voir les ${hiddenCount} autres réponses` : "Voir l'autre réponse";
}

/**
 * Met le fil à plat pour la FlatList : chaque commentaire racine suivi de ses réponses, repliées au-delà
 * de REPLY_PREVIEW_COUNT sauf si la racine est dans `expandedRootIds`.
 */
export function buildCommentRows(
  comments: FeedComment[],
  expandedRootIds: ReadonlySet<number>,
): CommentRow[] {
  const rows: CommentRow[] = [];
  for (const root of comments) {
    rows.push({ type: 'comment', key: `c${root.id}`, comment: root, isReply: false });

    const replies = root.replies ?? [];
    const expanded = expandedRootIds.has(root.id);
    const shown = expanded ? replies : replies.slice(0, REPLY_PREVIEW_COUNT);
    for (const reply of shown) {
      rows.push({ type: 'comment', key: `c${reply.id}`, comment: reply, isReply: true });
    }

    if (replies.length > REPLY_PREVIEW_COUNT) {
      rows.push({
        type: 'toggle',
        key: `t${root.id}`,
        rootId: root.id,
        hiddenCount: replies.length - REPLY_PREVIEW_COUNT,
        expanded,
      });
    }
  }
  return rows;
}
