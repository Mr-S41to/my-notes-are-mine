import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  tags: string[];
  colors: { card: string; text: string; sub: string; accent: string };
  onChange: (tags: string[]) => void;
};

export function TagEditor({ tags, colors, onChange }: Props) {
  const [draft, setDraft] = useState('');

  const addTags = () => {
    const next = [...tags];
    for (const tag of draft.split(',').map((value) => value.trim()).filter(Boolean)) {
      if (!next.some((existing) => existing.toLocaleLowerCase() === tag.toLocaleLowerCase())) {
        next.push(tag);
      }
    }
    if (next.length !== tags.length) onChange(next);
    setDraft('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholder="Adicionar tags"
          placeholderTextColor={colors.sub}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={addTags}
          returnKeyType="done"
        />
        <Pressable onPress={addTags} hitSlop={12} accessibilityRole="button" accessibilityLabel="Adicionar tags">
          <Ionicons name="add-circle-outline" size={24} color={colors.accent} />
        </Pressable>
      </View>
      <View style={styles.tags}>
        {tags.map((tag) => (
          <Pressable key={tag} style={[styles.tag, { backgroundColor: colors.card }]}
            onPress={() => onChange(tags.filter((value) => value !== tag))}
            accessibilityRole="button" accessibilityLabel={`Remover tag ${tag}`}>
            <Text style={{ color: colors.text }}>{tag}</Text>
            <Ionicons name="close" size={16} color={colors.sub} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16, gap: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: { flex: 1, padding: 12, borderRadius: 8, fontSize: 16 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 8, borderRadius: 8 },
});
