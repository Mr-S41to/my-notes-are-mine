import type { ImagePickerAsset } from 'expo-image-picker';

function openImages(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('note-images', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('images');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function storePickedImage(asset: ImagePickerAsset, id: string): Promise<string> {
  const data = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : await readBlob(await (await fetch(asset.uri)).blob());
  const db = await openImages();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction('images', 'readwrite');
    transaction.objectStore('images').put(data, id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  }).finally(() => db.close());
  return data;
}

export async function getImageData(id: string): Promise<string> {
  const db = await openImages();
  return new Promise<string>((resolve, reject) => {
    const request = db.transaction('images').objectStore('images').get(id);
    request.onsuccess = () => typeof request.result === 'string'
      ? resolve(request.result) : reject(new Error('Imagem não encontrada.'));
    request.onerror = () => reject(request.error);
  }).finally(() => db.close());
}

export async function putImageData(id: string, data: string): Promise<void> {
  const db = await openImages();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction('images', 'readwrite');
    transaction.objectStore('images').put(data, id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  }).finally(() => db.close());
}
