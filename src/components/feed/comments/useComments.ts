import { useAuth } from '@clerk/expo';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import {
  createComment,
  deleteComment as deleteCommentApi,
  getComments,
  toggleCommentLike as toggleCommentLikeApi,
  updateComment as updateCommentApi,
} from '@/services/api/commentService';
import { getCurrentUser } from '@/services/api/postService';
import type { FeedComment } from '@/types/comment.types';
import { nextLikeState } from '../likes';
import { buildCommentRows } from './commentRows';

type LoadMode = 'initial' | 'refresh' | 'more';

/** Applique `update` au commentaire `id`, en cherchant aussi dans les réponses (récursif). */
function patchComment(
  comments: FeedComment[],
  id: number,
  update: (c: FeedComment) => FeedComment,
): FeedComment[] {
  return comments.map((c) => {
    if (c.id === id) return update(c);
    if (c.replies?.length) return { ...c, replies: patchComment(c.replies, id, update) };
    return c;
  });
}

/**
 * Ajoute `reply` sous le commentaire de premier niveau qui contient `parent` (ou qui l'est).
 * Le fil est à deux niveaux : une réponse à une réponse s'affiche à plat, avec la mention de son auteur.
 */
function appendReply(
  comments: FeedComment[],
  parent: FeedComment,
  reply: FeedComment,
): FeedComment[] {
  return comments.map((c) => {
    const isParent = c.id === parent.id;
    const containsParent = c.replies?.some((r) => r.id === parent.id) ?? false;
    if (!isParent && !containsParent) return c;
    const added = isParent
      ? reply
      : { ...reply, replyToId: parent.id, replyToUsername: parent.author.username };
    return { ...c, replyCount: c.replyCount + 1, replies: [...(c.replies ?? []), added] };
  });
}

/** Retire le commentaire `id` de l'arbre (racine ou réponse). */
function removeCommentFrom(comments: FeedComment[], id: number): FeedComment[] {
  return comments
    .filter((c) => c.id !== id)
    .map((c) => (c.replies?.length ? { ...c, replies: removeCommentFrom(c.replies, id) } : c));
}

/** Trouve un commentaire par id dans l'arbre (racine ou réponse). */
function findComment(comments: FeedComment[], id: number): FeedComment | undefined {
  for (const c of comments) {
    if (c.id === id) return c;
    const found = c.replies ? findComment(c.replies, id) : undefined;
    if (found) return found;
  }
  return undefined;
}

/** Durée pendant laquelle un commentaire reste surligné après « En réponse à @… ». */
const HIGHLIGHT_MS = 1500;

