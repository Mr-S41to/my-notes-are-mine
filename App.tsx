import { useEffect, useState } from 'react';
import {
  FlatList, Pressable, SafeAreaView, StyleSheet,
  Text, TextInput, View, useColorScheme,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

type Note = { id: string; title: string; content: string; updatedAt: number };
const KEY = 'notes_v1';

export default function App() {
  const dark = useColorScheme() === 'dark';
  const c = dark
    ? { bg: '#121212', card: '#1e1e1e', text: '#f2f2f2', sub: '#9a9a9a', accent: '#6ea8fe' }
    : { bg: '#ffffff', card: '#f3f4f6', text: '#111111', sub: '#6b7280', accent: '#2563eb' };

  const [notes, setNotes] = useState<Note[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setNotes(JSON.parse(raw)))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(notes));
  }, [notes, loaded]);

  const createNote = () => {
    const n: Note = { id: String(Date.now()), title: '', content: '', updatedAt: Date.now() };
    setNotes([n, ...notes]);
    setEditingId(n.id);
  };

  const updateNote = (id: string, patch: Partial<Note>) =>
    setNotes(notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n)));

  const deleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
    setEditingId(null);
  };

  const editing = notes.find((n) => n.id === editingId);

  if (editing) {
    return (
      <SafeAreaView style={[s.screen, { backgroundColor: c.bg }]}>
        <View style={s.bar}>
          <Pressable onPress={() => setEditingId(null)} hitSlop={12}>
            <Ionicons name="arrow-back" size={26} color={c.accent} />
          </Pressable>
          <Pressable onPress={() => deleteNote(editing.id)} hitSlop={12}>
            <Ionicons name="trash-outline" size={24} color="#ef4444" />
          </Pressable>
        </View>
        <TextInput
          style={[s.title, { color: c.text }]}
          placeholder="Título"
          placeholderTextColor={c.sub}
          value={editing.title}
          onChangeText={(t) => updateNote(editing.id, { title: t })}
        />
        <TextInput
          style={[s.body, { color: c.text }]}
          placeholder="Escreva aqui..."
          placeholderTextColor={c.sub}
          multiline
          value={editing.content}
          onChangeText={(t) => updateNote(editing.id, { content: t })}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[s.screen, { backgroundColor: c.bg }]}>
      <Text style={[s.header, { color: c.text }]}>Minhas notas</Text>
      <FlatList
        data={[...notes].sort((a, b) => b.updatedAt - a.updatedAt)}
        keyExtractor={(n) => n.id}
        ListEmptyComponent={<Text style={{ color: c.sub, padding: 16 }}>Nenhuma nota ainda.</Text>}
        renderItem={({ item }) => (
          <Pressable style={[s.card, { backgroundColor: c.card }]} onPress={() => setEditingId(item.id)}>
            <Text style={[s.cardTitle, { color: c.text }]} numberOfLines={1}>
              {item.title || 'Sem título'}
            </Text>
            <Text style={{ color: c.sub }} numberOfLines={2}>{item.content}</Text>
          </Pressable>
        )}
      />
      <Pressable style={[s.fab, { backgroundColor: c.accent }]} onPress={createNote}>
        <Text style={s.fabText}>+</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, paddingTop: 40 },
  header: { fontSize: 28, fontWeight: '700', paddingHorizontal: 16, marginBottom: 8 },
  bar: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  title: { fontSize: 28, fontWeight: '700', paddingHorizontal: 16 },
  body: { flex: 1, fontSize: 16, padding: 16, textAlignVertical: 'top' },
  card: { marginHorizontal: 16, marginVertical: 6, padding: 14, borderRadius: 12 },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  fab: {
    position: 'absolute', right: 20, bottom: 30, width: 56, height: 56,
    borderRadius: 28, alignItems: 'center', justifyContent: 'center',
  },
  fabText: { color: '#fff', fontSize: 30, marginTop: -2 },
});