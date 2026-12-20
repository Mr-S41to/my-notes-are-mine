import { getImageData } from '../storage/imageStore';

export async function hydrateImages(html: string): Promise<string> {
  const matches = [...html.matchAll(/<img\b[^>]*data-image-id="([^"]+)"[^>]*>/gi)];
  let result = html;
  for (const match of matches) {
    const data = await getImageData(match[1]);
    const image = match[0].replace(/\ssrc="[^"]*"/i, '') .replace(/>$/, ` src="${data}">`);
    result = result.replace(match[0], image);
  }
  return result;
}
