import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ScreenHeader, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/userList.styles';
import type { FollowListKind } from '@/types/follow.types';
import UserRow from './UserRow';
import UserSearchField from './UserSearchField';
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
  const {
    users,
    query,
    setQuery,
    loading,
    searching,
    refreshing,
    loadingMore,
    error,
    refresh,
    loadMore,
  } = useFollowList(userId, list);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  const filtered = query.trim().length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Rien à chercher dans une liste vide ; gardé pendant la recherche, même sans résultat. */}
      {(users.length > 0 || filtered || searching) && (
        <UserSearchField value={query} onChange={setQuery} searching={searching} />
      )}
      <FlatList
        data={users}
        keyExtractor={(user) => String(user.id)}
        renderItem={({ item }) => (
          <UserRow user={item} onPress={(id) => router.push(`/userProfile?id=${id}`)} />
        )}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} />
        }
        ListEmptyComponent={
          searching ? undefined : (
            <View style={styles.center}>
              <Text color="textSecondary" style={styles.centerText}>
                {error ?? (filtered ? 'Aucun profil trouvé.' : LABELS[list].empty)}
              </Text>
              {error && <Button label="Réessayer" variant="secondary" onPress={refresh} />}
            </View>
          )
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
    </KeyboardAvoidingView>
  );
}
