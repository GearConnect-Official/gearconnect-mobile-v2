import { Feather, FontAwesome } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/eventDetail.styles';
import { iconSize } from '@/styles/sizing';
import type { EventCreator } from '@/types/event.types';
import { withCloudinaryAuto } from '@/utils/mediaUtils';

interface Props {
  creator: EventCreator;
  onPress: (userId: number) => void;
}

/** Ligne du créateur d'un événement : avatar, nom et badge certifié. */
export default function EventCreatorRow({ creator, onPress }: Props) {
  return (
    <Pressable
      style={styles.row}
      onPress={() => onPress(creator.id)}
      accessibilityRole="button"
      accessibilityLabel={`Voir le profil de ${creator.username}`}
    >
      {creator.profilePicture ? (
        <Image
          source={withCloudinaryAuto(creator.profilePicture)}
          style={styles.avatar}
          contentFit="cover"
        />
      ) : (
        <View style={[styles.avatar, styles.avatarFallback]}>
          <Feather name="user" size={iconSize.md} color={colors.textMuted} />
        </View>
      )}
      <Text numberOfLines={1}>{creator.name ?? creator.username}</Text>
      {creator.isVerify && (
        <FontAwesome name="check-circle" size={iconSize.sm} color={colors.accent} />
      )}
      <View style={styles.rowText} />
      <Feather name="chevron-right" size={iconSize.md} color={colors.textSecondary} />
    </Pressable>
  );
}
