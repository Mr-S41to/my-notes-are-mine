import JSZip from 'jszip';
import type { Note, NoteBackground } from '../types/note';
import { getImageData, putImageData } from '../storage/imageStore';
import { saveExport } from '../export/saveExport';

type BackupImage = { id: string; file: string; mime: string };
type Manifest = { format: string; version: number; notes: Note[]; images: BackupImage[] };
export type PreparedBackup = { notes: Note[]; images: { id: string; data: string }[] };
const formats: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const backgrounds: NoteBackground[] = ['default', 'stationery', 'blueprint', 'ocean', 'space', 'neutral'];
const validImageId = (id: string) => /^[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(id);

function imageIds(notes: Note[]): string[] {
  return [...new Set(notes.flatMap((note) =>
    [...note.content.matchAll(/data-image-id="([^"]+)"/gi)].map((match) => match[1])))];
}

function readManifest(value: unknown): Manifest {
  if (!value || typeof value !== 'object') throw new Error('Backup inválido.');
  const manifest = value as Manifest;
  if (manifest.format !== 'my-notes-are-mine' || manifest.version !== 1 ||
      !Array.isArray(manifest.notes) || !Array.isArray(manifest.images)) throw new Error('Formato de backup incompatível.');
  const ids = new Set<string>();
  for (const note of manifest.notes) {
    if (!note || typeof note.id !== 'string' || !note.id.trim() || ids.has(note.id) ||
        typeof note.title !== 'string' || typeof note.content !== 'string' ||
        !Number.isFinite(note.createdAt) || !Number.isFinite(note.updatedAt) ||
        !Array.isArray(note.tags) || !note.tags.every((tag) => typeof tag === 'string') ||
        !backgrounds.includes(note.background)) throw new Error('O backup contém notas inválidas.');
    ids.add(note.id);
  }
  const imageSet = new Set<string>();
  for (const image of manifest.images) {
    if (!image || typeof image.id !== 'string' || !validImageId(image.id) || imageSet.has(image.id) ||
        typeof image.file !== 'string' || !/^images\/\d+\.(jpg|png|webp)$/.test(image.file) ||
        !Object.hasOwn(formats, image.mime)) throw new Error('O backup contém imagens inválidas.');
    imageSet.add(image.id);
  }
  if (imageIds(manifest.notes).some((id) => !imageSet.has(id))) throw new Error('Faltam imagens no backup.');
  return manifest;
}

export async function makeNotesBackup(notes: Note[]): Promise<Uint8Array> {
  const zip = new JSZip();
  const images: BackupImage[] = [];
  for (const id of imageIds(notes)) {
    if (!validImageId(id)) throw new Error('Identificador de imagem inválido.');
    const data = await getImageData(id);
    const match = data.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/s);
    if (!match) throw new Error('Formato de imagem não suportado.');
    const file = `images/${images.length}.${formats[match[1]]}`;
    zip.file(file, match[2], { base64: true });
    images.push({ id, file, mime: match[1] });
  }
  zip.file('notes.json', JSON.stringify({ format: 'my-notes-are-mine', version: 1, notes, images } satisfies Manifest));
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

export async function exportNotesBackup(notes: Note[]) {
  await saveExport('My Notes - Backup.zip', await makeNotesBackup(notes), 'application/zip');
}

function imageHash(data: string): string {
  let hash = 2166136261;
  for (let i = 0; i < data.length; i++) hash = Math.imul(hash ^ data.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16) + '-' + data.length.toString(16);
}

export async function prepareNotesBackup(bytes: ArrayBuffer): Promise<PreparedBackup> {
  const zip = await JSZip.loadAsync(bytes);
  const manifestFile = zip.file('notes.json');
  if (!manifestFile) throw new Error('Arquivo notes.json ausente no backup.');
  const manifest = readManifest(JSON.parse(await manifestFile.async('string')));
  const replacements = new Map<string, string>();
  const images: PreparedBackup['images'] = [];
  const reserved = new Map<string, string>();
  for (const image of manifest.images) {
    const entry = zip.file(image.file);
    if (!entry) throw new Error('Falta uma imagem no backup.');
    const data = `data:${image.mime};base64,${await entry.async('base64')}`;
    let id = image.id;
    let attempt = 0;
    while (true) {
      let current = reserved.get(id);
      if (!current) {
        try { current = await getImageData(id); } catch { /* Imagem ainda não armazenada. */ }
      }
      if (!current || current === data) {
        reserved.set(id, data);
        if (!current) images.push({ id, data });
        break;
      }
      const suffix = attempt ? `-${attempt}` : '';
      id = `import-${imageHash(data)}${suffix}.${formats[image.mime]}`;
      attempt++;
    }
    replacements.set(image.id, id);
  }
  const notes = manifest.notes.map((note) => ({
    ...note,
    content: note.content.replace(/data-image-id="([^"]+)"/gi, (_, id: string) =>
      `data-image-id="${replacements.get(id) ?? id}"`)
      .replace(/note-image:([^"\s>]+)/gi, (_, id: string) => `note-image:${replacements.get(id) ?? id}`),
  }));
  return { notes, images };
}

export async function saveBackupImages(backup: PreparedBackup, mergedNotes: Note[]) {
  const used = new Set(imageIds(mergedNotes));
  for (const image of backup.images) {
    if (used.has(image.id)) await putImageData(image.id, image.data);
  }
}
