import { Feather, FontAwesome } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/postItem.styles';
import { hitSlop, iconSize } from '@/styles/sizing';
import type { FeedPost } from '@/types/post.types';
import { formatFeedTime } from '@/utils/dateUtils';
import { withCloudinaryAuto } from '@/utils/mediaUtils';
import MediaCarousel from './MediaCarousel';

interface Props {
  post: FeedPost;
  active?: boolean;
  onToggleLike: (postId: number) => void;
  onComment?: (postId: number) => void;
  onShare: (postId: number) => void;
  onOpenProfile?: (userId: number) => void;
  /** Signale la publication. Absent sur ses propres publications : le bouton est masqué. */
  onReport?: (post: FeedPost) => void;
}

// Bouton partager (icône avion en papier) masqué pour l'instant ; passer à true pour le réafficher.
const SHOW_SHARE = false;

/** Compteur avec espace des milliers : 1284 -> « 1 284 ». */
function formatCount(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Carte d'un post dans le feed : auteur, média, barre de stats (likes, réponses, heure, signalement, partage) et texte. */
function PostItem({
  post,
  active = false,
  onToggleLike,
  onComment,
  onShare,
  onOpenProfile,
  onReport,
}: Props) {
  const { author, media, body, likeCount, commentCount, likedByMe } = post;

  return (
    <View>
      <Pressable style={styles.header} onPress={() => onOpenProfile?.(author.id)} hitSlop={6}>
        {author.avatarUrl ? (
          <Image
            source={withCloudinaryAuto(author.avatarUrl)}
            style={styles.avatar}
            contentFit="cover"
          />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Feather name="user" size={iconSize.sm} color={colors.textMuted} />
          </View>
        )}
        <Text style={styles.username}>{author.username}</Text>
        {author.isVerify && (
          <FontAwesome name="check-circle" size={iconSize.xs} color={colors.accent} />
        )}
      </Pressable>

      {media.length > 0 && (
        <View style={styles.media}>
          <MediaCarousel items={media.map((m) => ({ uri: m.url, type: m.type }))} active={active} />
        </View>
      )}

      <View style={styles.stats}>
        <Pressable
          style={[styles.stat, styles.statFirst]}
          onPress={() => onToggleLike(post.id)}
          hitSlop={hitSlop.sm}
          accessibilityRole="button"
          accessibilityState={{ selected: likedByMe }}
          accessibilityLabel={likedByMe ? 'Retirer le like' : 'Liker'}
        >
          <Feather
            name="flag"
            size={iconSize.sm}
            color={likedByMe ? colors.accent : colors.textSecondary}
          />
          <Text style={styles.statLabel}>Likes</Text>
          <Text style={[styles.statValue, likedByMe && styles.statValueActive]}>
            {formatCount(likeCount)}
          </Text>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          style={styles.stat}
          onPress={() => onComment?.(post.id)}
          hitSlop={hitSlop.sm}
          accessibilityRole="button"
          accessibilityLabel="Voir les réponses"
        >
          <Text style={styles.statLabel}>Réponses</Text>
          <Text style={styles.statValue}>{formatCount(commentCount)}</Text>
        </Pressable>

        <Text style={[styles.time, styles.pushRight]}>{formatFeedTime(post.createdAt)}</Text>

        {onReport && (
          <Pressable
            onPress={() => onReport(post)}
            hitSlop={hitSlop.md}
            accessibilityRole="button"
            accessibilityLabel="Signaler la publication"
          >
            <Feather name="alert-octagon" size={iconSize.sm} color={colors.textMuted} />
          </Pressable>
        )}

        {SHOW_SHARE && (
          <>
            <View style={styles.divider} />

            <Pressable
              style={[styles.stat, styles.statLast]}
              onPress={() => onShare(post.id)}
              hitSlop={hitSlop.sm}
              accessibilityRole="button"
              accessibilityLabel="Partager"
            >
              <Feather name="send" size={iconSize.sm} color={colors.textSecondary} />
            </Pressable>
          </>
        )}
      </View>

      {body.length > 0 && <Text style={styles.body}>{body}</Text>}
    </View>
  );
}

export default memo(PostItem);
