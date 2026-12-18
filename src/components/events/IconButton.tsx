import { Feather } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import { palette } from '@/styles/colors';
import { styles } from '@/styles/iconButton.styles';

interface Props {
  icon: keyof typeof Feather.glyphMap;
  /** Libellé lu par les lecteurs d'écran (le bouton n'affiche pas de texte). */
  label: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
  /** Met le bouton en avant (fond plein) pour inviter à cliquer dessus. */
  highlighted?: boolean;
}

/** Bouton carré contenant uniquement une icône. */
export default function IconButton({
  icon,
  label,
  onPress,
  disabled,
  color = palette.primary,
  highlighted = false,
}: Props) {
  return (
    <TouchableOpacity
      style={[styles.button, highlighted && styles.buttonHighlighted]}
      onPress={onPress}
      disabled={disabled}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Feather name={icon} size={18} color={highlighted ? palette.white : color} />
    </TouchableOpacity>
  );
}
