import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/mediaThumbnail.styles';
import { iconSize } from '@/styles/sizing';

interface Props {
  uri: string;
  onRemove: () => void;
}

/** Vignette d'une image choisie, avec une croix pour la retirer. */
export default function MediaThumbnail({ uri, onRemove }: Props) {
  return (
    <View style={styles.wrapper}>
      <Image source={uri} style={styles.image} contentFit="cover" />
      <Pressable
        style={styles.remove}
        onPress={onRemove}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Retirer l'image"
      >
        <Feather name="x" size={iconSize.sm} color={colors.textPrimary} />
      </Pressable>
    </View>
  );
}
