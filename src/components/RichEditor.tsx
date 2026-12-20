import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { EditorFrame, type EditorHandle } from '../editor/EditorFrame';
import { hydrateImages } from '../editor/images';
import { storePickedImage } from '../storage/imageStore';
import type { Colors } from '../context/NotesContext';

type Props = {
  initialHtml: string;
  dark: boolean;
  colors: Colors;
  transparent?: boolean;
  onChange: (html: string) => void;
};

const commands = [
  { name: 'bold', icon: 'format-bold', label: 'Negrito' },
  { name: 'italic', icon: 'format-italic', label: 'Itálico' },
  { name: 'highlight', icon: 'marker', label: 'Marca-texto' },
  { name: 'heading', icon: 'format-header-2', label: 'Título' },
  { name: 'paragraph', icon: 'format-paragraph', label: 'Parágrafo' },
] as const;

function imageId(extension: string) {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
}

export function RichEditor({ initialHtml, dark, colors, transparent, onChange }: Props) {
  const initial = useRef(initialHtml);
  const frame = useRef<EditorHandle>(null);
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [picking, setPicking] = useState(false);
  const [imageSelected, setImageSelected] = useState(false);

  useEffect(() => {
    let active = true;
    hydrateImages(initial.current).then((value) => { if (active) setHtml(value); })
      .catch((cause) => { console.warn('Falha ao carregar imagens', cause); if (active) setError(true); });
    return () => { active = false; };
  }, [attempt]);

  const addImage = async () => {
    if (picking) return;
    setPicking(true);
    setError(false);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], base64: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      const extension = asset.base64 ? 'jpg' : asset.mimeType === 'image/png' ? 'png'
        : asset.mimeType === 'image/webp' ? 'webp' : 'jpg';
      const id = imageId(extension);
      const data = await storePickedImage(asset, id);
      frame.current?.command({ name: 'image', id, value: data });
    } catch (cause) {
      console.warn('Falha ao adicionar imagem', cause);
      setError(true);
    } finally { setPicking(false); }
  };

  return <View style={styles.container}>
    <View style={styles.toolbar}>
      {commands.map((command) => <Pressable key={command.name} disabled={html === null}
        onPress={() => frame.current?.command({ name: command.name })} hitSlop={8}
        accessibilityRole="button" accessibilityLabel={command.label}>
        <MaterialCommunityIcons name={command.icon} size={24} color={colors.accent} />
      </Pressable>)}
      <Pressable onPress={addImage} disabled={picking || html === null} hitSlop={8}
        accessibilityRole="button" accessibilityLabel="Adicionar imagem">
        <MaterialCommunityIcons name="image-plus-outline" size={24} color={colors.accent} />
      </Pressable>
    </View>
    {imageSelected && <View style={styles.toolbar}>
      <Text style={{ color: colors.text }}>Tamanho da imagem</Text>
      {(['25', '50', '75', '100', 'original'] as const).map((size) =>
        <Pressable key={size} onPress={() => frame.current?.command({ name: 'resizeImage', value: size })}
          accessibilityRole="button" accessibilityLabel={size === 'original' ? 'Tamanho original' : `Imagem a ${size}%`}>
          <Text style={{ color: colors.accent }}>{size === 'original' ? 'Original' : `${size}%`}</Text>
        </Pressable>)}
    </View>}
    {error && <Pressable onPress={() => { setError(false); setAttempt((value) => value + 1); }}>
      <Text style={{ color: colors.danger }}>Falha ao carregar ou adicionar imagem. Tentar novamente.</Text>
    </Pressable>}
    {html !== null ? <EditorFrame ref={frame} initialHtml={html} dark={dark} transparent={transparent}
      onChange={onChange} onImageSelected={setImageSelected} />
      : !error && <Text style={{ color: colors.sub }}>Carregando editor...</Text>}
  </View>;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16, padding: 12 },
});
