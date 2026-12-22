import type { ReactNode } from 'react';
import { View } from 'react-native';
import { styles } from '@/styles/appHeader.styles';
import Brand from './Brand';

interface Props {
  /** Contenu affiché à droite du logo (boutons, compteur…). */
  children?: ReactNode;
}

/** En-tête commun aux onglets : logo GearConnect à gauche, contenu libre à droite. */
export default function AppHeader({ children }: Props) {
  return (
    <View style={styles.bar}>
      <Brand />
      {children}
    </View>
  );
}
