import { jsPDF } from 'jspdf';
import type { Note } from '../types/note';
import { noteToText } from '../editor/noteText';
import { getImageData } from '../storage/imageStore';

type TextStyle = { bold: boolean; italic: boolean; highlight: boolean; heading: boolean };
const normal: TextStyle = { bold: false, italic: false, highlight: false, heading: false };

export async function makePdf(note: Note): Promise<ArrayBuffer> {
  const pdf = new jsPDF();
  const margin = 18;
  const width = pdf.internal.pageSize.getWidth() - margin * 2;
  const bottom = pdf.internal.pageSize.getHeight() - margin;
  let x = margin;
  let y = margin;
  let lineHeight = 6;
  const styles: { tag: string; value: TextStyle }[] = [{ tag: '', value: normal }];

  const nextLine = () => {
    x = margin;
    y += lineHeight;
    lineHeight = 6;
    if (y + lineHeight > bottom) { pdf.addPage(); y = margin; }
  };
  const write = (text: string, style: TextStyle) => {
    const size = style.heading ? 18 : 12;
    pdf.setFont('helvetica', style.bold && style.italic ? 'bolditalic' : style.bold ? 'bold' : style.italic ? 'italic' : 'normal');
    pdf.setFontSize(size);
    lineHeight = Math.max(lineHeight, style.heading ? 9 : 6);
    for (const word of text.split(/(\s+)/)) {
      if (!word) continue;
      if (word.includes('\n')) { nextLine(); continue; }
      const wordWidth = pdf.getTextWidth(word);
      if (x > margin && x + wordWidth > margin + width) nextLine();
      if (x === margin && /^\s+$/.test(word)) continue;
      if (style.highlight) {
        pdf.setFillColor(254, 248, 222);
        pdf.rect(x, y - size * 0.28, wordWidth, size * 0.34, 'F');
      }
      pdf.text(word, x, y);
      x += wordWidth;
    }
  };
  const image = async (token: string) => {
    const id = token.match(/data-image-id=["']([^"']+)["']/i)?.[1];
    if (!id) return;
    const data = await getImageData(id);
    const dimensions = pdf.getImageProperties(data);
    const percentage = Number(token.match(/width:\s*(\d+(?:\.\d+)?)%/i)?.[1] ?? 100);
    let imageWidth = width * Math.min(100, percentage) / 100;
    let imageHeight = imageWidth * dimensions.height / dimensions.width;
    if (imageHeight > 100) { imageWidth *= 100 / imageHeight; imageHeight = 100; }
    if (x > margin) nextLine();
    if (y + imageHeight + 6 > bottom) { pdf.addPage(); y = margin; }
    pdf.addImage(data, dimensions.fileType, margin, y, imageWidth, imageHeight);
    y += imageHeight + 8;
    x = margin;
  };

  write(note.title || 'Sem título', { ...normal, bold: true, heading: true });
  nextLine();
  for (const token of note.content.match(/<[^>]+>|[^<]+/g) ?? []) {
    const tag = token.match(/^<\/?([a-z0-9]+)/i)?.[1].toLowerCase();
    if (!tag) { write(noteToText(token), styles[styles.length - 1].value); continue; }
    if (tag === 'img') { await image(token); continue; }
    if (tag === 'br') { nextLine(); continue; }
    if (token.startsWith('</')) {
      const index = styles.findLastIndex((entry) => entry.tag === tag);
      if (index > 0) styles.splice(index);
      if (['p', 'div', 'h1', 'h2', 'h3', 'li'].includes(tag) && x > margin) nextLine();
      continue;
    }
    if (['p', 'div', 'h1', 'h2', 'h3', 'li'].includes(tag) && x > margin) nextLine();
    const previous = styles[styles.length - 1].value;
    styles.push({ tag, value: {
      bold: previous.bold || tag === 'b' || tag === 'strong',
      italic: previous.italic || tag === 'i' || tag === 'em',
      heading: previous.heading || /^h[1-6]$/.test(tag),
      highlight: previous.highlight || tag === 'mark' || /background-color:[^;"]*(?:250|204)/i.test(token),
    } });
  }
  return pdf.output('arraybuffer');
}
