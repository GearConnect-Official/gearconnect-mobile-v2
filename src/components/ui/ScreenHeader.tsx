import { Feather } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/screenHeader.styles';
import { hitSlop, iconSize } from '@/styles/sizing';
import Text from './Text';

interface Props {
  title: string;
  /** Action à droite (au moins 44 × 44), ex. un bouton options ou un libellé court. */
  right?: ReactNode;
  /** Retour ou fermeture (ex. router.back) : ui/ ne dépend pas du routeur. */
  onBack: () => void;
  /** Croix pour fermer un flux (création), chevron pour revenir en arrière. */
  backIcon?: 'back' | 'close';
}

/** En-tête des écrans ouverts par-dessus les onglets : retour, titre centré, action optionnelle. */
export default function ScreenHeader({ title, right, onBack, backIcon = 'back' }: Props) {
  return (
    <View style={styles.bar}>
      <Pressable
        style={styles.side}
        onPress={onBack}
        hitSlop={hitSlop.sm}
        accessibilityRole="button"
        accessibilityLabel={backIcon === 'close' ? 'Fermer' : 'Retour'}
      >
        <Feather
          name={backIcon === 'close' ? 'x' : 'chevron-left'}
          size={iconSize.xxl}
          color={colors.textPrimary}
        />
      </Pressable>
      <Text variant="label" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}
