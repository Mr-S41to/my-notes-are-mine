import type { NoteBackground } from '../types/note';

export function noteBackgroundSource(background: NoteBackground, dark: boolean) {
  if (background !== 'stationery') return undefined;
  return dark ? require('../../assets/stationery-dark.png') : require('../../assets/stationery-light.png');
}
