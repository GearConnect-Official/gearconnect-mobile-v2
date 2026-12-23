import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/profile.styles';
import { iconSize } from '@/styles/sizing';
import type { ProfileStats, UserProfile } from '@/types/user.types';
import ProfileAvatar from './ProfileAvatar';
import StatsBar from './StatsBar';

interface Props {
  profile: UserProfile;
  /** Vrai sur son propre profil : liseré rouge autour de l'avatar. */
  isOwnProfile?: boolean;
  action?: ReactNode;
  /** Nombre d'abonnés à afficher à la place de `profile.followersCount` (à jour juste après un abonnement). */
  followersCount?: number;
}

/** En-tête du profil : avatar, pseudo, nom, description, compteurs et l'action fournie par l'écran (modifier, s'abonner…). */
export default function ProfileHeader({
  profile,
  isOwnProfile = false,
  action,
  followersCount,
}: Props) {
  const router = useRouter();
  // Publications et événements : pas encore renvoyés par GET /users/:id, donc colonnes masquées.
  const stats: ProfileStats = {
    followers: followersCount ?? profile.followersCount,
    following: profile.followingCount,
  };

  return (
    <View style={styles.header}>
      <View style={styles.identity}>
        <ProfileAvatar
          picture={profile.profilePicture}
          username={profile.username}
          highlighted={isOwnProfile}
        />
        <View style={styles.identityText}>
          <View style={styles.usernameRow}>
            <Text variant="title" numberOfLines={1} style={styles.username}>
              {profile.username}
            </Text>
            {profile.isVerify && (
              <MaterialCommunityIcons
                name="check-decagram"
                size={iconSize.lg}
                color={colors.accent}
                accessibilityLabel="Compte vérifié"
              />
            )}
          </View>
          {profile.name.length > 0 && <Text color="textSecondary">{profile.name}</Text>}
        </View>
      </View>

      {profile.description && profile.description.length > 0 && <Text>{profile.description}</Text>}

      <StatsBar
        stats={stats}
        onOpenFollowList={(list) => router.push(`/followList?id=${profile.id}&list=${list}`)}
      />

      {action}
    </View>
  );
}
