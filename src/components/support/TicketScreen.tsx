import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ScreenHeader, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { hitSlop, iconSize } from '@/styles/sizing';
import { styles } from '@/styles/ticketScreen.styles';
import TicketMessageBubble from './TicketMessageBubble';
import { isTicketClosed, ticketStatusDisplay } from './ticketLabels';
import { useTicket } from './useTicket';

const MESSAGE_MAX_LENGTH = 5000;
/** En-tête tant que le titre de la demande n'est pas connu (chargement, erreur). */
const DEFAULT_TITLE = 'Aide et support';

/** Échange avec le support dans un ticket (/ticket?id=:id) : messages, réponse et clôture. */
export default function TicketScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    thread,
    loading,
    refreshing,
    error,
    refresh,
    draft,
    setDraft,
    sending,
    send,
    confirmResolved,
  } = useTicket(Number(id));

  if (!thread) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title={DEFAULT_TITLE} onBack={router.back} />
        <View style={styles.center}>
          {loading || refreshing ? (
            <ActivityIndicator color={colors.accent} />
          ) : (
            <>
              <Text color="textSecondary" style={styles.centerText}>
                {error}
              </Text>
              <Button label="Réessayer" variant="secondary" onPress={refresh} />
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const status = ticketStatusDisplay(thread.status);
  const closed = isTicketClosed(thread.status);
  const canSend = draft.trim().length > 0 && !sending;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title={thread.title ?? DEFAULT_TITLE} onBack={router.back} />

      <View style={styles.statusBar}>
        <Text variant="micro" color={status.color}>
          {status.label}
        </Text>
        {!closed && (
          <Pressable onPress={confirmResolved} hitSlop={hitSlop.md} accessibilityRole="button">
            <Text variant="micro" color="accent">
              Marquer comme résolu
            </Text>
          </Pressable>
        )}
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Liste inversée : calée sur le dernier message, même quand le clavier s'ouvre. */}
        <FlatList
          inverted
          data={[...thread.messages].reverse()}
          keyExtractor={(message) => String(message.id)}
          renderItem={({ item }) => <TicketMessageBubble message={item} />}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          // Sur le web, une liste inversée avec RefreshControl affiche les messages à l'envers.
          refreshControl={
            Platform.OS === 'web' ? undefined : (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                tintColor={colors.accent}
              />
            )
          }
        />

        {closed ? (
          <View style={styles.closed}>
            <Text color="textSecondary">Ce ticket est terminé.</Text>
          </View>
        ) : (
          <View style={styles.composer}>
            <TextInput
              style={styles.input}
              value={draft}
              onChangeText={setDraft}
              placeholder="Ta réponse…"
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={MESSAGE_MAX_LENGTH}
            />
            <Pressable
              style={[styles.send, !canSend && styles.sendDisabled]}
              onPress={send}
              disabled={!canSend}
              accessibilityRole="button"
              accessibilityLabel="Envoyer"
            >
              {sending ? (
                <ActivityIndicator color={colors.accent} />
              ) : (
                <Feather name="send" size={iconSize.xl} color={colors.accent} />
              )}
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
