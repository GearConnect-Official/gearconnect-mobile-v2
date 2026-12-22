import { Feather } from '@expo/vector-icons';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { reportHref } from '@/components/report';
import { Button, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/profile.styles';
import { hitSlop, iconSize } from '@/styles/sizing';
import ProfileGrid from './ProfileGrid';
import ProfileHeader from './ProfileHeader';
import ProfileTabs from './ProfileTabs';
import { useFollow } from './useFollow';
import { useProfile } from './useProfile';

/**
 * Profil d'un autre utilisateur (`/userProfile?id=:id`) : lit l'id dans l'URL et affiche
 * « Profil introuvable » s'il n'est pas un entier positif.
 */
export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const profileId = Number(id);

  if (!Number.isInteger(profileId) || profileId <= 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.center}>
          <Text color="textSecondary">Profil introuvable.</Text>
        </View>
      </SafeAreaView>
    );
  }
  return <UserProfileContent profileId={profileId} />;
}

/**
 * Contenu du profil `profileId` (id déjà validé) : en-tête, onglet publications et grille.
 * Séparé de UserProfileScreen pour que useProfile ne soit jamais appelé avec un id invalide.
 */
function UserProfileContent({ profileId }: { profileId: number }) {
  const {
    profile,
    loading,
    error,
    posts,
    listLoading,
    refreshing,
    loadingMore,
    loadMore,
    refresh,
    isOwnProfile,
    viewerId,
  } = useProfile(profileId);
  const router = useRouter();

  // Appelé avant les returns anticipés (règle des hooks) : profile vaut null tant qu'il charge.
  const {
    isFollowing,
    followersCount,
    toggleFollow,
    pending: followPending,
    error: followError,
  } = useFollow(profile, viewerId);

  // Mon propre profil -> onglet Profil (avec « Modifier »). Redirect remplace l'écran : pas de boucle au retour.
  if (isOwnProfile) return <Redirect href="/profile" />;

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !profile) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.center}>
          <Text color="textSecondary">{error ?? 'Profil indisponible.'}</Text>
          <Pressable style={styles.retry} onPress={refresh}>
            <Text variant="label" color="accent">
              Réessayer
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const header = (
    <>
      <ProfileHeader
        profile={profile}
        followersCount={followersCount}
        action={
          <>
            <Button
              label={isFollowing ? 'Abonné' : 'Suivre'}
              variant={isFollowing ? 'secondary' : 'primary'}
              onPress={toggleFollow}
              disabled={followPending}
            />
            {followError && (
              <Text variant="caption" color="danger" style={styles.followError}>
                {followError}
              </Text>
            )}
          </>
        }
      />
      {/* Pas d'onglet « Likés » sur le profil des autres : seulement leurs publications. */}
      <ProfileTabs tabs={['posts']} active="posts" onSelect={() => {}} />
    </>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable
          style={styles.topBarSide}
          onPress={() => router.back()}
          hitSlop={hitSlop.md}
          accessibilityLabel="Retour"
        >
          <Feather name="chevron-left" size={iconSize.xxl} color={colors.textPrimary} />
        </Pressable>
        <Text variant="label" numberOfLines={1}>
          {profile.username}
        </Text>
        <Pressable
          style={[styles.topBarSide, styles.topBarRight]}
          onPress={() => router.push(reportHref({ userId: profile.id }))}
          hitSlop={hitSlop.md}
          accessibilityRole="button"
          accessibilityLabel="Signaler ce compte"
        >
          <Feather name="alert-octagon" size={iconSize.xl} color={colors.textSecondary} />
        </Pressable>
      </View>

      <ProfileGrid
        posts={posts}
        loading={listLoading}
        refreshing={refreshing}
        loadingMore={loadingMore}
        emptyLabel="Aucune publication."
        header={header}
        onRefresh={refresh}
        onLoadMore={loadMore}
      />
    </SafeAreaView>
  );
}
