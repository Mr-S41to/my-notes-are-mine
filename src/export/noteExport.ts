import JSZip from 'jszip';
import type { Note } from '../types/note';
import { saveExport } from './saveExport';
import { noteToText } from '../editor/noteText';
import { makePdf } from './pdfNote';

export type ExportFormat = 'pdf' | 'txt';

function fileTitle(title: string): string {
  return (title.trim().replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').slice(0, 80)
    .replace(/[. ]+$/g, '') || 'Sem título');
}

export async function exportNotes(notes: Note[], format: ExportFormat): Promise<void> {
  if (!notes.length) return;
  const zip = new JSZip();
  let singleName = '';

  for (const [index, note] of notes.entries()) {
    const prefix = notes.length > 1 ? `${String(index + 1).padStart(2, '0')}-` : '';
    const base = prefix + fileTitle(note.title);
    const name = `${base}.${format}`;
    singleName = name;
    if (format === 'pdf') zip.file(name, await makePdf(note));
    else zip.file(name, [note.title || 'Sem título', noteToText(note.content)].join('\n\n'));
  }

  if (notes.length === 1) {
    const data = await zip.file(singleName)!.async('uint8array');
    await saveExport(singleName, data, format === 'pdf' ? 'application/pdf' : 'text/plain');
    return;
  }
  const data = await zip.generateAsync({ type: 'uint8array' });
  await saveExport('Notas.zip', data, 'application/zip');
}
