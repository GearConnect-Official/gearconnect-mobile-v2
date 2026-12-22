import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { styles } from '@/styles/eventDetail.styles';

interface Props {
  title: string;
  children: ReactNode;
}

/** Bloc titré de la page détail d'un événement. */
export default function EventSection({ title, children }: Props) {
  return (
    <View style={styles.section}>
      <Text variant="label" color="textMuted">
        {title}
      </Text>
      {children}
    </View>
  );
}
