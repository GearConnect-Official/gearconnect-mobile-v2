import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { styles } from '@/styles/profile.styles';
import type { FollowListKind } from '@/types/follow.types';
import type { ProfileStats } from '@/types/user.types';

const ITEMS: { key: keyof ProfileStats; label: string }[] = [
  { key: 'posts', label: 'Publications' },
  { key: 'followers', label: 'Abonnés' },
  { key: 'following', label: 'Abonnements' },
  { key: 'events', label: 'Événements' },
];

interface Props {
  stats: ProfileStats;
  /** Toucher « Abonnés » ou « Abonnements ». */
  onOpenFollowList: (list: FollowListKind) => void;
}

/** Compteurs du profil. Une colonne sans valeur est masquée, et la barre entière si aucune n'en a. */
export default function StatsBar({ stats, onOpenFollowList }: Props) {
  const visible = ITEMS.filter((item) => stats[item.key] != null);
  if (visible.length === 0) return null;

  return (
    <View style={styles.stats}>
      {visible.map(({ key, label }, index) => {
        const style = [styles.stat, index > 0 && styles.statDivider];
        const content = (
          <>
            <Text variant="statSmall">{stats[key]}</Text>
            <Text variant="micro" color="textSecondary">
              {label}
            </Text>
          </>
        );
        if (key !== 'followers' && key !== 'following') {
          return (
            <View key={key} style={style}>
              {content}
            </View>
          );
        }
        return (
          <Pressable
            key={key}
            style={({ pressed }) => [style, pressed && styles.statPressed]}
            onPress={() => onOpenFollowList(key)}
            accessibilityRole="button"
            accessibilityLabel={`${label} : ${stats[key]}`}
          >
            {content}
          </Pressable>
        );
      })}
    </View>
  );
}
