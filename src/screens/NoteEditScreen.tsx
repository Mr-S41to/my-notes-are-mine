import { useState } from 'react';
import { ImageBackground, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useNotes } from '../context/NotesContext';
import { ExportOptions } from '../components/ExportOptions';
import { RichEditor } from '../components/RichEditor';
import { SaveWarning } from '../components/SaveWarning';
import { TagEditor } from '../components/TagEditor';
import { useNoteExport } from '../hooks/useNoteExport';
import { BackgroundPicker } from '../components/BackgroundPicker';
import { noteBackgroundSource } from '../theme/noteBackgrounds';
import { BlueBackground } from '../components/BlueBackground';

export function NoteEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { notes, colors, dark, updateNote, deleteNotes } = useNotes();
  const router = useRouter();
  const exporter = useNoteExport();
  const [menu, setMenu] = useState<'export' | 'delete' | 'background' | null>(null);
  const note = notes.find((item) => item.id === id);
  const back = () => router.canGoBack() ? router.back() : router.replace('/');

  if (!note) return <SafeAreaView style={[styles.screen, { backgroundColor: colors.bg }]}>
    <Text style={{ color: colors.text }}>Nota não encontrada.</Text>
    <Pressable onPress={back}><Text style={{ color: colors.accent }}>Voltar</Text></Pressable>
  </SafeAreaView>;

  const background = noteBackgroundSource(note.background, dark);
  return <SafeAreaView style={[styles.screen, { backgroundColor: colors.bg }]}>
    {background && <ImageBackground source={background} resizeMode="cover" pointerEvents="none"
      style={StyleSheet.absoluteFill} />}
    {(note.background === 'blueprint' || note.background === 'ocean' || note.background === 'space' || note.background === 'neutral') &&
      <BlueBackground variant={note.background} dark={dark} style={StyleSheet.absoluteFill} />}
    {note.background === 'stationery' && <View pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: dark ? 'rgba(0,0,0,0.12)' : 'rgba(0,0,0,0.07)' }]} />}
    <View style={styles.content}>
    <View style={styles.bar}>
      <Pressable onPress={back} hitSlop={12} accessibilityRole="button" accessibilityLabel="Voltar">
        <Ionicons name="arrow-back" size={26} color={colors.accent} />
      </Pressable>
      <View style={styles.actions}>
        <Pressable onPress={() => setMenu('background')} hitSlop={12}
          accessibilityRole="button" accessibilityLabel="Escolher fundo da nota">
          <Ionicons name="image-outline" size={24} color={colors.accent} />
        </Pressable>
        <Pressable onPress={() => { exporter.clearError(); setMenu('export'); }} hitSlop={12}
          accessibilityRole="button" accessibilityLabel="Exportar nota">
          <Ionicons name="share-outline" size={24} color={colors.accent} />
        </Pressable>
        <Pressable onPress={() => setMenu('delete')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Apagar nota">
          <Ionicons name="trash-outline" size={24} color={colors.danger} />
        </Pressable>
      </View>
    </View>
    {menu === 'export' && <ExportOptions colors={colors} busy={exporter.busy} error={exporter.error}
      onChoose={async (format) => { if (await exporter.exportSelected([note], format)) setMenu(null); }}
      onClose={() => setMenu(null)} />}
    {menu === 'background' && <BackgroundPicker value={note.background} dark={dark} colors={colors}
      onChange={(background) => { updateNote(id, { background }); setMenu(null); }} onClose={() => setMenu(null)} />}
    {menu === 'delete' && <View style={[styles.confirm, { backgroundColor: colors.card }]}>
      <Text style={{ color: colors.text }}>Apagar esta nota?</Text>
      <View style={styles.actions}>
        <Pressable onPress={() => setMenu(null)}><Text style={{ color: colors.accent }}>Cancelar</Text></Pressable>
        <Pressable onPress={() => { deleteNotes([id]); back(); }}><Text style={{ color: colors.danger }}>Apagar</Text></Pressable>
      </View>
    </View>}
    <SaveWarning />
    <TextInput style={[styles.title, { color: colors.text }]} placeholder="Título"
      placeholderTextColor={colors.sub} value={note.title} onChangeText={(title) => updateNote(id, { title })} />
    <RichEditor key={`${id}-${note.background}`} initialHtml={note.content} dark={dark} colors={colors}
      transparent={note.background !== 'default'}
      onChange={(content) => updateNote(id, { content })} />
    <TagEditor key={id} tags={note.tags} colors={colors} onChange={(tags) => updateNote(id, { tags })} />
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 40 },
  content: { flex: 1, position: 'relative', zIndex: 1 },
  bar: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  confirm: { padding: 16, gap: 12 },
  title: { fontSize: 28, fontWeight: '700', paddingHorizontal: 16, paddingVertical: 8 },
});
