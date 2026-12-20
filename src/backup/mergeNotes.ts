import type { Note } from '../types/note';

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
