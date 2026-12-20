export function plainTextToHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/\r\n|\r|\n/g, '<br>');
}

export function noteToText(html: string): string {
  const entities: Record<string, string> = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  };
  return html.replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|h[1-6]|li)>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
      if (entity[0] === '#') {
        const number = entity[1]?.toLowerCase() === 'x'
          ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
        return number <= 0x10ffff ? String.fromCodePoint(number) : match;
      }
      return entities[entity.toLowerCase()] ?? match;
    }).replace(/\n+$/, '');
}
