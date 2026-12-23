import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  type ListViewToken,
  Platform,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { reportHref } from '@/components/report';
import { colors } from '@/styles/colors';
import { HEADER_HEIGHT, styles } from '@/styles/home.styles';
import type { FeedPost } from '@/types/post.types';
import FeedHeader from './FeedHeader';
import PostItem from './PostItem';
import { usePosts } from './usePosts';

const VIEWABILITY_CONFIG = { itemVisiblePercentThreshold: 70, minimumViewTime: 250 };

interface Props {
  /** Si fourni (lien partagé), ce post est épinglé en tête du feed. */
  initialPostId?: number;
}

/** Écran d'accueil : fil des posts (scroll infini + pull-to-refresh). */
export default function HomeScreen({ initialPostId }: Props = {}) {
  const router = useRouter();
  const {
    posts,
    loading,
    refreshing,
    loadingMore,
    error,
    currentUserId,
    refresh,
    loadMore,
    toggleLike,
    share,
  } = usePosts(initialPostId);

  const [activeId, setActiveId] = useState<number | null>(null);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = viewableItems[0]?.item as FeedPost | undefined;
    setActiveId(first?.id ?? null);
  });
  const viewabilityConfig = useRef(VIEWABILITY_CONFIG);

  // Header masquable : il suit le scroll vers le bas et réapparaît dès qu'on remonte.
  // diffClamp ne garde que les variations récentes, bornées à la hauteur du header ;
  // le premier interpolate ignore le rebond négatif (pull-to-refresh).
  const scrollY = useRef(new Animated.Value(0)).current;
  const headerTranslateY = useRef(
    Animated.diffClamp(
      scrollY.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolateLeft: 'clamp' }),
      0,
      HEADER_HEIGHT,
    ).interpolate({ inputRange: [0, HEADER_HEIGHT], outputRange: [0, -HEADER_HEIGHT] }),
  ).current;
  const onScroll = useRef(
    Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
      useNativeDriver: Platform.OS !== 'web',
    }),
  ).current;

  const onComment = useCallback(
    (postId: number) => router.push(`/comments?id=${postId}`),
    [router],
  );

  const onOpenProfile = useCallback(
    (userId: number) => router.push(`/userProfile?id=${userId}`),
    [router],
  );

  const onReport = useCallback(
    (post: FeedPost) => router.push(reportHref({ userId: post.author.id, postId: post.id })),
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: FeedPost }) => (
      <View style={styles.item}>
        <PostItem
          post={item}
          active={item.id === activeId}
          onToggleLike={toggleLike}
          onComment={onComment}
          onOpenProfile={onOpenProfile}
          onShare={share}
          onReport={item.author.id === currentUserId ? undefined : onReport}
        />
      </View>
    ),
    [activeId, currentUserId, toggleLike, onComment, onOpenProfile, share, onReport],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.body}>
        {loading ? (
          <View style={[styles.center, styles.belowHeader]}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : error && posts.length === 0 ? (
          <View style={[styles.center, styles.belowHeader]}>
            <Text style={styles.message}>{error}</Text>
            <Pressable style={styles.retry} onPress={refresh}>
              <Text style={styles.retryText}>Réessayer</Text>
            </Pressable>
          </View>
        ) : (
          <Animated.FlatList
            data={posts}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            onScroll={onScroll}
            scrollEventThrottle={16}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            viewabilityConfig={viewabilityConfig.current}
            onViewableItemsChanged={onViewableItemsChanged.current}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                tintColor={colors.accent}
                progressViewOffset={HEADER_HEIGHT}
              />
            }
            ListEmptyComponent={
              <View style={styles.center}>
                <Text style={styles.message}>Aucun post pour le moment.</Text>
              </View>
            }
            ListFooterComponent={
              loadingMore ? (
                <ActivityIndicator style={styles.footer} color={colors.accent} />
              ) : undefined
            }
          />
        )}

        <Animated.View style={[styles.header, { transform: [{ translateY: headerTranslateY }] }]}>
          <FeedHeader onOpenSearch={() => router.push('/userSearch')} />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
