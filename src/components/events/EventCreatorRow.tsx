import { Feather, FontAwesome } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';
import { palette } from '@/styles/colors';
import { styles } from '@/styles/eventDetail.styles';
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
      style={styles.personRow}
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
          <Feather name="user" size={16} color={palette.gray500} />
        </View>
      )}
      <Text style={styles.personName}>{creator.name ?? creator.username}</Text>
      {creator.isVerify && <FontAwesome name="check-circle" size={14} color={palette.primary} />}
    </Pressable>
  );
}
