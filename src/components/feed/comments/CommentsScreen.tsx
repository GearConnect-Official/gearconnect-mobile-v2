import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { reportHref } from '@/components/report';
import { ScreenHeader, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/commentsScreen.styles';
import { hitSlop, iconSize } from '@/styles/sizing';
import type { FeedComment } from '@/types/comment.types';
import CommentItem from './CommentItem';
import { type CommentRow, toggleRepliesLabel } from './commentRows';
import { useComments } from './useComments';

/** Écran des commentaires d'un post : le fil + le champ de saisie (commentaire ou réponse). */
export default function CommentsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const postId = Number(id);
  const listRef = useRef<FlatList<CommentRow>>(null);
  const {
    rows,
    highlightedId,
    toggleReplies,
    focusComment,
    loading,
    error,
    refreshing,
    currentUserId,
    draft,
    setDraft,
    replyingTo,
    setReplyingTo,
    submit,
    refresh,
    loadMore,
    toggleCommentLike,
    removeComment,
  } = useComments(postId);

  /** Défile jusqu'au commentaire visé par une réponse (en dépliant son fil si besoin). */
  const goToComment = (commentId: number) => {
    const index = focusComment(commentId);
    if (index < 0) return;
    // On attend le rendu du fil déplié avant de défiler.
    setTimeout(
      () => listRef.current?.scrollToIndex({ index, viewPosition: 0.3, animated: true }),
      50,
    );
  };

  const onDelete = (commentId: number) => {
    Alert.alert('Supprimer', 'Supprimer ce commentaire ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeComment(commentId);
          } catch (e) {
            Alert.alert('Échec', e instanceof Error ? e.message : 'Impossible de supprimer.');
          }
        },
      },
    ]);
  };

  /** Ouvre le profil d'un auteur (son propre profil redirige vers l'onglet Profil). */
  const onOpenProfile = (userId: number) => {
    router.push(`/userProfile?id=${userId}`);
  };

  const onReport = (comment: FeedComment) => {
    router.push(reportHref({ userId: comment.author.id, commentId: comment.id }));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Réponses" onBack={router.back} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={rows}
            keyExtractor={(row) => row.key}
            renderItem={({ item: row, index }) => {
              if (row.type === 'toggle') {
                return (
                  <Pressable
                    style={styles.toggleReplies}
                    onPress={() => toggleReplies(row.rootId)}
                    hitSlop={8}
                  >
                    <Text variant="micro" color="textSecondary">
                      {toggleRepliesLabel(row.hiddenCount, row.expanded)}
                    </Text>
                  </Pressable>
                );
              }
              return (
                <>
                  {!row.isReply && index > 0 ? <Separator /> : null}
                  <CommentItem
                    comment={row.comment}
                    currentUserId={currentUserId}
                    onToggleLike={toggleCommentLike}
                    onReply={setReplyingTo}
                    onDelete={onDelete}
                    isReply={row.isReply}
                    highlighted={row.comment.id === highlightedId}
                    onGoToComment={goToComment}
                    onOpenProfile={onOpenProfile}
                    onReport={onReport}
                  />
                </>
              );
            }}
            onScrollToIndexFailed={({ index, averageItemLength }) => {
              // Ligne pas encore mesurée : on se rapproche à l'estime, puis on réessaie.
              listRef.current?.scrollToOffset({
                offset: index * averageItemLength,
                animated: true,
              });
              setTimeout(() => listRef.current?.scrollToIndex({ index, viewPosition: 0.3 }), 150);
            }}
            contentContainerStyle={styles.listContent}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            refreshing={refreshing}
            onRefresh={refresh}
            ListEmptyComponent={
              <View style={styles.center}>
                <Text color="textSecondary">{error ?? 'Aucune réponse pour le moment.'}</Text>
              </View>
            }
          />
        )}

        {replyingTo && (
          <View style={styles.replyBanner}>
            <Text variant="caption" color="textSecondary">
              Réponse à @{replyingTo.author.username}
            </Text>
            <Pressable onPress={() => setReplyingTo(null)} hitSlop={8}>
              <Text variant="micro" color="accent">
                Annuler
              </Text>
            </Pressable>
          </View>
        )}

        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            placeholder={replyingTo ? 'Votre réponse…' : 'Ajouter un commentaire…'}
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.accent}
          />
          <Pressable
            style={[styles.send, draft.trim().length === 0 && styles.sendDisabled]}
            onPress={submit}
            disabled={draft.trim().length === 0}
            hitSlop={hitSlop.sm}
            accessibilityRole="button"
            accessibilityLabel="Envoyer"
          >
            <Feather name="send" size={iconSize.xl} color={colors.accent} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}
