import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ScreenHeader, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/userList.styles';
import type { FollowListKind } from '@/types/follow.types';
import UserRow from './UserRow';
import { useFollowList } from './useFollowList';

const LABELS: Record<FollowListKind, { title: string; empty: string }> = {
  followers: { title: 'Abonnés', empty: 'Aucun abonné pour le moment.' },
  following: { title: 'Abonnements', empty: 'Aucun abonnement pour le moment.' },
};

/** Abonnés ou abonnements d'un profil (/followList?id=:id&list=followers|following). */
export default function FollowListScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; list: string }>();
  const userId = Number(params.id);
  const list: FollowListKind = params.list === 'following' ? 'following' : 'followers';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title={LABELS[list].title} onBack={router.back} />
      {Number.isInteger(userId) && userId > 0 ? (
        <FollowListContent key={`${userId}-${list}`} userId={userId} list={list} />
      ) : (
        <View style={styles.center}>
          <Text color="textSecondary">Profil introuvable.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

/** Liste elle-même, séparée pour que useFollowList ne soit jamais appelé avec un id invalide. */
function FollowListContent({ userId, list }: { userId: number; list: FollowListKind }) {
  const router = useRouter();
  const { users, loading, refreshing, loadingMore, error, refresh, loadMore } = useFollowList(
    userId,
    list,
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <FlatList
      data={users}
      keyExtractor={(user) => String(user.id)}
      renderItem={({ item }) => (
        <UserRow user={item} onPress={(id) => router.push(`/userProfile?id=${id}`)} />
      )}
      contentContainerStyle={styles.list}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} />
      }
      ListEmptyComponent={
        <View style={styles.center}>
          <Text color="textSecondary" style={styles.centerText}>
            {error ?? LABELS[list].empty}
          </Text>
          {error && <Button label="Réessayer" variant="secondary" onPress={refresh} />}
        </View>
      }
      ListFooterComponent={
        loadingMore ? (
          <ActivityIndicator style={styles.footer} color={colors.accent} />
        ) : error && users.length > 0 ? (
          <Text color="danger" style={[styles.footer, styles.centerText]}>
            {error}
          </Text>
        ) : undefined
      }
    />
  );
}
