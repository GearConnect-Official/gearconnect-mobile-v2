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
import { spacing } from '@/styles/spacing';
import MapBottomSheet from './MapBottomSheet';
import MapSearchBar from './MapSearchBar';
import { filterMarkers, NEARBY_RADIUS_KM, type QuickFilter } from './mapFilters';
import { useMap } from './useMap';

interface Props {
  onSelectionChange?: (isSelected: boolean) => void;
  /** Ouvre la création d'événement ; le bouton n'apparaît que pour un compte certifié. */
  onCreateEvent?: () => void;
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
export default function MapScreen({ onSelectionChange, onCreateEvent }: Props) {
  const {
    canCreateEvent,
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

  // Même liste pour les deux plateformes : Apple ignore simplement zIndex.
  const pins = useMemo(
    () =>
      visibleMarkers.map((marker) => {
        const selected = marker.id === selectedMarkerId;
        return {
          id: marker.id,
          coordinates: { latitude: marker.latitude, longitude: marker.longitude },
          title: marker.title,
          icon: (selected ? selectedPinIcon : pinIcon) ?? undefined,
          anchor: PIN_ANCHOR,
          zIndex: selected ? 1 : 0,
        };
      }),
    [visibleMarkers, selectedMarkerId, pinIcon, selectedPinIcon],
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
              lineWidth: 1,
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

          {/* Boutons flottants, au-dessus du panneau : recentrer, puis créer (comptes certifiés). */}
          <View style={[styles.controls, { bottom: sheetHeight + spacing.md }]}>
            <Pressable
              style={[styles.control, !userLocation && styles.controlDisabled]}
              onPress={recenter}
              disabled={!userLocation}
              accessibilityRole="button"
              accessibilityLabel="Me recentrer"
              accessibilityState={{ disabled: !userLocation }}
            >
              <Feather name="crosshair" size={18} color={colors.accent} />
            </Pressable>

            {canCreateEvent && onCreateEvent && (
              <Pressable
                style={({ pressed }) => [
                  styles.control,
                  styles.createControl,
                  pressed && styles.createControlPressed,
                ]}
                onPress={onCreateEvent}
                accessibilityRole="button"
                accessibilityLabel="Créer un événement"
              >
                <Feather name="plus" size={20} color={colors.onAccent} />
              </Pressable>
            )}
          </View>

          <MapBottomSheet markers={visibleMarkers} selectedMarkerId={selectedMarkerId} />
        </View>
      )}
    </SafeAreaView>
  );
}
