import { Feather } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/iconButton.styles';
import { iconSize } from '@/styles/sizing';

interface Props {
  icon: keyof typeof Feather.glyphMap;
  /** Libellé lu par les lecteurs d'écran (le bouton n'affiche pas de texte). */
  label: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
  /** Met le bouton en avant (fond rouge) pour inviter à cliquer dessus. */
  highlighted?: boolean;
}

/** Bouton carré contenant uniquement une icône. */
export default function IconButton({
  icon,
  label,
  onPress,
  disabled,
  color = colors.textPrimary,
  highlighted = false,
}: Props) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        highlighted && styles.highlighted,
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Feather name={icon} size={iconSize.lg} color={highlighted ? colors.onAccent : color} />
    </Pressable>
  );
}
