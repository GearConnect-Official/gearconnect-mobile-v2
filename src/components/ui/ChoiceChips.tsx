import { Pressable, View } from 'react-native';
import { styles } from '@/styles/choiceChips.styles';
import Text from './Text';

interface Props<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
}

/** Choix unique parmi quelques options, présentées en pastilles. */
export default function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
}: Props<T>) {
  return (
    <View style={styles.container} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text variant="label" color="textSecondary">
        {label}
      </Text>
      <View style={styles.options}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
            >
              <Text color={selected ? 'textPrimary' : 'textSecondary'}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
