import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import MapScreen from '@/components/map/MapScreen';
import { palette } from '@/styles/colors';
import { styles } from '@/styles/eventsScreen.styles';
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
          <TouchableOpacity
            style={[styles.toggleBtn, view === 'map' && styles.toggleBtnActive]}
            onPress={() => setView('map')}
          >
            <Text style={[styles.toggleText, view === 'map' && styles.toggleTextActive]}>
              Carte
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, view === 'list' && styles.toggleBtnActive]}
            onPress={() => setView('list')}
          >
            <Text style={[styles.toggleText, view === 'list' && styles.toggleTextActive]}>
              Tous les événements
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {view === 'map' ? <MapScreen onSelectionChange={setHasMapSelection} /> : <EventListScreen />}

      {SHOW_CREATE_EVENT && canCreateEvent && !hasMapSelection && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/createEvent')}
          accessibilityRole="button"
          accessibilityLabel="Créer un événement"
        >
          <Feather name="plus" size={18} color={palette.white} />
        </TouchableOpacity>
      )}
    </View>
  );
}
