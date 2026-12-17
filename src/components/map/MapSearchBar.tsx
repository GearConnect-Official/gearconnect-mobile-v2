import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/map.styles';
import { QUICK_FILTERS, type QuickFilter } from './mapFilters';

interface Props {
  query: string;
  onQueryChange: (query: string) => void;
  filter: QuickFilter;
  onFilterChange: (filter: QuickFilter) => void;
  showFilters: boolean;
  onToggleFilters: () => void;
}

/** Barre de recherche et filtres rapides posés en haut de la carte. */
export default function MapSearchBar({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  showFilters,
  onToggleFilters,
}: Props) {
  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={styles.searchRow}>
        <View style={styles.search}>
          <Feather name="search" size={16} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={onQueryChange}
            placeholder="Circuit, ville, événement…"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Rechercher"
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => onQueryChange('')}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Effacer la recherche"
            >
              <Feather name="x" size={16} color={colors.textSecondary} />
            </Pressable>
          )}
        </View>
        <Pressable
          style={[styles.control, showFilters && styles.controlActive]}
          onPress={onToggleFilters}
          accessibilityRole="button"
          accessibilityLabel={showFilters ? 'Masquer les filtres' : 'Afficher les filtres'}
          accessibilityState={{ expanded: showFilters }}
        >
          <Feather name="sliders" size={18} color={colors.textPrimary} />
        </Pressable>
      </View>

      {showFilters && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          keyboardShouldPersistTaps="handled"
        >
          {QUICK_FILTERS.map(({ key, label }) => {
            const active = key === filter;
            return (
              <Pressable
                key={key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => onFilterChange(key)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}
