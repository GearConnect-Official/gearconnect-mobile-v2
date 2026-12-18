import { View } from 'react-native';
import { Text } from '@/components/ui';
import { styles } from '@/styles/profile.styles';
import type { ProfileStats } from '@/types/user.types';

const ITEMS: { key: keyof ProfileStats; label: string }[] = [
  { key: 'posts', label: 'Publications' },
  { key: 'followers', label: 'Abonnés' },
  { key: 'following', label: 'Abonnements' },
  { key: 'events', label: 'Événements' },
];

interface Props {
  stats: ProfileStats;
}

/** Compteurs du profil. Une colonne sans valeur est masquée, et la barre entière si aucune n'en a. */
export default function StatsBar({ stats }: Props) {
  const visible = ITEMS.filter((item) => stats[item.key] != null);
  if (visible.length === 0) return null;

  return (
    <View style={styles.stats}>
      {visible.map((item, index) => (
        <View key={item.key} style={[styles.stat, index > 0 && styles.statDivider]}>
          <Text variant="statSmall">{stats[item.key]}</Text>
          <Text variant="micro" color="textSecondary">
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
