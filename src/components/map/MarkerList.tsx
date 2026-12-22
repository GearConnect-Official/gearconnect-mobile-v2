import { router } from 'expo-router';
import { FlatList } from 'react-native';
import { EventCard, Text } from '@/components/ui';
import { styles } from '@/styles/map.styles';
import { formatDistanceKm } from '@/utils/distanceUtils';
import { sortMarkers } from './mapFilters';
import type { MapMarker } from './useMap';

interface Props {
  markers: MapMarker[];
  /** Place à laisser en haut pour la recherche et les filtres, posés par-dessus. */
  topInset: number;
}

function details({ participantCount, distanceKm }: MapMarker): string {
  const participants = `${participantCount} participant${participantCount > 1 ? 's' : ''}`;
  return distanceKm === null ? participants : `${participants} · ${formatDistanceKm(distanceKm)}`;
}

/** Remplace la carte quand elle ne peut pas s'afficher (Android sans clé Google Maps) : mêmes événements, en liste. */
export default function MarkerList({ markers, topInset }: Props) {
  return (
    <FlatList
      data={sortMarkers(markers, 'distance')}
      keyExtractor={(marker) => marker.id}
      contentContainerStyle={[styles.markerList, { paddingTop: topInset }]}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <Text variant="caption" color="textSecondary">
          La carte n'est pas disponible dans cette version de l'app. Voici les événements en liste.
        </Text>
      }
      ListEmptyComponent={<Text color="textSecondary">Aucun événement à afficher.</Text>}
      renderItem={({ item }) => (
        <EventCard
          title={item.title}
          location={item.location}
          date={item.date}
          details={details(item)}
          onOpen={() => router.push(`/eventDetail?id=${item.id}`)}
        />
      )}
    />
  );
}
