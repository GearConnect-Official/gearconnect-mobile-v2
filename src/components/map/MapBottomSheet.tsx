import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { colors } from '@/styles/colors';
import { styles as cardStyles } from '@/styles/feedEventCard.styles';
import { SHEET_COLLAPSED, styles } from '@/styles/map.styles';
import { formatEventDay, formatEventTime } from '@/utils/dateUtils';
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
  onClose: () => void;
}

function openEvent(id: string) {
  router.push(`/eventDetail?id=${id}`);
}

/** Bloc date d'un événement : jour de la semaine, jour du mois, mois. */
function DateBlock({ iso }: { iso: string }) {
  const { weekday, day, month } = formatEventDay(iso);
  return (
    <View style={cardStyles.dateBlock}>
      <Text style={cardStyles.weekday}>{weekday}</Text>
      <Text style={cardStyles.day}>{day}</Text>
      <Text style={cardStyles.month}>{month}</Text>
    </View>
  );
}

/** Carte de l'événement sélectionné, dans le style de la carte événement du feed. */
function EventCard({ marker }: { marker: MapMarker }) {
  return (
    <View style={[cardStyles.card, styles.cardOnSheet]}>
      <View style={cardStyles.body}>
        <DateBlock iso={marker.date} />
        <View style={cardStyles.info}>
          <Text style={cardStyles.title} numberOfLines={2}>
            {marker.title}
          </Text>
          <Text style={cardStyles.meta} numberOfLines={1}>
            {marker.location} · {formatEventTime(marker.date)}
          </Text>
          <Text style={cardStyles.meta}>
            {marker.participantCount} participant{marker.participantCount > 1 ? 's' : ''}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={() => openEvent(marker.id)}
        accessibilityRole="button"
        style={({ pressed }) => [cardStyles.cta, pressed && cardStyles.ctaPressed]}
      >
        <Text style={cardStyles.ctaText}>Voir l'événement</Text>
        <Feather name="arrow-right" size={14} color={colors.onAccent} />
      </Pressable>
    </View>
  );
}

/** Ligne de la liste « À proximité ». */
function EventRow({ marker, selected }: { marker: MapMarker; selected: boolean }) {
  return (
    <Pressable
      style={[styles.row, selected && styles.rowSelected]}
      onPress={() => openEvent(marker.id)}
      accessibilityRole="button"
    >
      <DateBlock iso={marker.date} />
      <View style={styles.rowInfo}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {marker.title}
        </Text>
        <Text style={styles.rowSub} numberOfLines={1}>
          {marker.location} · {formatEventTime(marker.date)}
        </Text>
      </View>
      <Text style={[styles.distance, selected && styles.distanceActive]}>
        {formatDistanceKm(marker.distanceKm)}
      </Text>
    </Pressable>
  );
}

/** Panneau du bas : événement sélectionné, puis liste des événements proches une fois déplié. */
export default function MapBottomSheet({ markers, selectedMarkerId }: Props) {
  const { height } = useWindowDimensions();
  const expandedHeight = Math.round(height * EXPANDED_RATIO);
  const sheetHeight = useSharedValue(SHEET_COLLAPSED);
  const [isExpanded, setIsExpanded] = useState(false);
  const [sort, setSort] = useState<MarkerSort>('distance');

  useEffect(() => {
    sheetHeight.value = withSpring(SHEET_COLLAPSED);
    setIsExpanded(false);
  }, [sheetHeight]);

  const expand = () => {
    sheetHeight.value = withSpring(expandedHeight);
    setIsExpanded(true);
  };
  const collapse = () => {
    sheetHeight.value = withSpring(SHEET_COLLAPSED);
    setIsExpanded(false);
  };

  const panGesture = Gesture.Pan().onEnd((e) => {
    'worklet';
    if (e.velocityY < -200 || e.translationY < -40) {
      sheetHeight.value = withSpring(expandedHeight);
      runOnJS(setIsExpanded)(true);
    } else if (e.velocityY > 200 || e.translationY > 40) {
      sheetHeight.value = withSpring(SHEET_COLLAPSED);
      runOnJS(setIsExpanded)(false);
    }
  });
  const animatedStyle = useAnimatedStyle(() => ({ height: sheetHeight.value }));

  const selectedMarker = markers.find((m) => m.id === selectedMarkerId);
  if (!selectedMarker) return null;

  const nearby = sortMarkers(markers, sort);
  const othersCount = markers.length - 1;

  return (
    <Animated.View style={[styles.sheet, animatedStyle]}>
      <GestureDetector gesture={panGesture}>
        <View style={styles.grab}>
          <View style={styles.handle} />
          {isExpanded ? (
            <View style={styles.sheetRow}>
              <Text style={styles.listTitle}>
                À proximité <Text style={styles.listCount}>{markers.length}</Text>
              </Text>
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
            </View>
          ) : (
            <View style={styles.sheetRow}>
              <Text style={styles.sheetLabel}>Événement sélectionné</Text>
              <Text style={[styles.distance, styles.distanceActive]}>
                {formatDistanceKm(selectedMarker.distanceKm)}
              </Text>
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
          <Pressable style={styles.link} onPress={collapse} accessibilityRole="button">
            <Feather name="chevron-down" size={14} color={colors.textSecondary} />
            <Text style={styles.linkText}>Revenir à la carte</Text>
          </Pressable>
        </>
      ) : (
        <>
          <EventCard marker={selectedMarker} />
          {othersCount > 0 && (
            <Pressable style={styles.link} onPress={expand} accessibilityRole="button">
              <Feather name="chevron-up" size={14} color={colors.textSecondary} />
              <Text style={styles.linkText}>
                {othersCount} {othersCount > 1 ? 'autres' : 'autre'} à proximité
              </Text>
            </Pressable>
          )}
        </>
      )}
    </Animated.View>
  );
}
