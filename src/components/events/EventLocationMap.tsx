import { AppleMaps, GoogleMaps } from 'expo-maps';
import { Alert, Linking, Platform, Pressable, View } from 'react-native';
import { styles } from '@/styles/eventDetail.styles';
import { getMapsUrl } from '@/utils/eventUtils';

interface Props {
  latitude: number;
  longitude: number;
  /** Titre du pin. */
  title: string;
}

/** Aperçu fixe du lieu de l'événement avec son pin ; toucher la carte ouvre l'app de cartes du téléphone. */
export default function EventLocationMap({ latitude, longitude, title }: Props) {
  const cameraPosition = { coordinates: { latitude, longitude }, zoom: 14 };
  const markers = [{ id: '1', coordinates: { latitude, longitude }, title }];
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
      {/* Les touchers vont au Pressable : la carte ne capte plus le défilement de la page. */}
      <View pointerEvents="none">
        {os === 'ios' ? (
          <AppleMaps.View style={styles.map} cameraPosition={cameraPosition} markers={markers} />
        ) : (
          <GoogleMaps.View style={styles.map} cameraPosition={cameraPosition} markers={markers} />
        )}
      </View>
    </Pressable>
  );
}
