import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/screenHeader.styles';
import Text from './Text';

interface Props {
  title: string;
  /** Action à droite (44 × 44), ex. un bouton options. */
  right?: ReactNode;
  /** Remplace le retour arrière par défaut (router.back). */
  onBack?: () => void;
}

/** En-tête des écrans ouverts par-dessus les onglets : retour, titre centré, action optionnelle. */
export default function ScreenHeader({ title, right, onBack }: Props) {
  const router = useRouter();

  return (
    <View style={styles.bar}>
      <Pressable
        style={styles.side}
        onPress={onBack ?? (() => router.back())}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <Feather name="chevron-left" size={24} color={colors.textPrimary} />
      </Pressable>
      <Text variant="label" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      <View style={styles.side}>{right}</View>
    </View>
  );
}
