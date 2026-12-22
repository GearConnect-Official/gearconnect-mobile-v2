import { useLocalSearchParams, useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ChoiceChips, Input, ScreenHeader, Text } from '@/components/ui';
import { styles } from '@/styles/requestForm.styles';
import type { ReportTarget } from '@/types/report.types';
import { parseReportTarget, REPORT_REASONS, reportTitle } from './reportTarget';
import { useReport } from './useReport';

const DESCRIPTION_MAX_LENGTH = 1000;

/** Écran de signalement (/report?userId=:id, avec postId ou commentId pour un contenu). */
export default function ReportScreen() {
  const router = useRouter();
  const target = parseReportTarget(
    useLocalSearchParams<{ userId?: string; postId?: string; commentId?: string }>(),
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader
        title={target ? reportTitle(target) : 'Signaler'}
        onBack={router.back}
        backIcon="close"
      />
      {target ? (
        <ReportForm target={target} />
      ) : (
        <View style={styles.center}>
          <Text color="textSecondary">Ce contenu n'est plus disponible.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

/** Formulaire : motif obligatoire, précisions facultatives. */
function ReportForm({ target }: { target: ReportTarget }) {
  const form = useReport(target);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ChoiceChips
          label="Motif"
          options={REPORT_REASONS}
          value={form.reason}
          onChange={form.setReason}
        />
        <Input
          label="Précisions (facultatif)"
          value={form.description}
          onChangeText={form.setDescription}
          placeholder="Ce que la modération doit savoir."
          multiline
          maxLength={DESCRIPTION_MAX_LENGTH}
          style={styles.multiline}
        />

        {form.error && <Text color="danger">{form.error}</Text>}

        <Button
          label="Envoyer le signalement"
          onPress={form.submit}
          loading={form.sending}
          disabled={form.reason === null}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
