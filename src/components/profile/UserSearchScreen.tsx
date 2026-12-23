import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ScreenHeader, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { hitSlop, iconSize } from '@/styles/sizing';
import { styles } from '@/styles/userList.styles';
import UserRow from './UserRow';
import { useUserSearch } from './useUserSearch';

/** Recherche de profils par pseudo ou nom. */
export default function UserSearchScreen() {
  const router = useRouter();
  const { query, setQuery, results, searching, error, retry } = useUserSearch();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Rechercher un profil" onBack={router.back} />

      <View style={styles.search}>
        <Feather name="search" size={iconSize.md} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Pseudo ou nom"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Rechercher un profil"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus
        />
        {searching && <ActivityIndicator size="small" color={colors.accent} />}
        {query.length > 0 && (
          <Pressable
            onPress={() => setQuery('')}
            hitSlop={hitSlop.md}
            accessibilityRole="button"
            accessibilityLabel="Effacer la recherche"
          >
            <Feather name="x" size={iconSize.md} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>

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
