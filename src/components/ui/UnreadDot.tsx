import { View } from 'react-native';
import { styles } from '@/styles/unreadDot.styles';

interface Props {
  /** Posée sur le coin d'une icône, au lieu de prendre sa place dans la ligne. */
  overlay?: boolean;
}

/** Pastille rouge « à lire ». Décorative : l'élément qui la porte doit le dire dans son libellé d'accessibilité. */
export default function UnreadDot({ overlay = false }: Props) {
  return <View style={[styles.dot, overlay && styles.overlay]} />;
}
