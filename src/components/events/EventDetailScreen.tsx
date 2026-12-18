import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, DateBlock, ScreenHeader, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/eventDetail.styles';
import { iconSize } from '@/styles/sizing';
import { formatEventTime } from '@/utils/dateUtils';
import { useEventDetail } from './useEventDetail';

/** Détail d'un événement de course avec bouton pour rejoindre. */
export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { event, isLoading, error, join, isJoining, isAlreadyJoined } = useEventDetail(id);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Événement" onBack={router.back} />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : error || !event ? (
        <View style={styles.center}>
          <Text color="textSecondary">{error ?? 'Événement indisponible.'}</Text>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.hero}>
              <DateBlock date={event.date} />
              <View style={styles.heroText}>
                <Text variant="title">{event.name}</Text>
                <View style={styles.meta}>
                  <Feather name="map-pin" size={iconSize.sm} color={colors.textSecondary} />
                  <Text color="textSecondary">{event.location}</Text>
                </View>
                <View style={styles.meta}>
                  <Feather name="clock" size={iconSize.sm} color={colors.textSecondary} />
                  <Text variant="mono" color="textSecondary">
                    {formatEventTime(event.date)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.stats}>
              <View style={styles.stat}>
                <Text variant="statSmall">{event.participantsCount}</Text>
                <Text variant="micro" color="textSecondary">
                  {event.participantsCount > 1 ? 'Participants' : 'Participant'}
                </Text>
              </View>
            </View>

            {event.description ? (
              <View style={styles.section}>
                <Text variant="label" color="textMuted">
                  Infos
                </Text>
                <Text>{event.description}</Text>
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <Button
              label={isAlreadyJoined ? 'Déjà inscrit' : 'Rejoindre'}
              variant={isAlreadyJoined ? 'secondary' : 'primary'}
              onPress={join}
              disabled={isAlreadyJoined}
              loading={isJoining}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
