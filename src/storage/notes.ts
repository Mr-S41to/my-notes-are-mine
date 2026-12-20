import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Note } from '../types/note';
import { plainTextToHtml } from '../editor/noteText';

const STORAGE_KEY = 'notes_v4';
let pendingWrite: Promise<void> = Promise.resolve();

function readNote(value: unknown): Note {
  if (!value || typeof value !== 'object') throw new Error('Nota inválida.');
  const note = value as Record<string, unknown>;
  if (typeof note.id !== 'string' || typeof note.title !== 'string' ||
      typeof note.content !== 'string' || typeof note.updatedAt !== 'number' ||
      !Number.isFinite(note.updatedAt)) throw new Error('Nota inválida.');
  // Old notes used a millisecond timestamp as their ID.
  const idTime = /^\d{13}$/.test(note.id) ? Number(note.id) : note.updatedAt;
  const createdAt = typeof note.createdAt === 'number' && Number.isFinite(note.createdAt)
    ? note.createdAt : idTime;
  const tags = Array.isArray(note.tags)
    ? note.tags.filter((tag): tag is string => typeof tag === 'string') : [];
  const background = note.background === 'stationery' || note.background === 'blueprint' || note.background === 'ocean'
    || note.background === 'space' || note.background === 'neutral'
    ? note.background : 'default';
  return { id: note.id, title: note.title, content: note.content, createdAt, updatedAt: note.updatedAt, tags, background };
}

function parseNotes(raw: string): Note[] {
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error('Lista de notas inválida.');
  return parsed.map(readNote);
}

export async function loadNotes(): Promise<Note[]> {
  const current = await AsyncStorage.getItem(STORAGE_KEY);
  if (current !== null) return parseNotes(current);
  const rich = await AsyncStorage.getItem('notes_v3');
  if (rich !== null) {
    const notes = parseNotes(rich);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return notes;
  }
  const legacy = await AsyncStorage.getItem('notes_v2') ?? await AsyncStorage.getItem('notes_v1');
  if (legacy === null) return [];
  const notes = parseNotes(legacy).map((note) => ({ ...note, content: plainTextToHtml(note.content) }));
  // Preserve the original keys until the HTML copy has been saved.
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  return notes;
}

export function saveNotes(notes: Note[]): Promise<void> {
  const serialized = JSON.stringify(notes);
  const write = pendingWrite.catch(() => {}).then(() => AsyncStorage.setItem(STORAGE_KEY, serialized));
  pendingWrite = write;
  return write;
}
