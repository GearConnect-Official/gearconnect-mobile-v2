import { Feather } from '@expo/vector-icons';
import { useImage } from 'expo-image';
import { AppleMaps, GoogleMaps } from 'expo-maps';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui';
import { colors, mapColors } from '@/styles/colors';
import { googleMapStyle } from '@/styles/googleMapStyle';
import { SHEET_COLLAPSED, styles } from '@/styles/map.styles';
import { borderWidth, iconSize } from '@/styles/sizing';
import { spacing } from '@/styles/spacing';
import MapBottomSheet from './MapBottomSheet';
import MapSearchBar from './MapSearchBar';
import { filterMarkers, groupByLocation, NEARBY_RADIUS_KM, type QuickFilter } from './mapFilters';
import { useMap } from './useMap';

interface Props {
  onSelectionChange?: (isSelected: boolean) => void;
}

/** Hauteur occupée en haut de la carte par la recherche, puis par les filtres rapides. */
const SEARCH_HEIGHT = 72;
const FILTERS_HEIGHT = 40;

/** Zoom de la caméra quand on se recentre sur sa position. */
const RECENTER_ZOOM = 14;

/** Cercle du filtre « proche » : rouge très transparent, contour un peu plus marqué. */

/** Le pin est centré sur l'événement (l'icône est un carré, pas une goutte). */
const PIN_ANCHOR = { x: 0.5, y: 0.5 };

// Réglages fixes des cartes, déclarés une seule fois pour ne pas les renvoyer au natif à chaque rendu.

/** iOS : mode sombre atténué, seuls les lieux utiles aux pilotes restent visibles. */
const APPLE_PROPERTIES: AppleMaps.MapProperties = {
  isMyLocationEnabled: true,
  // Sans ça, toucher un lieu de la carte le sélectionne au lieu de fermer l'événement.
  selectionEnabled: false,
  // L'enum n'est pas exporté par expo-maps, d'où la valeur brute.
  emphasis: 'MUTED' as AppleMaps.MapProperties['emphasis'],
  elevation: AppleMaps.MapStyleElevation.FLAT,
  pointsOfInterest: {
    including: [
      AppleMaps.PointOfInterestCategory.GO_KART,
      AppleMaps.PointOfInterestCategory.PARKING,
      AppleMaps.PointOfInterestCategory.GAS_STATION,
      AppleMaps.PointOfInterestCategory.EV_CHARGER,
    ],
  },
};
const APPLE_UI_SETTINGS: AppleMaps.MapUISettings = {
  compassEnabled: false,
  myLocationButtonEnabled: false,
  scaleBarEnabled: false,
  togglePitchEnabled: false,
};

/** Android : style carbone, boutons natifs masqués (on a les nôtres). */
const GOOGLE_PROPERTIES: GoogleMaps.MapProperties = {
  isMyLocationEnabled: true,
  mapStyleOptions: { json: googleMapStyle },
};
const GOOGLE_UI_SETTINGS: GoogleMaps.MapUISettings = {
  compassEnabled: false,
  mapToolbarEnabled: false,
  myLocationButtonEnabled: false,
  zoomControlsEnabled: false,
  indoorLevelPickerEnabled: false,
};

function eventCountLabel(count: number): string {
  return `${count} ${count > 1 ? 'ÉVÉNEMENTS' : 'ÉVÉNEMENT'}`;
}

/** Carte interactive des événements proches : recherche, filtres, pins et panneau du bas. */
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
  const pinIcon = useImage(require('../../../assets/images/map/marker.png'));
  const selectedPinIcon = useImage(require('../../../assets/images/map/marker-selected.png'));

  const visibleMarkers = useMemo(
    () => filterMarkers(markers, query, filter),
    [markers, query, filter],
  );

  const groups = useMemo(() => groupByLocation(visibleMarkers), [visibleMarkers]);

  // Même liste pour les deux plateformes : Apple ignore simplement zIndex.
  const pins = useMemo(
    () =>
      groups.map((group) => {
        const first = group[0];
        const selected = group.some((m) => m.id === selectedMarkerId);
        return {
          id: first.id,
          coordinates: { latitude: first.latitude, longitude: first.longitude },
          title: group.length > 1 ? `${group.length} événements` : first.title,
          icon: (selected ? selectedPinIcon : pinIcon) ?? undefined,
          anchor: PIN_ANCHOR,
          zIndex: selected ? 1 : 0,
        };
      }),
    [groups, selectedMarkerId, pinIcon, selectedPinIcon],
  );

  // Les événements au même endroit que celui sélectionné (lui compris), pour les flèches du panneau.
  const selectedGroup = useMemo(
    () => groups.find((group) => group.some((m) => m.id === selectedMarkerId)) ?? [],
    [groups, selectedMarkerId],
  );

  const radiusCircles = useMemo(
    () =>
      filter === 'nearby' && userLocation
        ? [
            {
              id: 'radius',
              center: userLocation,
              radius: NEARBY_RADIUS_KM * 1000,
              color: mapColors.radiusFill,
              lineColor: mapColors.radiusLine,
              lineWidth: borderWidth.thin,
            },
          ]
        : [],
    [filter, userLocation],
  );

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

  const selectPin = (pin: { id?: string }) => {
    if (pin.id) setSelectedMarkerId(pin.id);
  };

  const recenter = () => {
    if (!userLocation) return;
    const camera = { coordinates: userLocation, zoom: RECENTER_ZOOM };
    if (Platform.OS === 'ios') appleMapRef.current?.setCameraPosition(camera);
    else googleMapRef.current?.setCameraPosition({ ...camera, duration: 500 });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader>
        <Text style={styles.headerCount}>{eventCountLabel(visibleMarkers.length)}</Text>
      </AppHeader>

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
              properties={APPLE_PROPERTIES}
              uiSettings={APPLE_UI_SETTINGS}
              annotations={pins}
              circles={radiusCircles}
              onAnnotationClick={selectPin}
              onMapClick={() => setSelectedMarkerId(null)}
            />
          ) : (
            <GoogleMaps.View
              ref={googleMapRef}
              style={styles.map}
              cameraPosition={cameraPosition}
              colorScheme={GoogleMaps.MapColorScheme.DARK}
              properties={GOOGLE_PROPERTIES}
              uiSettings={GOOGLE_UI_SETTINGS}
              markers={pins}
              circles={radiusCircles}
              contentPadding={{ top: topHeight, bottom: sheetHeight }}
              onMarkerClick={selectPin}
              onMapClick={() => setSelectedMarkerId(null)}
            />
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
            <Feather name="crosshair" size={iconSize.lg} color={colors.accent} />
          </Pressable>

          <MapBottomSheet
            markers={visibleMarkers}
            selectedMarkerId={selectedMarkerId}
            sameLocation={selectedGroup}
            onSelect={setSelectedMarkerId}
          />
        </View>
      )}
    </SafeAreaView>
  );
}
