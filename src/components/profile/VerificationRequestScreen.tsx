import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Input, ScreenHeader, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/requestForm.styles';
import { iconSize } from '@/styles/sizing';
import { formatLongDate } from '@/utils/dateUtils';
import { useVerificationRequest } from './useVerificationRequest';

const MESSAGE_MAX_LENGTH = 1000;

/** Écran de certification du compte : formulaire de demande, ou état de la demande déjà envoyée. */
export default function VerificationRequestScreen() {
  const router = useRouter();
  const {
    step,
    request,
    wasRejected,
    loading,
    loadError,
    reload,
    message,
    setMessage,
    sending,
    sendError,
    send,
  } = useVerificationRequest();

  let content: ReactNode;
  if (loading) {
    content = (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  } else if (loadError) {
    content = (
      <View style={styles.center}>
        <Text color="textSecondary" style={styles.centerText}>
          {loadError}
        </Text>
        <Button label="Réessayer" variant="secondary" onPress={reload} />
      </View>
    );
  } else if (step === 'certified') {
    content = (
      <Status
        icon="check-circle"
        title="Compte certifié"
        text="Ton badge est visible sur ton profil et tu peux créer des événements."
      />
    );
  } else if (step === 'pending' && request) {
    content = (
      <Status
        icon="clock"
        title="Demande en cours"
        text={`Envoyée le ${formatLongDate(request.createdAt)}. Reviens sur cette page pour voir la réponse.`}
        quote={request.message}
      />
    );
  } else {
    content = (
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.intro}>
          <Text variant="title">Fais certifier ton compte</Text>
          <Text color="textSecondary">
            Un compte certifié affiche un badge sur son profil et peut créer des événements.
          </Text>
        </View>

        {wasRejected && (
          <View style={[styles.notice, styles.noticeWarning]}>
            <Text>
              Ta dernière demande n'a pas été acceptée. Tu peux en envoyer une nouvelle, avec plus
              de détails.
            </Text>
          </View>
        )}

        <Input
          label="Présente-toi"
          value={message}
          onChangeText={setMessage}
          placeholder="Ton rôle (pilote, club, organisateur…), tes liens et les événements que tu prépares."
          multiline
          maxLength={MESSAGE_MAX_LENGTH}
          style={styles.multiline}
        />

        {sendError && <Text color="danger">{sendError}</Text>}

        <Button
          label="Envoyer ma demande"
          onPress={send}
          loading={sending}
          disabled={message.trim().length === 0}
        />
      </ScrollView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Certification" onBack={router.back} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {content}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

interface StatusProps {
  icon: ComponentProps<typeof Feather>['name'];
  title: string;
  text: string;
  /** Message envoyé avec la demande, rappelé sous le texte. */
  quote?: string | null;
}

/** État affiché à la place du formulaire (certifié ou en attente). */
function Status({ icon, title, text, quote }: StatusProps) {
  return (
    <View style={styles.center}>
      <Feather name={icon} size={iconSize.display} color={colors.accent} />
      <Text variant="title" style={styles.centerText}>
        {title}
      </Text>
      <Text color="textSecondary" style={styles.centerText}>
        {text}
      </Text>
      {quote ? (
        <View style={styles.notice}>
          <Text color="textSecondary">{quote}</Text>
        </View>
      ) : null}
    </View>
  );
}
