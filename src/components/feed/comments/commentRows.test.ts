import type { FeedComment } from '@/types/comment.types';
import { buildCommentRows, toggleRepliesLabel } from './commentRows';

function comment(id: number, replies: FeedComment[] = []): FeedComment {
  return {
    id,
    content: '',
    createdAt: '',
    author: { id: 9, username: 'auteur' },
    likeCount: 0,
    likedByMe: false,
    replyCount: replies.length,
    replies,
  };
}

const root = comment(1, [comment(2), comment(3), comment(4), comment(5)]);

test('replie les réponses au-delà de 2 avec un bouton « autres réponses »', () => {
  const rows = buildCommentRows([root], new Set());

  expect(rows.map((r) => r.key)).toEqual(['c1', 'c2', 'c3', 't1']);
  expect(rows[3]).toMatchObject({ type: 'toggle', hiddenCount: 2, expanded: false });
});

test('affiche toutes les réponses quand la racine est dépliée, avec un bouton pour replier', () => {
  const rows = buildCommentRows([root], new Set([1]));

  expect(rows.map((r) => r.key)).toEqual(['c1', 'c2', 'c3', 'c4', 'c5', 't1']);
  expect(rows[5]).toMatchObject({ type: 'toggle', hiddenCount: 2, expanded: true });
});

test("n'ajoute pas de bouton quand il y a 2 réponses ou moins", () => {
  const rows = buildCommentRows([comment(1, [comment(2), comment(3)]), comment(10)], new Set());

  expect(rows.map((r) => r.key)).toEqual(['c1', 'c2', 'c3', 'c10']);
});

test('marque les réponses avec isReply', () => {
  const rows = buildCommentRows([comment(1, [comment(2)])], new Set());

  expect(rows.map((r) => (r.type === 'comment' ? r.isReply : null))).toEqual([false, true]);
});

test('accorde le libellé du bouton au nombre de réponses masquées', () => {
  expect(toggleRepliesLabel(1, false)).toBe("Voir l'autre réponse");
  expect(toggleRepliesLabel(3, false)).toBe('Voir les 3 autres réponses');
  expect(toggleRepliesLabel(1, true)).toBe('Masquer la réponse');
  expect(toggleRepliesLabel(3, true)).toBe('Masquer les réponses');
});
