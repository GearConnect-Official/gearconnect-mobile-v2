import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { iconSize } from '@/styles/sizing';
import { styles } from '@/styles/userList.styles';
import type { UserSearchResult } from '@/types/user.types';
import { withCloudinaryAuto } from '@/utils/mediaUtils';

interface Props {
  user: UserSearchResult;
  onPress: (userId: number) => void;
}

/** Ligne d'un membre : photo (ou initiales), pseudo, nom et certification. */
export default function UserRow({ user, onPress }: Props) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      onPress={() => onPress(user.id)}
      accessibilityRole="button"
      accessibilityLabel={`Voir le profil de ${user.username}`}
    >
      <View style={styles.avatar}>
        {user.profilePicture ? (
          <Image
            source={withCloudinaryAuto(user.profilePicture)}
            style={styles.avatarImage}
            contentFit="cover"
          />
        ) : (
          <Text variant="label" color="textSecondary">
            {user.username.slice(0, 2)}
          </Text>
        )}
      </View>
      <View style={styles.identity}>
        <View style={styles.usernameRow}>
          <Text variant="titleSmall" numberOfLines={1} style={styles.username}>
            {user.username}
          </Text>
          {user.isVerify && (
            <MaterialCommunityIcons
              name="check-decagram"
              size={iconSize.sm}
              color={colors.accent}
              accessibilityLabel="Compte vérifié"
            />
          )}
        </View>
        {user.name && (
          <Text color="textSecondary" numberOfLines={1}>
            {user.name}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
