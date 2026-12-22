import { Feather } from '@expo/vector-icons';
import { type Tabs, useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { colors } from '@/styles/colors';
import { iconSize } from '@/styles/sizing';
import { spacing } from '@/styles/spacing';
import { publishShape, styles } from '@/styles/tabBar.styles';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];
type IconName = ComponentProps<typeof Feather>['name'];

const { width: PW, height: PH, cut: PC } = publishShape;
const PUBLISH_POINTS = `0,0 ${PW},0 ${PW},${PH - PC} ${PW - PC},${PH} 0,${PH}`;

type TabItem =
  | { kind: 'route'; route: string; label: string; icon: IconName }
  | { kind: 'disabled'; label: string; icon: IconName }
  | { kind: 'publish' };

const ITEMS: TabItem[] = [
  { kind: 'route', route: 'home', label: 'Feed', icon: 'menu' },
  { kind: 'disabled', label: 'Recos', icon: 'star' },
  { kind: 'publish' },
  { kind: 'route', route: 'events', label: 'Carte', icon: 'map' },
  { kind: 'route', route: 'profile', label: 'Profil', icon: 'user' },
];

/** Barre d'onglets carbone : onglets, onglet à venir grisé et bouton de publication au centre. */
export default function TabBar({ state, emitter, navigateToTab, insets }: TabBarProps) {
  const router = useRouter();
  const focusedName = state.routes[state.index]?.name;

  const openTab = (name: string) => {
    const route = state.routes.find((r) => r.name === name);
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (focusedName !== name && !event.defaultPrevented) {
      navigateToTab(route.key);
    }
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {ITEMS.map((item) => {
        if (item.kind === 'publish') {
          return (
            <View key="publish" style={styles.item}>
              <Pressable
                onPress={() => router.push('/publication')}
                accessibilityRole="button"
                accessibilityLabel="Publier"
                style={({ pressed }) => [styles.publish, pressed && styles.publishPressed]}
              >
                <Svg width={PW} height={PH} style={styles.publishShape}>
                  <Polygon points={PUBLISH_POINTS} fill={colors.accentPressed} />
                </Svg>
                <Feather name="plus" size={iconSize.lg} color={colors.onAccent} />
              </Pressable>
            </View>
          );
        }

        if (item.kind === 'disabled') {
          return (
            <View
              key={item.label}
              style={[styles.item, styles.disabled]}
              accessibilityState={{ disabled: true }}
            >
              <Feather name={item.icon} size={iconSize.xl} color={colors.textMuted} />
              <Text style={[styles.label, { color: colors.textMuted }]}>{item.label}</Text>
            </View>
          );
        }

        const focused = focusedName === item.route;
        const tint = focused ? colors.textPrimary : colors.textMuted;
        return (
          <Pressable
            key={item.route}
            style={styles.item}
            onPress={() => openTab(item.route)}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={item.label}
          >
            {focused && <View style={styles.indicator} />}
            <Feather name={item.icon} size={iconSize.xl} color={tint} />
            <Text style={[styles.label, { color: tint }]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
