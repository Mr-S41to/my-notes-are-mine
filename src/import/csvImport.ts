import type { Note, NoteBackground } from '../types/note';

const columns = ['id', 'titulo', 'conteudo', 'criadaEm', 'modificadaEm', 'tags', 'fundo'] as const;
const backgrounds: NoteBackground[] = ['default', 'stationery', 'blueprint', 'ocean', 'space', 'neutral'];

function readRows(source: string): string[][] {
  const text = source.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  let closed = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (char === '"') { quoted = false; closed = true; }
      else cell += char;
    } else if (char === ',') {
      row.push(cell); cell = ''; closed = false;
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = ''; closed = false;
    } else if (char === '"' && !cell && !closed) quoted = true;
    else {
      if (closed || char === '"') throw new Error('CSV inválido. Verifique as aspas dos campos.');
      cell += char;
    }
  }
  if (quoted) throw new Error('CSV inválido. Há um campo com aspas abertas.');
  if (row.length || cell || closed) { row.push(cell); rows.push(row); }
  return rows;
}

export function parseNotesCsv(text: string): Note[] {
  const [header, ...rows] = readRows(text);
  if (!header || header.length !== columns.length || new Set(header).size !== columns.length ||
      columns.some((column) => !header.includes(column))) {
    throw new Error('Campos diferentes do backup. Use id, titulo, conteudo, criadaEm, modificadaEm, tags e fundo.');
  }
  return rows.map((row, index) => {
    const invalid = () => new Error(`Dados inválidos na linha ${index + 2} do CSV.`);
    if (row.length !== header.length) throw invalid();
    const get = (name: typeof columns[number]) => row[header.indexOf(name)];
    const id = get('id');
    const createdAt = Date.parse(get('criadaEm'));
    const updatedAt = Date.parse(get('modificadaEm'));
    const background = get('fundo') as NoteBackground;
    let tags: unknown;
    try { tags = JSON.parse(get('tags')); } catch { throw invalid(); }
    if (!id.trim() || !Number.isFinite(createdAt) || !Number.isFinite(updatedAt) ||
        !backgrounds.includes(background) || !Array.isArray(tags) ||
        !tags.every((tag): tag is string => typeof tag === 'string')) throw invalid();
    return { id, title: get('titulo'), content: get('conteudo'), createdAt, updatedAt, tags, background };
  });
}

function contentKey(note: Note): string | null {
  const title = note.title.trim();
  const content = note.content.trim();
  return title || content ? JSON.stringify([title, content]) : null;
}

export function mergeNotes(existing: Note[], incoming: Note[]) {
  const notes = [...existing];
  let added = 0;
  let updated = 0;
  let skipped = 0;
  for (const note of incoming) {
    const index = notes.findIndex((item) => item.id === note.id);
    const key = contentKey(note);
    if (key && notes.some((item, position) => position !== index && contentKey(item) === key)) {
      skipped++;
      continue;
    }
    if (index !== -1) {
      if (note.updatedAt > notes[index].updatedAt) { notes[index] = note; updated++; }
      else skipped++;
    } else {
      notes.push(note); added++;
    }
  }
  return { notes, added, updated, skipped };
}
