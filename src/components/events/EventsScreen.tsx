import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import MapScreen from '@/components/map/MapScreen';
import { styles } from '@/styles/eventsScreen.styles';
import EventListScreen from './EventListScreen';

type ActiveView = 'map' | 'list';

// Masqué pour suivre la maquette de la carte : le code reste prêt, passer à true pour le réafficher.
const SHOW_LIST_TOGGLE = false;

/**
 * Écran principal des événements : la carte (avec le bouton « créer » pour les comptes
 * certifiés) et, si le toggle est réactivé, la liste.
 */
export default function EventsScreen() {
  const [view, setView] = useState<ActiveView>('map');
  const router = useRouter();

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

      {view === 'map' ? (
        <MapScreen onCreateEvent={() => router.push('/createEvent')} />
      ) : (
        <EventListScreen />
      )}
    </View>
  );
}
