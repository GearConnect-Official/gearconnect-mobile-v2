import { Image } from 'expo-image';
import { type StyleProp, Text, View, type ViewStyle } from 'react-native';
import { styles } from '@/styles/brand.styles';

interface Props {
  /** « small » pour les en-têtes d'écran, « large » pour les écrans de connexion. */
  size?: 'small' | 'large';
  style?: StyleProp<ViewStyle>;
}

/** Logo GearConnect suivi du nom, « Connect » en rouge. */
export default function Brand({ size = 'small', style }: Props) {
  const large = size === 'large';
  return (
    <View style={[styles.row, style]}>
      <Image
        source={require('../../../assets/images/Logo GearConnect.png')}
        style={large ? styles.logoLarge : styles.logoSmall}
        contentFit="contain"
      />
      <Text style={large ? styles.nameLarge : styles.nameSmall}>
        Gear{large ? '' : ' '}
        <Text style={styles.accent}>Connect</Text>
      </Text>
    </View>
  );
}
