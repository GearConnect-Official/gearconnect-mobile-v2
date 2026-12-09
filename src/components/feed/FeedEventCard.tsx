import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles } from '@/styles/feedEventCard.styles';
import type { Event } from '@/types/event.types';
import { formatEventDay, formatEventTime } from '@/utils/dateUtils';

interface Props {
  event: Event;
  onOpen?: (eventId: number) => void;
}

/** Carte d'un événement dans le feed : bloc date, nom, lieu et heure, bouton « Voir l'événement ». */
function FeedEventCard({ event, onOpen }: Props) {
  const { weekday, day, month } = formatEventDay(event.date);

  return (
    <View style={styles.card}>
      <View style={styles.body}>
        <View style={styles.dateBlock}>
          <Text style={styles.weekday}>{weekday}</Text>
          <Text style={styles.day}>{day}</Text>
          <Text style={styles.month}>{month}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {event.name}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {event.location} · {formatEventTime(event.date)}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={() => onOpen?.(event.id)}
        accessibilityRole="button"
        style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
      >
        <Text style={styles.ctaText}>Voir l'événement</Text>
        <Text style={styles.ctaText}>{'>>>'}</Text>
      </Pressable>
    </View>
  );
}

export default memo(FeedEventCard);
