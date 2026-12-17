import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/profile.styles';
import type { UserProfile } from '@/types/user.types';
import ProfileAvatar from './ProfileAvatar';
import StatsBar from './StatsBar';

interface Props {
  profile: UserProfile;
  /** Vrai sur son propre profil : liseré rouge autour de l'avatar. */
  isOwnProfile?: boolean;
  action?: ReactNode;
}

/** En-tête du profil : avatar, pseudo, nom, description, compteurs et l'action fournie par l'écran (modifier, s'abonner…). */
export default function ProfileHeader({ profile, isOwnProfile = false, action }: Props) {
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
                size={18}
                color={colors.accent}
                accessibilityLabel="Compte vérifié"
              />
            )}
          </View>
          {profile.name.length > 0 && <Text color="textSecondary">{profile.name}</Text>}
        </View>
      </View>

      {profile.description && profile.description.length > 0 && <Text>{profile.description}</Text>}

      <StatsBar stats={profile.stats} />

      {action}
    </View>
  );
}