/** Charge et gère les commentaires d'un post : pagination, ajout, réponses, like et suppression. */
export function useComments(postId: number) {
  const { getToken } = useAuth();
  const [comments, setComments] = useState<FeedComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [replyingTo, setReplyingTo] = useState<FeedComment | null>(null);
  const [expandedRootIds, setExpandedRootIds] = useState<ReadonlySet<number>>(new Set());
  const [highlightedId, setHighlightedId] = useState<number | null>(null);

  const nextPageRef = useRef<number | null>(1);
  const userIdRef = useRef<number | null>(null);
  const loadingRef = useRef(false);
  const commentsRef = useRef<FeedComment[]>([]);
  commentsRef.current = comments;
  const expandedRef = useRef<ReadonlySet<number>>(expandedRootIds);
  expandedRef.current = expandedRootIds;
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rows = useMemo(
    () => buildCommentRows(comments, expandedRootIds),
    [comments, expandedRootIds],
  );

  useEffect(
    () => () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    },
    [],
  );

  const toggleReplies = useCallback((rootId: number) => {
    setExpandedRootIds((prev) => {
      const next = new Set(prev);
      if (!next.delete(rootId)) next.add(rootId);
      return next;
    });
  }, []);

  /**
   * Déplie si besoin le fil qui contient le commentaire `id`, le surligne un instant et renvoie
   * son index dans `rows` (-1 s'il n'est pas chargé) pour que l'écran puisse y défiler.
   */
  const focusComment = useCallback((id: number): number => {
    const root = commentsRef.current.find(
      (c) => c.id === id || c.replies?.some((r) => r.id === id),
    );
    if (!root) return -1;

    const nextExpanded = new Set(expandedRef.current);
    if (root.id !== id) nextExpanded.add(root.id);
    setExpandedRootIds(nextExpanded);

    setHighlightedId(id);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => setHighlightedId(null), HIGHLIGHT_MS);

    return buildCommentRows(commentsRef.current, nextExpanded).findIndex(
      (row) => row.type === 'comment' && row.comment.id === id,
    );
  }, []);

  const ensureUserId = useCallback(async (token: string) => {
    if (userIdRef.current == null) {
      const id = (await getCurrentUser(token)).id;
      userIdRef.current = id;
      setCurrentUserId(id);
    }
    return userIdRef.current;
  }, []);

  const load = useCallback(
    async (mode: LoadMode) => {
      if (loadingRef.current) return;
      const page = mode === 'more' ? nextPageRef.current : 1;
      if (page == null) return;

      loadingRef.current = true;
      if (mode === 'refresh') setRefreshing(true);
      else if (mode === 'more') setLoadingMore(true);
      else setLoading(true);
      setError(null);

      try {
        const token = await getToken();
        if (!token) throw new Error('Session expirée, reconnecte-toi.');
        const userId = await ensureUserId(token);
        const result = await getComments(postId, page, userId, token);
        nextPageRef.current = result.nextPage;
        setComments((prev) => {
          if (mode !== 'more') return result.comments;
          const seen = new Set(prev.map((c) => c.id));
          return [...prev, ...result.comments.filter((c) => !seen.has(c.id))];
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erreur de chargement.');
      } finally {
        loadingRef.current = false;
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [getToken, ensureUserId, postId],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: recharge quand le post change.
  useEffect(() => {
    load('initial');
  }, [postId]);

  const refresh = useCallback(() => {
    nextPageRef.current = 1;
    load('refresh');
  }, [load]);

  const loadMore = useCallback(() => {
    if (nextPageRef.current != null) load('more');
  }, [load]);

  const addComment = useCallback(
    async (content: string) => {
      const text = content.trim();
      if (!text) return;
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const userId = await ensureUserId(token);
      const created = await createComment(postId, userId, text, token);
      setComments((prev) => [created, ...prev]);
    },
    [getToken, ensureUserId, postId],
  );

  const addReply = useCallback(
    async (parent: FeedComment, content: string) => {
      const text = content.trim();
      if (!text) return;
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const userId = await ensureUserId(token);
      const created = await createComment(postId, userId, text, token, parent.id);
      const rootId = commentsRef.current.find(
        (c) => c.id === parent.id || c.replies?.some((r) => r.id === parent.id),
      )?.id;
      setComments((prev) => appendReply(prev, parent, created));
      // Le fil se déplie pour que l'utilisateur voie sa réponse.
      if (rootId != null) setExpandedRootIds((prev) => new Set(prev).add(rootId));
    },
    [getToken, ensureUserId, postId],
  );

  const submit = useCallback(async () => {
    const text = draft.trim();
    if (!text) return;
    const parent = replyingTo;
    setDraft('');
    setReplyingTo(null);
    try {
      if (parent) await addReply(parent, text);
      else await addComment(text);
    } catch (e) {
      Alert.alert('Échec', e instanceof Error ? e.message : 'Impossible de publier.');
    }
  }, [draft, replyingTo, addReply, addComment]);

  const toggleCommentLike = useCallback(
    async (commentId: number) => {
      const target = findComment(commentsRef.current, commentId);
      if (!target) return;
      const previous = { likedByMe: target.likedByMe, likeCount: target.likeCount };
      const next = nextLikeState(previous.likedByMe, previous.likeCount);
      setComments((prev) =>
        patchComment(prev, commentId, (c) => ({
          ...c,
          likedByMe: next.liked,
          likeCount: next.count,
        })),
      );
      try {
        const token = await getToken();
        if (!token) throw new Error('Session expirée, reconnecte-toi.');
        const userId = await ensureUserId(token);
        await toggleCommentLikeApi(commentId, userId, token);
      } catch {
        setComments((prev) => patchComment(prev, commentId, (c) => ({ ...c, ...previous })));
        Alert.alert('Erreur', 'Impossible de mettre à jour le like.');
      }
    },
    [getToken, ensureUserId],
  );

  const removeComment = useCallback(
    async (commentId: number) => {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const userId = await ensureUserId(token);
      await deleteCommentApi(commentId, userId, token);
      setComments((prev) => removeCommentFrom(prev, commentId));
    },
    [getToken, ensureUserId],
  );

  const editComment = useCallback(
    async (commentId: number, content: string) => {
      const text = content.trim();
      if (!text) return;
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const userId = await ensureUserId(token);
      const updated = await updateCommentApi(commentId, text, userId, token);
      setComments((prev) =>
        patchComment(prev, commentId, (c) => ({ ...c, content: updated.content })),
      );
    },
    [getToken, ensureUserId],
  );

  return {
    comments,
    rows,
    highlightedId,
    toggleReplies,
    focusComment,
    loading,
    refreshing,
    loadingMore,
    error,
    currentUserId,
    draft,
    setDraft,
    replyingTo,
    setReplyingTo,
    submit,
    refresh,
    loadMore,
    addComment,
    addReply,
    toggleCommentLike,
    removeComment,
    editComment,
  };
}
