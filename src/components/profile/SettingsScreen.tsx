import { useAuth } from '@clerk/expo';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import type { ComponentProps } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUnreadSupport } from '@/components/support';
import { ScreenHeader, Text, UnreadDot } from '@/components/ui';
import { PRIVACY_URL, TERMS_URL } from '@/config/constants';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/settingsScreen.styles';
import { iconSize } from '@/styles/sizing';
import ReverificationModal from './ReverificationModal';
import { useDeleteAccount } from './useDeleteAccount';

/** Ouvre une page du site vitrine dans le navigateur intégré. */
async function openWebPage(url: string) {
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    Alert.alert('Erreur', "Impossible d'ouvrir la page.");
  }
}

/** Écran des paramètres du compte : certification, support, CGU, confidentialité, déconnexion et suppression du compte. */
export default function SettingsScreen() {
  const { signOut } = useAuth();
  const router = useRouter();
  const unreadSupport = useUnreadSupport();
  const {
    deleting,
    confirmDeletion,
    needsVerification,
    verifying,
    verificationError,
    verifyPassword,
    cancelVerification,
  } = useDeleteAccount();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Paramètres" onBack={router.back} />

      <Text variant="label" color="textMuted" style={styles.section}>
        Informations
      </Text>
      <View>
        <Row
          icon="life-buoy"
          label="Aide et support"
          onPress={() => router.push('/support')}
          unread={unreadSupport}
        />
        <Row icon="file-text" label="CGU" onPress={() => openWebPage(TERMS_URL)} external />
        <Row
          icon="shield"
          label="Politique de confidentialité"
          onPress={() => openWebPage(PRIVACY_URL)}
          external
        />
      </View>

      <Text variant="label" color="textMuted" style={styles.section}>
        Compte
      </Text>
      <View>
        <Row
          icon="award"
          label="Certification du compte"
          onPress={() => router.push('/verificationRequest')}
        />
        <Row icon="log-out" label="Déconnexion" onPress={() => signOut()} />
        <Row
          icon="trash-2"
          label="Supprimer mon compte"
          onPress={confirmDeletion}
          disabled={deleting}
          danger
        />
      </View>

      <ReverificationModal
        visible={needsVerification}
        verifying={verifying}
        error={verificationError}
        onSubmit={verifyPassword}
        onCancel={cancelVerification}
      />
    </SafeAreaView>
  );
}

interface RowProps {
  icon: ComponentProps<typeof Feather>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Action destructive : texte et icône en rouge. */
  danger?: boolean;
  /** Ouvre une page web : flèche sortante au lieu du chevron. */
  external?: boolean;
  /** Une réponse attend d'être lue : pastille avant le chevron. */
  unread?: boolean;
}

/** Ligne de réglage : icône, libellé et indicateur à droite. */
function Row({
  icon,
  label,
  onPress,
  disabled,
  danger = false,
  external = false,
  unread = false,
}: RowProps) {
  const tint = danger ? colors.danger : colors.textPrimary;
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={unread ? `${label}, nouvelle réponse` : undefined}
    >
      <Feather name={icon} size={iconSize.lg} color={tint} />
      <Text color={danger ? 'danger' : 'textPrimary'} style={styles.rowLabel}>
        {label}
      </Text>
      {unread && <UnreadDot />}
      <Feather
        name={external ? 'arrow-up-right' : 'chevron-right'}
        size={iconSize.lg}
        color={colors.textMuted}
      />
    </Pressable>
  );
}
