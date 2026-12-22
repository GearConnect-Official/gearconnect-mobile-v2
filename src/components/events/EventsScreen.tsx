import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import MapScreen from '@/components/map/MapScreen';
import { Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/eventsScreen.styles';
import { iconSize } from '@/styles/sizing';
import EventListScreen from './EventListScreen';
import { useCanCreateEvent } from './useCanCreateEvent';

type ActiveView = 'map' | 'list';

// Masqués pour suivre la maquette de la carte : le code reste prêt, passer à true pour les réafficher.
const SHOW_LIST_TOGGLE = false;
const SHOW_CREATE_EVENT = true;

/** Écran principal des événements avec toggle carte / liste. */
export default function EventsScreen() {
  const [hasMapSelection, setHasMapSelection] = useState(false);
  const [view, setView] = useState<ActiveView>('map');
  const router = useRouter();
  const canCreateEvent = useCanCreateEvent();

  return (
    <View style={styles.container}>
      {SHOW_LIST_TOGGLE && (
        <View style={styles.toggle}>
          <Pressable
            style={[styles.toggleBtn, view === 'map' && styles.toggleBtnActive]}
            onPress={() => setView('map')}
            accessibilityRole="tab"
            accessibilityState={{ selected: view === 'map' }}
          >
            <Text variant="label" color={view === 'map' ? 'textPrimary' : 'textSecondary'}>
              Carte
            </Text>
          </Pressable>
          <Pressable
            style={[styles.toggleBtn, view === 'list' && styles.toggleBtnActive]}
            onPress={() => setView('list')}
            accessibilityRole="tab"
            accessibilityState={{ selected: view === 'list' }}
          >
            <Text variant="label" color={view === 'list' ? 'textPrimary' : 'textSecondary'}>
              Tous les événements
            </Text>
          </Pressable>
        </View>
      )}

      {view === 'map' ? <MapScreen onSelectionChange={setHasMapSelection} /> : <EventListScreen />}

      {SHOW_CREATE_EVENT && canCreateEvent && !hasMapSelection && (
        <Pressable
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          onPress={() => router.push('/createEvent')}
          accessibilityRole="button"
          accessibilityLabel="Créer un événement"
        >
          <Feather name="plus" size={iconSize.lg} color={colors.onAccent} />
        </Pressable>
      )}
    </View>
  );
}
