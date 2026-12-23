import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, TextInput, View } from 'react-native';
import { colors } from '@/styles/colors';
import { hitSlop, iconSize } from '@/styles/sizing';
import { styles } from '@/styles/userList.styles';

interface Props {
  value: string;
  onChange: (query: string) => void;
  /** Recherche en cours : indicateur dans le champ. */
  searching: boolean;
  autoFocus?: boolean;
}

/** Champ de recherche d'un membre par pseudo ou nom. */
export default function UserSearchField({ value, onChange, searching, autoFocus = false }: Props) {
  return (
    <View style={styles.search}>
      <Feather name="search" size={iconSize.md} color={colors.textSecondary} />
      <TextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChange}
        placeholder="Pseudo ou nom"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Rechercher un profil"
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
      />
      {searching && <ActivityIndicator size="small" color={colors.accent} />}
      {value.length > 0 && (
        <Pressable
          onPress={() => onChange('')}
          hitSlop={hitSlop.md}
          accessibilityRole="button"
          accessibilityLabel="Effacer la recherche"
        >
          <Feather name="x" size={iconSize.md} color={colors.textSecondary} />
        </Pressable>
      )}
    </View>
  );
}
