import { Feather } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/feedHeader.styles';
import { hitSlop, iconSize } from '@/styles/sizing';

// Masqués tant que les notifications et la messagerie n'existent pas dans la v2 (aucune branche ne les a).
// Passer à true quand les écrans seront disponibles : le code reste prêt.
const SHOW_NOTIFICATIONS = false;
const SHOW_MESSAGES = false;

interface Props {
  notificationCount?: number;
  onOpenNotifications?: () => void;
  onOpenMessages?: () => void;
  onOpenSearch: () => void;
}

/** En-tête du feed : logo GearConnect, recherche de profils, notifications et messages. */
export default function FeedHeader({
  notificationCount = 0,
  onOpenNotifications,
  onOpenMessages,
  onOpenSearch,
}: Props) {
  return (
    <AppHeader>
      <View style={styles.actions}>
        <Pressable
          style={styles.action}
          onPress={onOpenSearch}
          accessibilityRole="button"
          accessibilityLabel="Rechercher un profil"
        >
          <Feather name="search" size={iconSize.xxl} color={colors.textPrimary} />
        </Pressable>
        {SHOW_NOTIFICATIONS && (
          <Pressable
            onPress={onOpenNotifications}
            hitSlop={hitSlop.md}
            accessibilityLabel="Notifications"
          >
            <Feather name="bell" size={iconSize.xxl} color={colors.textPrimary} />
            {notificationCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {notificationCount > 99 ? '99+' : notificationCount}
                </Text>
              </View>
            )}
          </Pressable>
        )}
        {SHOW_MESSAGES && (
          <Pressable onPress={onOpenMessages} hitSlop={hitSlop.md} accessibilityLabel="Messages">
            <Feather name="send" size={iconSize.xxl} color={colors.textPrimary} />
          </Pressable>
        )}
      </View>
    </AppHeader>
  );
}
