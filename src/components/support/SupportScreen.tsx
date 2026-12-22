import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ScreenHeader, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/supportScreen.styles';
import TicketRow from './TicketRow';
import { useTickets } from './useTickets';

/** Écran d'aide : mes tickets de support et leur état, avec l'accès à un nouveau ticket. */
export default function SupportScreen() {
  const router = useRouter();
  const { tickets, loading, refreshing, error, refresh } = useTickets();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Aide et support" onBack={router.back} />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={tickets}
          keyExtractor={(ticket) => String(ticket.id)}
          renderItem={({ item }) => (
            <TicketRow ticket={item} onPress={(id) => router.push(`/ticket?id=${id}`)} />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text color="textSecondary" style={styles.centerText}>
                {error ?? 'Une question, un bug, une idée ? Écris-nous, on te répond ici.'}
              </Text>
              {error && <Button label="Réessayer" variant="secondary" onPress={refresh} />}
            </View>
          }
        />
      )}

      <View style={styles.footer}>
        <Button label="Écrire au support" onPress={() => router.push('/newTicket')} />
      </View>
    </SafeAreaView>
  );
}
