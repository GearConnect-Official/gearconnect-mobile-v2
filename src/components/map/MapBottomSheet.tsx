import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { DateBlock, EventCard } from '@/components/ui';
import { colors } from '@/styles/colors';
import { SHEET_COLLAPSED, styles } from '@/styles/map.styles';
import { iconSize } from '@/styles/sizing';
import { formatEventTime } from '@/utils/dateUtils';
import { formatDistanceKm } from '@/utils/distanceUtils';
import { type MarkerSort, sortMarkers } from './mapFilters';
import type { MapMarker } from './useMap';

const SORT_OPTIONS: { key: MarkerSort; label: string }[] = [
  { key: 'distance', label: 'Distance' },
  { key: 'date', label: 'Date' },
];

/** Part de la hauteur d'écran occupée par le panneau déplié. */
const EXPANDED_RATIO = 0.6;

interface Props {
  markers: MapMarker[];
  selectedMarkerId: string | null;
  sameLocation: MapMarker[];
  onSelect: (id: string) => void;
}

function openEvent(id: string) {
  router.push(`/eventDetail?id=${id}`);
}

function participantsLabel(count: number): string {
  return `${count} participant${count > 1 ? 's' : ''}`;
}

/** Ligne de la liste « À proximité ». */
function EventRow({ marker, selected }: { marker: MapMarker; selected: boolean }) {
  return (
    <Pressable
      style={[styles.row, selected && styles.rowSelected]}
      onPress={() => openEvent(marker.id)}
      accessibilityRole="button"
    >
      <DateBlock date={marker.date} />
      <View style={styles.rowInfo}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {marker.title}
        </Text>
        <Text style={styles.rowSub} numberOfLines={1}>
          {marker.location} · {formatEventTime(marker.date)}
        </Text>
      </View>
      {marker.distanceKm !== null && (
        <Text style={[styles.distance, selected && styles.distanceActive]}>
          {formatDistanceKm(marker.distanceKm)}
        </Text>
      )}
    </Pressable>
  );
}

/** Panneau du bas : événement sélectionné, puis liste des événements proches une fois déplié. */
export default function MapBottomSheet({
  markers,
  selectedMarkerId,
  sameLocation,
  onSelect,
}: Props) {
  const { height } = useWindowDimensions();
  const expandedHeight = Math.round(height * EXPANDED_RATIO);
  const sheetHeight = useSharedValue(SHEET_COLLAPSED);
  const [isExpanded, setIsExpanded] = useState(false);
  const [sort, setSort] = useState<MarkerSort>('distance');

  /** Déplie ou replie le panneau avec une animation. */
  const setExpanded = (expanded: boolean) => {
    sheetHeight.value = withSpring(expanded ? expandedHeight : SHEET_COLLAPSED);
    setIsExpanded(expanded);
  };

  // Un glissement franc vers le haut déplie, vers le bas replie.
  const panGesture = Gesture.Pan().onEnd((e) => {
    'worklet';
    if (e.velocityY < -200 || e.translationY < -40) runOnJS(setExpanded)(true);
    else if (e.velocityY > 200 || e.translationY > 40) runOnJS(setExpanded)(false);
  });
  const animatedStyle = useAnimatedStyle(() => ({ height: sheetHeight.value }));

  const selectedMarker = markers.find((m) => m.id === selectedMarkerId);
  if (!selectedMarker) return null;

  // Position de l'utilisateur inconnue : pas de distance, donc ni « à proximité » ni choix du tri.
  const hasDistance = selectedMarker.distanceKm !== null;
  const nearby = sortMarkers(markers, sort);
  const othersCount = markers.length - 1;
  const index = sameLocation.findIndex((m) => m.id === selectedMarkerId);
  const previous = sameLocation[(index - 1 + sameLocation.length) % sameLocation.length];
  const next = sameLocation[(index + 1) % sameLocation.length];

  return (
    <Animated.View style={[styles.sheet, animatedStyle]}>
      <GestureDetector gesture={panGesture}>
        <View style={styles.grab}>
          <View style={styles.handle} />
          {isExpanded ? (
            <View style={styles.sheetRow}>
              <Text style={styles.listTitle}>
                {hasDistance ? 'À proximité' : 'Événements'}{' '}
                <Text style={styles.listCount}>{markers.length}</Text>
              </Text>
              {hasDistance && (
                <View
                  style={styles.sort}
                  accessibilityRole="radiogroup"
                  accessibilityLabel="Trier par"
                >
                  {SORT_OPTIONS.map(({ key, label }) => {
                    const active = key === sort;
                    return (
                      <Pressable
                        key={key}
                        style={[styles.sortButton, active && styles.sortButtonActive]}
                        onPress={() => setSort(key)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: active }}
                      >
                        <Text style={[styles.sortText, active && styles.sortTextActive]}>
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          ) : (
            <View style={styles.sheetRow}>
              {sameLocation.length > 1 ? (
                <View style={styles.pager}>
                  <Pressable
                    onPress={() => onSelect(previous.id)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Événement précédent à cet endroit"
                  >
                    <Feather name="chevron-left" size={16} color={colors.textSecondary} />
                  </Pressable>
                  <Text style={styles.sheetLabel}>
                    {index + 1} / {sameLocation.length} à cet endroit{' '}
                  </Text>
                  <Pressable
                    onPress={() => onSelect(next.id)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Événement suivant à cet endroit"
                  >
                    <Feather name="chevron-right" size={16} color={colors.textSecondary} />
                  </Pressable>
                </View>
              ) : (
                <Text style={styles.sheetLabel}>Événement sélectionné</Text>
              )}
              {selectedMarker.distanceKm !== null && (
                <Text style={[styles.distance, styles.distanceActive]}>
                  {formatDistanceKm(selectedMarker.distanceKm)}
                </Text>
              )}
            </View>
          )}
        </View>
      </GestureDetector>

      {isExpanded ? (
        <>
          <ScrollView style={styles.list}>
            {nearby.map((m) => (
              <EventRow key={m.id} marker={m} selected={m.id === selectedMarker.id} />
            ))}
          </ScrollView>
          <Pressable
            style={styles.link}
            onPress={() => setExpanded(false)}
            accessibilityRole="button"
          >
            <Feather name="chevron-down" size={iconSize.sm} color={colors.textSecondary} />
            <Text style={styles.linkText}>Revenir à la carte</Text>
          </Pressable>
        </>
      ) : (
        <>
          <EventCard
            title={selectedMarker.title}
            location={selectedMarker.location}
            date={selectedMarker.date}
            details={participantsLabel(selectedMarker.participantCount)}
            onOpen={() => openEvent(selectedMarker.id)}
            style={styles.cardOnSheet}
          />
          {othersCount > 0 && (
            <Pressable
              style={styles.link}
              onPress={() => setExpanded(true)}
              accessibilityRole="button"
            >
              <Feather name="chevron-up" size={iconSize.sm} color={colors.textSecondary} />
              <Text style={styles.linkText}>
                {othersCount} {othersCount > 1 ? 'autres' : 'autre'}{' '}
                {hasDistance ? 'à proximité' : othersCount > 1 ? 'événements' : 'événement'}
              </Text>
            </Pressable>
          )}
        </>
      )}
    </Animated.View>
  );
}
