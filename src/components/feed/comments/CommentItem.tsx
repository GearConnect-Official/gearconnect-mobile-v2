import { FontAwesome } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';
import { palette } from '@/styles/colors';
import { styles } from '@/styles/commentItem.styles';
import type { FeedComment } from '@/types/comment.types';
import { withCloudinaryAuto } from '@/utils/mediaUtils';
import { LikeButton } from '../likes';

interface Props {
  comment: FeedComment;
  currentUserId: number | null;
  onToggleLike: (commentId: number) => void;
  onReply: (comment: FeedComment) => void;
  onDelete: (commentId: number) => void;
  /** Vrai pour une réponse (légèrement décalée sous son commentaire de premier niveau). */
  isReply?: boolean;
  /** Surligne brièvement le commentaire (arrivée depuis « En réponse à @… »). */
  highlighted?: boolean;
  /** Va au commentaire visé par une réponse. */
  onGoToComment?: (commentId: number) => void;
  /** Ouvre le profil de l'auteur (clic sur l'avatar ou le pseudo). */
  onOpenProfile?: (userId: number) => void;
  /** Signale le commentaire d'un autre utilisateur. */
  onReport?: (comment: FeedComment) => void;
}

/** Mention « en réponse à… » d'une réponse qui ne vise pas directement le commentaire du dessus. */
function replyToLabel(comment: FeedComment): string | null {
  if (comment.replyToUnavailable) return 'En réponse à un compte indisponible';
  if (comment.replyToUsername) return `En réponse à @${comment.replyToUsername}`;
  return null;
}

/** Une ligne de commentaire : auteur, mention « en réponse à », contenu, like, répondre, suppression ou signalement. */
export default function CommentItem({
  comment,
  currentUserId,
  onToggleLike,
  onReply,
  onDelete,
  isReply = false,
  highlighted = false,
  onGoToComment,
  onOpenProfile,
  onReport,
}: Props) {
  const { author } = comment;
  const isMine = currentUserId != null && author.id === currentUserId;
  const replyTo = replyToLabel(comment);

  return (
    <View style={[styles.container, isReply && styles.reply, highlighted && styles.highlighted]}>
      <View style={styles.row}>
        <Pressable onPress={() => onOpenProfile?.(author.id)} hitSlop={6}>
          {author.avatarUrl ? (
            <Image
              source={withCloudinaryAuto(author.avatarUrl)}
              style={styles.avatar}
              contentFit="cover"
            />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <FontAwesome name="user" size={12} color={palette.white} />
            </View>
          )}
        </Pressable>
        <View style={styles.body}>
          <View style={styles.authorRow}>
            <Pressable onPress={() => onOpenProfile?.(author.id)} hitSlop={6}>
              <Text style={styles.username}>{author.username}</Text>
            </Pressable>
            {author.isVerify && (
              <FontAwesome name="check-circle" size={12} color={palette.primary} />
            )}
          </View>
          {replyTo && comment.replyToId != null && onGoToComment ? (
            <Pressable onPress={() => onGoToComment(comment.replyToId as number)} hitSlop={8}>
              <Text style={[styles.replyTo, styles.replyToLink]}>{replyTo}</Text>
            </Pressable>
          ) : replyTo ? (
            <Text style={styles.replyTo}>{replyTo}</Text>
          ) : null}
          <Text style={styles.content}>{comment.content}</Text>

          <View style={styles.actions}>
            <LikeButton
              liked={comment.likedByMe}
              count={comment.likeCount}
              onPress={() => onToggleLike(comment.id)}
              size={16}
            />
            <Pressable onPress={() => onReply(comment)} hitSlop={8}>
              <Text style={styles.actionText}>Répondre</Text>
            </Pressable>
            {isMine && (
              <Pressable onPress={() => onDelete(comment.id)} hitSlop={8}>
                <Text style={styles.actionText}>Supprimer</Text>
              </Pressable>
            )}
            {!isMine && onReport && (
              <Pressable onPress={() => onReport(comment)} hitSlop={8}>
                <Text style={styles.actionText}>Signaler</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}
