import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/feedHeader.styles';

interface Props {
  notificationCount?: number;
  onOpenNotifications?: () => void;
  onOpenMessages?: () => void;
}

/** En-tête du feed : logo GearConnect, notifications et messages. */
export default function FeedHeader({
  notificationCount = 0,
  onOpenNotifications,
  onOpenMessages,
}: Props) {
  return (
    <View style={styles.bar}>
      <View style={styles.brand}>
        <Image
          source={require('../../../assets/images/Logo GearConnect.png')}
          style={styles.logo}
          contentFit="contain"
        />
        <Text style={styles.brandText}>
          Gear <Text style={styles.brandAccent}>Connect</Text>
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={onOpenNotifications} hitSlop={10} accessibilityLabel="Notifications">
          <Feather name="bell" size={22} color={colors.textPrimary} />
          {notificationCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {notificationCount > 99 ? '99+' : notificationCount}
              </Text>
            </View>
          )}
        </Pressable>
        <Pressable onPress={onOpenMessages} hitSlop={10} accessibilityLabel="Messages">
          <Feather name="send" size={22} color={colors.textPrimary} />
        </Pressable>
      </View>
    </View>
  );
}
