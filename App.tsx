import type { ReactNode } from 'react';
import { NotesProvider } from './src/context/NotesContext';

export default function App({ children }: { children: ReactNode }) {
  return <NotesProvider>{children}</NotesProvider>;
}
