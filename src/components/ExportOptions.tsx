import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { ExportFormat } from '../export/noteExport';

type Props = {
  colors: { card: string; text: string; accent: string };
  busy: boolean;
  error: string | null;
  onChoose: (format: ExportFormat) => void;
  onClose: () => void;
};

export function ExportOptions({ colors, busy, error, onChoose, onClose }: Props) {
  return (
    <View
      style={[styles.box, { backgroundColor: colors.card }]}
      onStartShouldSetResponder={() => true}
    >
      <View style={styles.header}>
        <Text style={[styles.heading, { color: colors.text }]}>Exportar notas</Text>
        <Pressable disabled={busy} onPress={onClose} hitSlop={12}
          accessibilityRole="button" accessibilityLabel="Fechar exportação">
          <Ionicons name="close" size={24} color="#ef4444" />
        </Pressable>
      </View>
      <View style={styles.actions}>
        {(['pdf', 'txt'] as const).map((format) => (
          <Pressable key={format} disabled={busy} onPress={() => onChoose(format)}
            style={styles.option} hitSlop={8} accessibilityRole="button">
            <MaterialCommunityIcons
              name={format === 'pdf' ? 'file-pdf-box' : 'file-document-outline'}
              size={24} color={colors.accent} />
            <Text style={{ color: colors.accent }}>{format.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>
      {busy && <Text style={{ color: colors.text }}>Preparando arquivos...</Text>}
      {error && <Text accessibilityRole="alert" style={{ color: '#ef4444' }}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignSelf: 'stretch', padding: 16, gap: 12 },
  heading: { fontSize: 18, fontWeight: '600' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, alignItems: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
