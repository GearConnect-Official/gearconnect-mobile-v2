import { Feather } from '@expo/vector-icons';
import { Alert, Linking, Platform, Pressable, View } from 'react-native';
import { MapPreview } from '@/components/map';
import { Text } from '@/components/ui';
import { ENV } from '@/config/env';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/eventDetail.styles';
import { iconSize } from '@/styles/sizing';
import { getMapsUrl } from '@/utils/eventUtils';

interface Props {
  latitude: number;
  longitude: number;
  /** Titre du pin. */
  title: string;
}

/** Aperçu fixe du lieu de l'événement avec son pin ; toucher la carte ouvre l'app de cartes du téléphone. */
export default function EventLocationMap({ latitude, longitude, title }: Props) {
  const os = Platform.OS === 'ios' ? 'ios' : 'android';

  function openInMaps() {
    Linking.openURL(getMapsUrl(latitude, longitude, title, os)).catch(() =>
      Alert.alert('Échec', "Impossible d'ouvrir l'application de cartes."),
    );
  }

  return (
    <Pressable
      onPress={openInMaps}
      accessibilityRole="button"
      accessibilityLabel="Ouvrir le lieu dans l'application de cartes"
    >
      {ENV.hasNativeMap ? (
        // Les touchers vont au Pressable : la carte ne capte plus le défilement de la page.
        <View pointerEvents="none">
          <MapPreview latitude={latitude} longitude={longitude} title={title} style={styles.map} />
        </View>
      ) : (
        <View style={styles.row}>
          <Feather name="map" size={iconSize.md} color={colors.textSecondary} />
          <Text style={styles.rowText}>Voir sur la carte</Text>
          <Feather name="external-link" size={iconSize.sm} color={colors.textSecondary} />
        </View>
      )}
    </Pressable>
  );
}
