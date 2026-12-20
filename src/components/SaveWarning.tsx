import { Pressable, StyleSheet, Text } from 'react-native';
import { useNotes } from '../context/NotesContext';

export function SaveWarning() {
  const { saveError, retrySave, colors } = useNotes();
  if (!saveError) return null;
  return <Pressable style={styles.warning} onPress={retrySave}>
    <Text style={{ color: colors.danger }}>Falha ao salvar. Toque para tentar novamente.</Text>
  </Pressable>;
}
const styles = StyleSheet.create({ warning: { padding: 16 } });
