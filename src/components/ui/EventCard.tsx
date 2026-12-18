import { Feather } from '@expo/vector-icons';
import { Pressable, type StyleProp, Text, View, type ViewStyle } from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/eventCard.styles';
import { iconSize } from '@/styles/sizing';
import { formatEventTime } from '@/utils/dateUtils';
import DateBlock from './DateBlock';

interface Props {
  title: string;
  location: string;
  /** Date ISO de l'événement. */
  date: string;
  /** Ligne d'info en plus sous le lieu (ex. nombre de participants). */
  details?: string;
  onOpen: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Carte d'un événement : bloc date, nom, lieu et heure, bouton « Voir l'événement ». */
export default function EventCard({ title, location, date, details, onOpen, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.body}>
        <DateBlock date={date} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {location} · {formatEventTime(date)}
          </Text>
          {details ? <Text style={styles.meta}>{details}</Text> : null}
        </View>
      </View>

      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
      >
        <Text style={styles.ctaText}>Voir l'événement</Text>
        <Feather name="arrow-right" size={iconSize.sm} color={colors.onAccent} />
      </Pressable>
    </View>
  );
}
