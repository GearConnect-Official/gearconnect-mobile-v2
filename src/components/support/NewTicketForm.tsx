import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ChoiceChips, Input, ScreenHeader, Text } from '@/components/ui';
import { styles } from '@/styles/requestForm.styles';
import { TICKET_SUBJECTS } from './ticketLabels';
import { useNewTicket } from './useNewTicket';

const TITLE_MAX_LENGTH = 100;
const MESSAGE_MAX_LENGTH = 5000;

/** Formulaire pour écrire au support : sujet, titre et message. */
export default function NewTicketForm() {
  const router = useRouter();
  const form = useNewTicket();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Écrire au support" onBack={router.back} backIcon="close" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ChoiceChips
            label="Sujet"
            options={TICKET_SUBJECTS}
            value={form.subject}
            onChange={form.setSubject}
          />
          <Input
            label="Titre"
            value={form.title}
            onChangeText={form.setTitle}
            placeholder="Résume ta demande en quelques mots"
            maxLength={TITLE_MAX_LENGTH}
          />
          <Input
            label="Message"
            value={form.message}
            onChangeText={form.setMessage}
            placeholder="Explique ce qui se passe, et ce que tu faisais juste avant."
            multiline
            maxLength={MESSAGE_MAX_LENGTH}
            style={styles.multiline}
          />

          {form.error && <Text color="danger">{form.error}</Text>}

          <Button
            label="Envoyer"
            onPress={form.submit}
            loading={form.sending}
            disabled={!form.canSubmit}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
