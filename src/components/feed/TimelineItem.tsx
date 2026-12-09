import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/timelineItem.styles';

export type TimelineMarker = 'post' | 'event';

interface Props {
  time: string;
  marker: TimelineMarker;
  children: ReactNode;
}

const MARKER_COLORS: Record<TimelineMarker, string> = {
  post: colors.markerPost,
  event: colors.markerEvent,
};

/** Ligne de la timeline du feed : heure et repère sur le rail, contenu à droite. */
export default function TimelineItem({ time, marker, children }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <Text style={styles.time}>{time}</Text>
        <View style={[styles.marker, { borderColor: MARKER_COLORS[marker] }]} />
        <View style={styles.line} />
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
}
