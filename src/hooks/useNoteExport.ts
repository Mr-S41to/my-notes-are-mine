import { useState } from 'react';
import { exportNotes, type ExportFormat } from '../export/noteExport';
import { exportNotesBackup } from '../backup/notesBackup';
import type { Note } from '../types/note';

export function useNoteExport() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clearError = () => setError(null);

  const run = async (operation: () => Promise<void>) => {
    if (busy) return false;
    setBusy(true);
    setError(null);
    try { await operation(); return true; }
    catch (cause) {
      console.warn('Falha na exportação', cause);
      setError('Não foi possível exportar. Tente novamente.');
      return false;
    } finally { setBusy(false); }
  };

  return {
    busy, error, clearError,
    exportSelected: (notes: Note[], format: ExportFormat) => run(() => exportNotes(notes, format)),
    backup: (notes: Note[]) => run(() => exportNotesBackup(notes)),
  };
}
