import { FontAwesome } from '@expo/vector-icons';
import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { palette } from '@/styles/colors';
import { styles } from '@/styles/profile.styles';
import type { UserProfile } from '@/types/user.types';
import { withCloudinaryAuto } from '@/utils/mediaUtils';

interface Props {
  profile: UserProfile;
  action?: ReactNode;
  /** Nombre d'abonnés à afficher à la place de `profile.followersCount` (à jour juste après un abonnement). */
  followersCount?: number;
}

/**
 * En-tête du profil : photo, pseudo, nom, compteurs d'abonnés / abonnements, description
 * et l'action fournie par l'écran (modifier, s'abonner…).
 */
export default function ProfileHeader({ profile, action, followersCount }: Props) {
  const followers = followersCount ?? profile.followersCount;
  return (
    <View style={styles.header}>
      <View style={styles.identity}>
        {profile.profilePicture ? (
          <Image
            source={withCloudinaryAuto(profile.profilePicture)}
            style={styles.avatar}
            contentFit="cover"
          />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <FontAwesome name="user" size={32} color={palette.white} />
          </View>
        )}
        <View style={styles.identityText}>
          <View style={styles.usernameRow}>
            <Text style={styles.username}>{profile.username}</Text>
            {profile.isVerify && (
              <FontAwesome name="check-circle" size={16} color={palette.primary} />
            )}
          </View>
          {profile.name.length > 0 && <Text style={styles.name}>{profile.name}</Text>}
          <Text style={styles.stats}>
            <Text style={styles.statValue}>{followers}</Text> abonnés ·{' '}
            <Text style={styles.statValue}>{profile.followingCount}</Text> abonnements
          </Text>
        </View>
      </View>

      {profile.description && profile.description.length > 0 && (
        <Text style={styles.description}>{profile.description}</Text>
      )}

      {action}
    </View>
  );
}
