import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { styles } from '@/styles/eventDetail.styles';

interface Props {
  title: string;
  children: ReactNode;
}

/** Bloc titré de la page détail d'un événement. */
export default function EventSection({ title, children }: Props) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}
