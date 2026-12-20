import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { parseNotesCsv } from './csvImport';

export async function pickCsvNotes() {
  const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, base64: false });
  if (result.canceled) return null;
  const asset = result.assets[0];
  const text = asset.file ? await asset.file.text() : await new File(asset.uri).text();
  return parseNotesCsv(text);
}
