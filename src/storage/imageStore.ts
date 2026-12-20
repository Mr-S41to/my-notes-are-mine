import { Directory, File, Paths } from 'expo-file-system';
import type { ImagePickerAsset } from 'expo-image-picker';

function imageFile(id: string) {
  return new File(new Directory(Paths.document, 'note-images'), id);
}

export async function storePickedImage(asset: ImagePickerAsset, id: string): Promise<string> {
  const data = asset.base64 ?? await new File(asset.uri).base64();
  const directory = new Directory(Paths.document, 'note-images');
  directory.create({ intermediates: true, idempotent: true });
  const file = imageFile(id);
  file.create();
  await file.write(data, { encoding: 'base64' });
  return getImageData(id);
}

export async function getImageData(id: string): Promise<string> {
  const mime = id.endsWith('.png') ? 'image/png' : id.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
  return `data:${mime};base64,${await imageFile(id).base64()}`;
}

export async function putImageData(id: string, data: string): Promise<void> {
  const match = data.match(/^data:image\/(?:png|jpeg|webp);base64,(.+)$/s);
  if (!match) throw new Error('Formato de imagem inválido.');
  const directory = new Directory(Paths.document, 'note-images');
  directory.create({ intermediates: true, idempotent: true });
  const file = imageFile(id);
  file.create();
  await file.write(match[1], { encoding: 'base64' });
}
