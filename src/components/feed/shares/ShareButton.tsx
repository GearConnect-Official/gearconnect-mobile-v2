import { Feather } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import Text from '@/components/ui/Text';
import { styles } from '@/styles/actionButton.styles';
import { colors } from '@/styles/colors';

interface Props {
  count: number;
  onPress: () => void;
  size?: number;
}

/** Bouton partage : icône neutre (un partage est un événement, pas un toggle) + compteur. */
export default function ShareButton({ count, onPress, size = 20 }: Props) {
  return (
    <Pressable style={styles.button} onPress={onPress} hitSlop={8} accessibilityLabel="Partager">
      <Feather name="share-2" size={size} color={colors.textSecondary} />
      {count > 0 && (
        <Text variant="mono" color="textSecondary">
          {count}
        </Text>
      )}
    </Pressable>
  );
}
