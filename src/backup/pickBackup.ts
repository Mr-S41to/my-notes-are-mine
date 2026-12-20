import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { prepareNotesBackup } from './notesBackup';

export async function pickNotesBackup() {
  const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, base64: false });
  if (result.canceled) return null;
  const asset = result.assets[0];
  const bytes = asset.file ? await asset.file.arrayBuffer() : await new File(asset.uri).arrayBuffer();
  return prepareNotesBackup(bytes);
}
