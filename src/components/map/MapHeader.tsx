import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import { styles as headerStyles } from '@/styles/feedHeader.styles';
import { styles } from '@/styles/map.styles';

interface Props {
  eventCount: number;
}

/** En-tête de la carte : logo GearConnect et nombre d'événements affichés. */
export default function MapHeader({ eventCount }: Props) {
  return (
    <View style={headerStyles.bar}>
      <View style={headerStyles.brand}>
        <Image
          source={require('../../../assets/images/Logo GearConnect.png')}
          style={headerStyles.logo}
          contentFit="contain"
        />
        <Text style={headerStyles.brandText}>
          Gear <Text style={headerStyles.brandAccent}>Connect</Text>
        </Text>
      </View>
      <Text style={styles.headerCount}>
        {eventCount} {eventCount > 1 ? 'ÉVÉNEMENTS' : 'ÉVÉNEMENT'}
      </Text>
    </View>
  );
}
