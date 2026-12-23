import { useRouter } from 'expo-router';
import { FlatList, KeyboardAvoidingView, Platform, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ScreenHeader, Text } from '@/components/ui';
import { styles } from '@/styles/userList.styles';
import UserRow from './UserRow';
import UserSearchField from './UserSearchField';
import { useUserSearch } from './useUserSearch';

/** Recherche de profils par pseudo ou nom. */
export default function UserSearchScreen() {
  const router = useRouter();
  const { query, setQuery, results, searching, error, retry } = useUserSearch();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Rechercher un profil" onBack={router.back} />

      <UserSearchField value={query} onChange={setQuery} searching={searching} autoFocus />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <FlatList
          data={results ?? []}
          keyExtractor={(user) => String(user.id)}
          renderItem={({ item }) => (
            <UserRow user={item} onPress={(id) => router.push(`/userProfile?id=${id}`)} />
          )}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.center}>
              {error ? (
                <>
                  <Text color="textSecondary" style={styles.centerText}>
                    {error}
                  </Text>
                  <Button label="Réessayer" variant="secondary" onPress={retry} />
                </>
              ) : (
                !searching && (
                  <Text color="textSecondary" style={styles.centerText}>
                    {results
                      ? 'Aucun profil trouvé.'
                      : 'Tape au moins 2 lettres du pseudo ou du nom.'}
                  </Text>
                )
              )}
            </View>
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
