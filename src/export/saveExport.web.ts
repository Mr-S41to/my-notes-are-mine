export async function saveExport(name: string, data: Uint8Array, mimeType: string): Promise<void> {
  const bytes = new Uint8Array(data.length);
  bytes.set(data);
  const url = URL.createObjectURL(new Blob([bytes.buffer], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
