import { ActivityIndicator, FlatList, View } from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/eventList.styles';
import EventItem from './EventItem';
import { useEvents } from './useEvents';

/** Liste de tous les événements de l'application. */
export default function EventListScreen() {
  const { events, isLoading } = useEvents();

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={events}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <EventItem event={item} />}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}
