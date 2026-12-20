import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Colors } from '../context/NotesContext';
import type { NoteBackground } from '../types/note';
import { noteBackgroundSource } from '../theme/noteBackgrounds';
import { BlueBackground } from './BlueBackground';

type Props = {
  value: NoteBackground;
  dark: boolean;
  colors: Colors;
  onChange: (value: NoteBackground) => void;
  onClose: () => void;
};

export function BackgroundPicker({ value, dark, colors, onChange, onClose }: Props) {
  return <View style={[styles.panel, { backgroundColor: colors.card }]}>
    <View style={styles.header}>
      <Text style={[styles.heading, { color: colors.text }]}>Fundo da nota</Text>
      <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Fechar fundos">
        <Ionicons name="close" size={24} color={colors.danger} />
      </Pressable>
    </View>
    <View style={styles.options}>
      {(['default', 'stationery', 'blueprint', 'ocean', 'space', 'neutral'] as const).map((option) => {
        const source = noteBackgroundSource(option, dark);
        const label = { default: 'Padrão', stationery: 'Papelaria', blueprint: 'Índigo', ocean: 'Oceano', space: 'Espacial', neutral: 'Neutro' }[option];
        return <Pressable key={option} onPress={() => onChange(option)} accessibilityRole="button"
          accessibilityState={{ selected: value === option }}
          style={[styles.option, { borderColor: value === option ? colors.accent : colors.sub }]}>
          {option === 'blueprint' || option === 'ocean' || option === 'space' || option === 'neutral'
            ? <BlueBackground variant={option} dark={dark} style={styles.preview} />
            : source ? <Image source={source} resizeMode="cover" style={styles.preview} />
              : <View style={[styles.preview, { backgroundColor: colors.bg }]} />}
          <Text style={{ color: colors.text }}>{label}</Text>
        </Pressable>;
      })}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  panel: { padding: 16, gap: 12 },
  heading: { fontSize: 18, fontWeight: '600' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  options: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 },
  option: { borderWidth: 2, padding: 4, gap: 4, alignItems: 'center' },
  preview: { width: 72, height: 48 },
});
