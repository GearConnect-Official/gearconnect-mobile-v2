import { Feather } from '@expo/vector-icons';
import { type ImageRef, useImage } from 'expo-image';
import { AppleMaps, GoogleMaps } from 'expo-maps';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/styles/colors';
import { googleMapStyle } from '@/styles/googleMapStyle';
import { SHEET_COLLAPSED, styles } from '@/styles/map.styles';
import { spacing } from '@/styles/spacing';
import MapBottomSheet from './MapBottomSheet';
import MapHeader from './MapHeader';
import MapSearchBar from './MapSearchBar';
import { filterMarkers, NEARBY_RADIUS_KM, type QuickFilter } from './mapFilters';
import { type MapMarker, useMap } from './useMap';

interface Props {
  onSelectionChange?: (isSelected: boolean) => void;
}

/** Hauteur occupée en haut de la carte par la recherche, puis par les filtres rapides. */
const SEARCH_HEIGHT = 72;
const FILTERS_HEIGHT = 40;

/** Zoom de la caméra quand on se recentre sur sa position. */
const RECENTER_ZOOM = 14;

/** Cercle du filtre « proche » : rouge très transparent, contour un peu plus marqué. */
const RADIUS_FILL = 'rgba(225, 6, 0, 0.08)';
const RADIUS_LINE = 'rgba(225, 6, 0, 0.45)';

/** Fond Apple atténué : l'enum n'est pas exporté par expo-maps, d'où la valeur brute. */
const APPLE_MUTED_EMPHASIS = 'MUTED' as NonNullable<AppleMaps.MapProperties['emphasis']>;

/** Lieux Apple Maps utiles aux pilotes ; tous les autres sont masqués. */
const APPLE_POINTS_OF_INTEREST = [
  AppleMaps.PointOfInterestCategory.GO_KART,
  AppleMaps.PointOfInterestCategory.PARKING,
  AppleMaps.PointOfInterestCategory.GAS_STATION,
  AppleMaps.PointOfInterestCategory.EV_CHARGER,
];

/** Icône du marqueur : biseau rouge, plus grand et cerclé quand il est sélectionné. */
function markerIcon(
  marker: MapMarker,
  selectedId: string | null,
  icons: { normal: ImageRef | null; selected: ImageRef | null },
) {
  return (marker.id === selectedId ? icons.selected : icons.normal) ?? undefined;
}

