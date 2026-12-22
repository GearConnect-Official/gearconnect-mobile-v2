import { Text, View } from 'react-native';
import { styles } from '@/styles/eventDetail.styles';

interface Props {
  items: string[];
}

/** Liste de pastilles (sponsors, tags) d'un événement. */
export default function EventChips({ items }: Props) {
  return (
    <View style={styles.chips}>
      {items.map((item) => (
        <Text key={item} style={styles.chip}>
          {item}
        </Text>
      ))}
    </View>
  );
}
