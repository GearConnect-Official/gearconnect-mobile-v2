import { View } from 'react-native';
import { Text } from '@/components/ui';
import { styles } from '@/styles/eventDetail.styles';

interface Props {
  items: string[];
}

/** Liste de pastilles (sponsors, tags) d'un événement. */
export default function EventChips({ items }: Props) {
  return (
    <View style={styles.chips}>
      {items.map((item) => (
        <View key={item} style={styles.chip}>
          <Text variant="caption" color="textSecondary">
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}
