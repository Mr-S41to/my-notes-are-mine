import { useMemo, useState } from 'react';
import { FlatList, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useNotes } from '../context/NotesContext';
import { NotesToolbar } from '../components/NotesToolbar';
import { ExportOptions } from '../components/ExportOptions';
import { SaveWarning } from '../components/SaveWarning';
import { useNoteExport } from '../hooks/useNoteExport';
import { noteToText } from '../editor/noteText';
import type { Note, NoteSort } from '../types/note';
import { mergeNotes } from '../import/csvImport';
import { pickCsvNotes } from '../import/pickCsv';

export function NotesListScreen() {
  const { notes, colors, dark, toggleTheme, createNote, deleteNotes, importNotes } = useNotes();
  const router = useRouter();
  const exporter = useNoteExport();
  const [sort, setSort] = useState<NoteSort>('updatedAt');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [menu, setMenu] = useState<'export' | 'delete' | null>(null);
  const [pendingImport, setPendingImport] = useState<Note[] | null>(null);
  const [importMessage, setImportMessage] = useState('');
  const [importError, setImportError] = useState(false);
  const [pickingCsv, setPickingCsv] = useState(false);
  const importPreview = pendingImport ? mergeNotes(notes, pendingImport) : null;
  const isSelecting = selected.length > 0;

  const visibleNotes = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return notes.filter((note) => !search ||
      [note.title, noteToText(note.content), ...note.tags].join(' ').toLocaleLowerCase().includes(search))
      .sort((a, b) => b[sort] - a[sort] || b.updatedAt - a.updatedAt || b.id.localeCompare(a.id));
  }, [notes, query, sort]);

  const closeSelection = () => { setSelected([]); setMenu(null); exporter.clearError(); };
  const toggleSelection = (id: string) => {
    setMenu(null);
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };
  const addNote = () => router.push({ pathname: '/note/[id]', params: { id: createNote() } });
  const chooseCsv = async () => {
    if (pickingCsv) return;
    setPickingCsv(true);
    setPendingImport(null);
    setImportMessage('');
    setImportError(false);
    try {
      const incoming = await pickCsvNotes();
      if (incoming) setPendingImport(incoming);
    } catch (cause) {
      setImportError(true);
      setImportMessage(cause instanceof Error ? cause.message : 'Não foi possível ler o CSV.');
    } finally { setPickingCsv(false); }
  };
  const confirmImport = () => {
    if (!pendingImport || !importPreview) return;
    importNotes(pendingImport);
    setImportMessage(`Importação concluída. ${importPreview.added} adicionada(s), ${importPreview.updated} atualizada(s), ${importPreview.skipped} ignorada(s).`);
    setPendingImport(null);
    setImportError(false);
  };

  return <SafeAreaView style={[styles.screen, { backgroundColor: colors.bg }]}
    onStartShouldSetResponder={() => isSelecting} onResponderRelease={closeSelection}>
    <View style={styles.header}>
      <Text style={[styles.heading, { color: colors.text }]} numberOfLines={1}>My Notes</Text>
      <View style={styles.actions}>
        <Pressable onPress={chooseCsv} disabled={pickingCsv} hitSlop={8}
          accessibilityRole="button" accessibilityLabel="Importar notas em CSV">
          <Ionicons name="folder-open-outline" size={24} color={colors.accent} />
        </Pressable>
        <Pressable onPress={() => exporter.backup(notes)} disabled={exporter.busy} hitSlop={12}
          accessibilityRole="button" accessibilityLabel="Backup de todas as notas em CSV">
          <Ionicons name="download-outline" size={24} color={colors.accent} />
        </Pressable>
        <Pressable onPress={toggleTheme} hitSlop={12} accessibilityRole="button"
          accessibilityLabel={dark ? 'Alterar para tema claro' : 'Alterar para tema escuro'}>
          <Ionicons name={dark ? 'sunny-outline' : 'moon-outline'} size={24} color={colors.accent} />
        </Pressable>
      </View>
    </View>
    <SaveWarning />
    {!!importMessage && <Text accessibilityLiveRegion="polite"
      style={[styles.message, { color: importError ? colors.danger : colors.text }]}>{importMessage}</Text>}
    {pendingImport && importPreview && <View style={[styles.confirm, { backgroundColor: colors.card }]}>
      <Text style={{ color: colors.text }}>Importar CSV?</Text>
      <Text style={{ color: colors.sub }}>{importPreview.added} nova(s), {importPreview.updated} atualização(ões), {importPreview.skipped} ignorada(s).</Text>
      <View style={styles.selection}>
        <Pressable onPress={() => setPendingImport(null)}><Text style={{ color: colors.accent }}>Cancelar</Text></Pressable>
        <Pressable onPress={confirmImport}><Text style={{ color: colors.accent }}>Importar</Text></Pressable>
      </View>
    </View>}
    {exporter.error && !isSelecting && <Text style={[styles.message, { color: colors.danger }]}>{exporter.error}</Text>}
    {!isSelecting ? <>
      <TextInput style={[styles.search, { backgroundColor: colors.card, color: colors.text }]}
        placeholder="Buscar notas" placeholderTextColor={colors.sub} value={query} onChangeText={setQuery} />
      <NotesToolbar sort={sort} colors={colors} onSort={setSort} />
    </> : <View style={[styles.selection, { backgroundColor: colors.card }]}>
      <Text style={{ color: colors.text }}>{selected.length} selecionada(s)</Text>
      <Pressable onPress={closeSelection} hitSlop={12}><Text style={{ color: colors.accent }}>Cancelar</Text></Pressable>
      <Pressable onPress={() => { exporter.clearError(); setMenu('export'); }} hitSlop={12}
        accessibilityLabel="Exportar selecionadas"><Ionicons name="share-outline" size={24} color={colors.accent} /></Pressable>
      <Pressable onPress={() => setMenu('delete')} hitSlop={12} accessibilityLabel="Apagar selecionadas">
        <Ionicons name="trash-outline" size={24} color={colors.danger} />
      </Pressable>
    </View>}
    {menu === 'export' && isSelecting && <ExportOptions colors={colors} busy={exporter.busy} error={exporter.error}
      onChoose={async (format) => {
        const success = await exporter.exportSelected(notes.filter((note) => selected.includes(note.id)), format);
        if (success) setMenu(null);
      }} onClose={() => setMenu(null)} />}
    {menu === 'delete' && isSelecting && <View style={[styles.confirm, { backgroundColor: colors.card }]}>
      <Text style={{ color: colors.text }}>Apagar as notas selecionadas?</Text>
      <View style={styles.selection}>
        <Pressable onPress={() => setMenu(null)}><Text style={{ color: colors.accent }}>Voltar</Text></Pressable>
        <Pressable onPress={() => { deleteNotes(selected); closeSelection(); }}>
          <Text style={{ color: colors.danger }}>Apagar</Text>
        </Pressable>
      </View>
    </View>}
    <FlatList data={visibleNotes} keyExtractor={(note) => note.id}
      ListEmptyComponent={<Text style={[styles.message, { color: colors.sub }]}>
        {query ? 'Nenhuma nota encontrada.' : 'Nenhuma nota ainda.'}
      </Text>}
      renderItem={({ item }) => <Pressable
        style={[styles.card, { backgroundColor: colors.card }, selected.includes(item.id) && { borderColor: colors.accent, borderWidth: 2 }]}
        onPress={() => isSelecting ? toggleSelection(item.id) : router.push({ pathname: '/note/[id]', params: { id: item.id } })}
        onLongPress={() => toggleSelection(item.id)} accessibilityState={{ selected: selected.includes(item.id) }}>
        <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>{item.title || 'Sem título'}</Text>
        <Text style={{ color: colors.sub }} numberOfLines={2}>{noteToText(item.content)}</Text>
        <Text style={[styles.meta, { color: colors.sub }]}>
          {sort === 'createdAt' ? 'Criada' : 'Modificada'} em {new Date(item[sort]).toLocaleString('pt-BR')}
        </Text>
        {!!item.tags.length && <Text style={[styles.meta, { color: colors.accent }]} numberOfLines={2}>{item.tags.join(' · ')}</Text>}
      </Pressable>} />
    {!isSelecting && <Pressable style={[styles.fab, { backgroundColor: colors.accent }]} onPress={addNote}
      accessibilityRole="button" accessibilityLabel="Criar nota"><Ionicons name="pencil" size={25} color="#fff" /></Pressable>}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 8 },
  heading: { fontSize: 28, fontWeight: '700', flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  search: { marginHorizontal: 16, padding: 12, borderRadius: 8, fontSize: 16 },
  selection: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  confirm: { padding: 16 },
  message: { padding: 16 },
  card: { marginHorizontal: 16, marginVertical: 6, padding: 14, borderRadius: 12 },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  meta: { fontSize: 14, marginTop: 4 },
  fab: { position: 'absolute', right: 20, bottom: 30, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
});
