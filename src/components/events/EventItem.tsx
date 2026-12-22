import { useRouter } from 'expo-router';
import { EventCard } from '@/components/ui';
import { styles } from '@/styles/eventItem.styles';
import type { Event } from '@/types/event.types';

interface Props {
  event: Event;
}

/** Résumé d'un événement dans la liste, même carte que sur la carte. */
export default function EventItem({ event }: Props) {
  const router = useRouter();

  return (
    <EventCard
      title={event.name}
      location={event.location}
      date={event.date}
      details={`${event.participantsCount} participant${event.participantsCount > 1 ? 's' : ''}`}
      onOpen={() => router.push(`/eventDetail?id=${event.id}`)}
      style={styles.card}
    />
  );
}
