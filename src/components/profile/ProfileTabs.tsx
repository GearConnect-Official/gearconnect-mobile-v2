import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/profile.styles';
import { iconSize } from '@/styles/sizing';
import type { ProfileTab } from './useProfile';

const TABS: Record<
  ProfileTab,
  { label: string; icon: React.ComponentProps<typeof Feather>['name'] }
> = {
  posts: { label: 'Publications', icon: 'grid' },
  liked: { label: 'Likés', icon: 'heart' },
};

interface Props {
  /** Onglets affichés, dans l'ordre (le profil d'un autre n'a que les publications). */
  tabs: ProfileTab[];
  active: ProfileTab;
  onSelect: (tab: ProfileTab) => void;
}

/** Onglets de la grille du profil, avec un trait rouge sous l'onglet actif. */
export default function ProfileTabs({ tabs, active, onSelect }: Props) {
  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const selected = tab === active;
        const color = selected ? 'textPrimary' : 'textSecondary';
        return (
          <Pressable
            key={tab}
            style={styles.tab}
            onPress={() => onSelect(tab)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
          >
            <Feather name={TABS[tab].icon} size={iconSize.md} color={colors[color]} />
            <Text variant="label" color={color}>
              {TABS[tab].label}
            </Text>
            {selected && <View style={styles.tabIndicator} />}
          </Pressable>
        );
      })}
    </View>
  );
}
