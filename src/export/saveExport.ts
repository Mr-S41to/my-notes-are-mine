import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function saveExport(name: string, data: Uint8Array, mimeType: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Compartilhamento indisponível neste dispositivo.');
  }
  const directory = new Directory(Paths.cache, `exports-${Date.now()}`);
  directory.create({ intermediates: true, idempotent: true });
  const file = new File(directory, name);
  file.create();
  await file.write(data);
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: 'Exportar notas' });
}
