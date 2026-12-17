import { FontAwesome } from '@expo/vector-icons';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette } from '@/styles/colors';
import { styles } from '@/styles/profile.styles';
import ProfileGrid from './ProfileGrid';
import ProfileHeader from './ProfileHeader';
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
          <Text style={styles.message}>Profil introuvable.</Text>
        </View>
      </SafeAreaView>
    );
  }
  return <UserProfileContent profileId={profileId} />;
}

/**
 * Contenu du profil `profileId` (id déjà validé) : en-tête, onglets publications / likés et grille.
 * Séparé de UserProfileScreen pour que useProfile ne soit jamais appelé avec un id invalide.
 */
function UserProfileContent({ profileId }: { profileId: number }) {
  const {
    profile,
    loading,
    error,
    tab,
    selectTab,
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
          <ActivityIndicator color={palette.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !profile) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.center}>
          <Text style={styles.message}>{error ?? 'Profil indisponible.'}</Text>
          <Pressable style={styles.retry} onPress={refresh}>
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const followButton = (
    <Pressable
      style={isFollowing ? styles.editButton : styles.followButton}
      onPress={toggleFollow}
      disabled={followPending}
    >
      <Text style={isFollowing ? styles.editButtonText : styles.followButtonText}>
        {isFollowing ? 'Abonné' : 'S’abonner'}
      </Text>
    </Pressable>
  );

  // Bouton + message d'erreur éventuel, placés par ProfileHeader sous la description.
  const followAction = (
    <>
      {followButton}
      {followError && <Text style={styles.followError}>{followError}</Text>}
    </>
  );

  const header = (
    <>
      <ProfileHeader profile={profile} action={followAction} followersCount={followersCount} />
      <View style={styles.tabs}>
        <TabButton icon="th" active={tab === 'posts'} onPress={() => selectTab('posts')} />
        <TabButton icon="heart-o" active={tab === 'liked'} onPress={() => selectTab('liked')} />
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <FontAwesome name="chevron-left" size={18} color={palette.black} />
        </Pressable>
        <Text style={styles.topUsername}>{profile.username}</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ProfileGrid
        posts={posts}
        loading={listLoading}
        refreshing={refreshing}
        loadingMore={loadingMore}
        emptyLabel={tab === 'posts' ? 'Aucune publication.' : 'Aucun post liké.'}
        header={header}
        onRefresh={refresh}
        onLoadMore={loadMore}
      />
    </SafeAreaView>
  );
}

/** Onglet de la grille (publications ou likés) avec soulignement actif. */
function TabButton({
  icon,
  active,
  onPress,
}: {
  icon: React.ComponentProps<typeof FontAwesome>['name'];
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.tab, active && styles.tabActive]} onPress={onPress} hitSlop={6}>
      <FontAwesome name={icon} size={22} color={active ? palette.black : palette.gray500} />
    </Pressable>
  );
}
