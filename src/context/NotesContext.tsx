import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadNotes, saveNotes } from '../storage/notes';
import type { Note } from '../types/note';
import { mergeNotes } from '../backup/mergeNotes';

const THEME_KEY = 'theme_preference';
type ThemePreference = 'light' | 'dark';
export type Colors = { bg: string; card: string; text: string; sub: string; accent: string; danger: string };

type NotesContextValue = {
  notes: Note[];
  colors: Colors;
  dark: boolean;
  toggleTheme: () => void;
  createNote: () => string;
  updateNote: (id: string, patch: Partial<Note>) => void;
  deleteNotes: (ids: string[]) => void;
  importNotes: (incoming: Note[]) => void;
  saveError: boolean;
  retrySave: () => void;
};

const NotesContext = createContext<NotesContextValue | null>(null);

export function useNotes() {
  const context = useContext(NotesContext);
  if (!context) throw new Error('NotesProvider ausente.');
  return context;
}

export function NotesProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState<ThemePreference | null>(null);
  const dark = theme ? theme === 'dark' : systemScheme === 'dark';
  const colors: Colors = dark
    ? { bg: '#121212', card: '#1e1e1e', text: '#f2f2f2', sub: '#9a9a9a', accent: '#6ea8fe', danger: '#ef4444' }
    : { bg: '#ffffff', card: '#f3f4f6', text: '#111111', sub: '#6b7280', accent: '#2563eb', danger: '#ef4444' };
  const [notes, setNotes] = useState<Note[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((value) => {
      if (value === 'light' || value === 'dark') setTheme(value);
    }).catch((error) => console.warn('Falha ao carregar tema', error));
  }, []);

  useEffect(() => {
    let active = true;
    loadNotes().then((items) => {
      if (active) { setNotes(items); setLoaded(true); }
    }).catch((error) => {
      console.warn('Falha ao carregar notas', error);
      if (active) setLoadError(true);
    });
    return () => { active = false; };
  }, [attempt]);

  const persist = (items: Note[]) => {
    saveNotes(items).then(() => setSaveError(false)).catch((error) => {
      console.warn('Falha ao salvar notas', error);
      setSaveError(true);
    });
  };

  useEffect(() => {
    if (loaded) persist(notes);
  }, [notes, loaded]);

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark';
    setTheme(next);
    AsyncStorage.setItem(THEME_KEY, next).catch((error) => console.warn('Falha ao salvar tema', error));
  };

  const createNote = () => {
    const now = Date.now();
    const note: Note = { id: String(now), title: '', content: '', createdAt: now, updatedAt: now, tags: [], background: 'default' };
    setNotes((current) => [note, ...current]);
    return note.id;
  };

  const updateNote = (id: string, patch: Partial<Note>) => {
    setNotes((current) => current.map((note) => note.id === id
      ? { ...note, ...patch, updatedAt: Date.now() } : note));
  };

  const deleteNotes = (ids: string[]) => setNotes((current) => current.filter((note) => !ids.includes(note.id)));
  const importNotes = (incoming: Note[]) => setNotes((current) => mergeNotes(current, incoming).notes);

  if (!loaded) {
    return <SafeAreaView style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={{ color: colors.text }}>{loadError ? 'Não foi possível carregar as notas.' : 'Carregando notas...'}</Text>
      {loadError && <Pressable onPress={() => { setLoadError(false); setAttempt((value) => value + 1); }}>
        <Text style={{ color: colors.accent }}>Tentar novamente</Text>
      </Pressable>}
    </SafeAreaView>;
  }

  return <NotesContext.Provider value={{
    notes, colors, dark, toggleTheme, createNote, updateNote, deleteNotes, importNotes, saveError,
    retrySave: () => persist(notes),
  }}>{children}</NotesContext.Provider>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12 },
});
