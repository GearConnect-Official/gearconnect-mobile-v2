import { FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette } from '@/styles/colors';
import { styles } from '@/styles/eventDetail.styles';
import { useEventDetail } from './useEventDetail';

/** Détail d'un événement de course avec bouton pour rejoindre. */
export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { event, isLoading, error, join, isJoining, isAlreadyJoined } = useEventDetail(id);

  function renderBody() {
    if (isLoading) return <ActivityIndicator />;
    if (error || !event) {
      return <Text style={styles.message}>{error ?? 'Événement indisponible.'}</Text>;
    }
    return (
      <>
        <Text style={styles.title}>{event.name}</Text>
        <Text style={styles.circuit}>{event.location}</Text>
        <Text style={styles.date}>{event.date}</Text>
        <Text style={styles.participants}>{event.participantsCount} participant(s)</Text>
        <TouchableOpacity
          style={[styles.joinBtn, (isJoining || isAlreadyJoined) && styles.joinBtnDisabled]}
          onPress={join}
          disabled={isJoining || isAlreadyJoined}
        >
          <Text style={styles.joinBtnText}>
            {isAlreadyJoined ? 'Déjà inscrit' : isJoining ? 'Inscription...' : 'Rejoindre'}
          </Text>
        </TouchableOpacity>
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <FontAwesome name="chevron-left" size={18} color={palette.black} />
        </Pressable>
        <Text style={styles.headerTitle}>Événement</Text>
      </View>
      <View style={styles.container}>{renderBody()}</View>
    </SafeAreaView>
  );
}
