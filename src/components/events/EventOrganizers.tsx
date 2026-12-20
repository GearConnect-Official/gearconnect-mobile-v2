import { Pressable, Text } from 'react-native';
import { styles } from '@/styles/eventDetail.styles';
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
            onPress={() => onOpenProfile(userId)}
            accessibilityRole="button"
            accessibilityLabel={`Voir le profil de ${name}`}
          >
            <Text style={[styles.body, styles.linkText]}>{name}</Text>
          </Pressable>
        ) : (
          <Text key={name} style={styles.body}>
            {name}
          </Text>
        ),
      )}
    </>
  );
}