/** Carte interactive affichant les événements proches sous forme de markers. */
export default function MapScreen({ onSelectionChange }: Props) {
  const {
    cameraPosition,
    isLoading,
    markers,
    selectedMarkerId,
    setSelectedMarkerId,
    userLocation,
  } = useMap();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<QuickFilter>('all');
  const [showFilters, setShowFilters] = useState(true);
  const appleMapRef = useRef<AppleMaps.MapView>(null);
  const googleMapRef = useRef<GoogleMaps.MapView>(null);

  const visibleMarkers = useMemo(
    () => filterMarkers(markers, query, filter),
    [markers, query, filter],
  );
  const icons = {
    normal: useImage(require('../../../assets/images/map/marker.png')),
    selected: useImage(require('../../../assets/images/map/marker-selected.png')),
  };

  useEffect(() => {
    onSelectionChange?.(selectedMarkerId !== null);
  }, [selectedMarkerId, onSelectionChange]);

  // L'événement sélectionné ne correspond plus à la recherche ou au filtre : on ferme le panneau.
  useEffect(() => {
    if (selectedMarkerId !== null && !visibleMarkers.some((m) => m.id === selectedMarkerId)) {
      setSelectedMarkerId(null);
    }
  }, [visibleMarkers, selectedMarkerId, setSelectedMarkerId]);

  const sheetHeight = selectedMarkerId !== null ? SHEET_COLLAPSED : 0;
  const topHeight = SEARCH_HEIGHT + (showFilters ? FILTERS_HEIGHT : 0);
  const radiusCircles =
    filter === 'nearby' && userLocation
      ? [
          {
            id: 'radius',
            center: userLocation,
            radius: NEARBY_RADIUS_KM * 1000,
            color: RADIUS_FILL,
            lineColor: RADIUS_LINE,
            lineWidth: 1,
          },
        ]
      : [];

  const recenter = () => {
    if (!userLocation) return;
    const camera = { coordinates: userLocation, zoom: RECENTER_ZOOM };
    if (Platform.OS === 'ios') appleMapRef.current?.setCameraPosition(camera);
    else googleMapRef.current?.setCameraPosition({ ...camera, duration: 500 });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <MapHeader eventCount={visibleMarkers.length} />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <View style={styles.mapArea}>
          {Platform.OS === 'ios' ? (
            <AppleMaps.View
              ref={appleMapRef}
              style={styles.map}
              cameraPosition={cameraPosition}
              colorScheme={AppleMaps.MapColorScheme.DARK}
              circles={radiusCircles}
              annotations={visibleMarkers.map((marker) => ({
                id: marker.id,
                coordinates: { latitude: marker.latitude, longitude: marker.longitude },
                title: marker.title,
                icon: markerIcon(marker, selectedMarkerId, icons),
              }))}
              properties={{
                isMyLocationEnabled: true,
                emphasis: APPLE_MUTED_EMPHASIS,
                elevation: AppleMaps.MapStyleElevation.FLAT,
                pointsOfInterest: { including: APPLE_POINTS_OF_INTEREST },
              }}
              uiSettings={{
                compassEnabled: false,
                myLocationButtonEnabled: false,
                scaleBarEnabled: false,
                togglePitchEnabled: false,
              }}
              onAnnotationClick={(annotation) => {
                if (annotation.id) setSelectedMarkerId(annotation.id);
              }}
              onMarkerClick={(marker) => {
                if (marker.id) setSelectedMarkerId(marker.id);
              }}
            />
          ) : (
            <GoogleMaps.View
              ref={googleMapRef}
              style={styles.map}
              cameraPosition={cameraPosition}
              colorScheme={GoogleMaps.MapColorScheme.DARK}
              circles={radiusCircles}
              markers={visibleMarkers.map((marker) => ({
                id: marker.id,
                coordinates: { latitude: marker.latitude, longitude: marker.longitude },
                title: marker.title,
                icon: markerIcon(marker, selectedMarkerId, icons),
                anchor: { x: 0.5, y: 0.5 },
                zIndex: marker.id === selectedMarkerId ? 1 : 0,
              }))}
              properties={{
                isMyLocationEnabled: true,
                mapStyleOptions: { json: googleMapStyle },
              }}
              uiSettings={{
                compassEnabled: false,
                mapToolbarEnabled: false,
                myLocationButtonEnabled: false,
                zoomControlsEnabled: false,
                indoorLevelPickerEnabled: false,
              }}
              contentPadding={{ top: topHeight, bottom: sheetHeight }}
              onMarkerClick={(marker) => {
                if (marker.id) setSelectedMarkerId(marker.id);
              }}
            />
          )}

          {selectedMarkerId !== null && (
            <TouchableWithoutFeedback onPress={() => setSelectedMarkerId(null)}>
              <View style={StyleSheet.absoluteFill} />
            </TouchableWithoutFeedback>
          )}

          <MapSearchBar
            query={query}
            onQueryChange={setQuery}
            filter={filter}
            onFilterChange={setFilter}
            showFilters={showFilters}
            onToggleFilters={() => setShowFilters((shown) => !shown)}
          />

          <Pressable
            style={[
              styles.control,
              styles.recenter,
              { bottom: sheetHeight + spacing.md },
              !userLocation && styles.controlDisabled,
            ]}
            onPress={recenter}
            disabled={!userLocation}
            accessibilityRole="button"
            accessibilityLabel="Me recentrer"
            accessibilityState={{ disabled: !userLocation }}
          >
            <Feather name="crosshair" size={18} color={colors.accent} />
          </Pressable>

          <MapBottomSheet
            markers={visibleMarkers}
            selectedMarkerId={selectedMarkerId}
            onClose={() => setSelectedMarkerId(null)}
          />
        </View>
      )}
    </SafeAreaView>
  );
}
