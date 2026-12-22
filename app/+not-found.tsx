import { Stack, useRouter } from 'expo-router';
import { View } from 'react-native';
import { Brand, Button, CarbonBackground, Text } from '@/components/ui';
import { styles } from '@/styles/notFound.styles';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ title: 'Introuvable' }} />
      <View style={styles.container}>
        <CarbonBackground />
        <View style={styles.content}>
          <Brand size="large" />
          <Text variant="title">Hors piste</Text>
          <Text color="textSecondary">Cette page n&apos;existe pas ou a été déplacée.</Text>
          <Button label="Retour à l'accueil" onPress={() => router.replace('/')} />
        </View>
      </View>
    </>
  );
}
