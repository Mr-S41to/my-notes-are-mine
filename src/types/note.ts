export type NoteBackground = 'default' | 'stationery' | 'blueprint' | 'ocean' | 'space' | 'neutral';

export type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  tags: string[];
  background: NoteBackground;
};

export type NoteSort = 'updatedAt' | 'createdAt';
