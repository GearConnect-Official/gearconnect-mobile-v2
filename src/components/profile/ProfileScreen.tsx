import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, Button, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/profile.styles';
import { hitSlop, iconSize } from '@/styles/sizing';
import EditProfileModal from './EditProfileModal';
import ProfileGrid from './ProfileGrid';
import ProfileHeader from './ProfileHeader';
import ProfileTabs from './ProfileTabs';
import { useProfile } from './useProfile';

/** Écran du profil connecté : en-tête, onglets publications / likés et grille de posts. */
export default function ProfileScreen() {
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
    reloadProfile,
  } = useProfile();
  const [editing, setEditing] = useState(false);
  const router = useRouter();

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
        isOwnProfile
        action={
          <Button label="Modifier le profil" variant="secondary" onPress={() => setEditing(true)} />
        }
      />
      <ProfileTabs tabs={['posts', 'liked']} active={tab} onSelect={selectTab} />
    </>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader>
        <Pressable
          style={styles.topBarSide}
          onPress={() => router.push('/settings')}
          hitSlop={hitSlop.md}
          accessibilityLabel="Paramètres"
        >
          <Feather name="settings" size={iconSize.xl} color={colors.textPrimary} />
        </Pressable>
      </AppHeader>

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

      <EditProfileModal
        visible={editing}
        profile={profile}
        onClose={() => setEditing(false)}
        onSaved={reloadProfile}
      />
    </SafeAreaView>
  );
}
