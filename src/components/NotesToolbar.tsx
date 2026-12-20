import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NoteSort } from '../types/note';

type Props = {
  sort: NoteSort;
  colors: { text: string; sub: string; accent: string };
  onSort: (sort: NoteSort) => void;
};

export function NotesToolbar({ sort, colors, onSort }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={{ color: colors.sub }}>Ordenar por</Text>
        {([
          ['updatedAt', 'Modificação'],
          ['createdAt', 'Criação'],
        ] as const).map(([value, label]) => (
          <Pressable key={value} onPress={() => onSort(value)}
            accessibilityRole="button" accessibilityState={{ selected: sort === value }}>
            <Text style={{ color: sort === value ? colors.accent : colors.text }}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 },
});
