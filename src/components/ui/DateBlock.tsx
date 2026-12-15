import { Text, View } from 'react-native';
import { styles } from '@/styles/dateBlock.styles';
import { formatEventDay } from '@/utils/dateUtils';

interface Props {
  /** Date ISO de l'événement. */
  date: string;
}

/** Petit calendrier : jour de la semaine, jour du mois et mois (« SAM 12 DÉC »). */
export default function DateBlock({ date }: Props) {
  const { weekday, day, month } = formatEventDay(date);
  return (
    <View style={styles.block}>
      <Text style={styles.weekday}>{weekday}</Text>
      <Text style={styles.day}>{day}</Text>
      <Text style={styles.month}>{month}</Text>
    </View>
  );
}
