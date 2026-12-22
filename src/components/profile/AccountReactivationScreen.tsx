import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Brand, Button, CarbonBackground, Text } from '@/components/ui';
import { styles } from '@/styles/accountReactivationScreen.styles';
import { formatDeletionDate, useAccountReactivation } from './useAccountReactivation';

/** Écran affiché à la connexion d'un compte en cours de suppression : réactiver ou se déconnecter. */
export default function AccountReactivationScreen() {
  const { deletionDate, reactivating, reactivate, signOut } = useAccountReactivation();

  return (
    <SafeAreaView style={styles.safe}>
      <CarbonBackground />
      <View style={styles.content}>
        <Brand size="large" style={styles.brand} />
        <Text variant="title">Ton compte est en cours de suppression</Text>
        <Text color="textSecondary">
          {deletionDate
            ? `Il sera supprimé définitivement le ${formatDeletionDate(deletionDate)}.`
            : 'Il sera bientôt supprimé définitivement.'}{' '}
          Réactive-le pour retrouver ton profil et tes publications.
        </Text>
        <Button label="Réactiver mon compte" onPress={reactivate} loading={reactivating} />
        <Button
          label="Se déconnecter"
          variant="ghost"
          onPress={() => signOut()}
          disabled={reactivating}
        />
      </View>
    </SafeAreaView>
  );
}
