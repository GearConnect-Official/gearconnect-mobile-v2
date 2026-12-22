import { AppleMaps, GoogleMaps } from 'expo-maps';
import { Platform, type StyleProp, type ViewStyle } from 'react-native';
import { ENV } from '@/config/env';

interface Props {
  latitude: number;
  longitude: number;
  /** Titre du pin. */
  title: string;
  style?: StyleProp<ViewStyle>;
}

/** Petite carte centrée sur un lieu et son pin. Rien si la carte native est indisponible (`ENV.hasNativeMap`). */
export default function MapPreview({ latitude, longitude, title, style }: Props) {
  if (!ENV.hasNativeMap) return null;

  const cameraPosition = { coordinates: { latitude, longitude }, zoom: 14 };
  const markers = [{ id: '1', coordinates: { latitude, longitude }, title }];

  return Platform.OS === 'ios' ? (
    <AppleMaps.View style={style} cameraPosition={cameraPosition} markers={markers} />
  ) : (
    <GoogleMaps.View style={style} cameraPosition={cameraPosition} markers={markers} />
  );
}
