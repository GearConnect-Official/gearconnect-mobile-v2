import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/eventDetail.styles';
import { iconSize } from '@/styles/sizing';
import type { EventOrganizer } from '@/types/event.types';

interface Props {
  organizers: EventOrganizer[];
  onOpenProfile: (userId: number) => void;
}

/** Organisateurs d'un événement : les membres ouvrent leur profil, les noms libres sont du texte. */
export default function EventOrganizers({ organizers, onOpenProfile }: Props) {
  return (
    <>
      {organizers.map(({ userId, name }) =>
        userId !== null ? (
          <Pressable
            key={`${userId}-${name}`}
            style={styles.row}
            onPress={() => onOpenProfile(userId)}
            accessibilityRole="button"
            accessibilityLabel={`Voir le profil de ${name}`}
          >
            <Text style={styles.rowText} numberOfLines={1}>
              {name}
            </Text>
            <Feather name="chevron-right" size={iconSize.md} color={colors.textSecondary} />
          </Pressable>
        ) : (
          <View key={name} style={styles.row}>
            <Text style={styles.rowText} numberOfLines={1}>
              {name}
            </Text>
          </View>
        ),
      )}
    </>
  );
}
