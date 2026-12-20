import type { Note } from '../types/note';
import { saveExport } from './saveExport';

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function makeCsvBackup(notes: Note[]): string {
  const rows = [
    ['id', 'titulo', 'conteudo', 'criadaEm', 'modificadaEm', 'tags', 'fundo'],
    ...notes.map((note) => [
      note.id, note.title, note.content,
      new Date(note.createdAt).toISOString(), new Date(note.updatedAt).toISOString(),
      JSON.stringify(note.tags), note.background,
    ]),
  ];
  return '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}

export async function exportCsvBackup(notes: Note[]): Promise<void> {
  const data = new TextEncoder().encode(makeCsvBackup(notes));
  await saveExport('Backup de notas.csv', data, 'text/csv');
}
