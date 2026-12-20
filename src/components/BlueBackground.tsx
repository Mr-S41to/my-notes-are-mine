import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

type Props = {
  variant: 'blueprint' | 'ocean' | 'space' | 'neutral';
  dark: boolean;
  style?: StyleProp<ViewStyle>;
};

const palettes = {
  blueprint: {
    light: { bg: '#d4dafa', line: '#a0aee0', ink: '#555fa8' },
    dark: { bg: '#10152f', line: '#303963', ink: '#7787d7' },
  },
  ocean: {
    light: { bg: '#cce5ef', line: '#8cbccf', ink: '#397d98' },
    dark: { bg: '#05212d', line: '#154454', ink: '#42a1b8' },
  },
  space: {
    light: { bg: '#dce3f6', line: '#aebde0', ink: '#626fa9' },
    dark: { bg: '#100f29', line: '#28254a', ink: '#9183dd' },
  },
  neutral: {
    light: { bg: '#e4e3df', line: '#d1cfc9', ink: '#817e77' },
    dark: { bg: '#242423', line: '#323230', ink: '#77756e' },
  },
};

export function BlueBackground({ variant, dark, style }: Props) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const colors = palettes[variant][dark ? 'dark' : 'light'];
  const spacing = size.width < 120 ? 12 : 36;
  const columns = Math.ceil(size.width / spacing);
  const rows = Math.ceil(size.height / spacing);
  const motifs = variant === 'blueprint'
    ? ['pencil-outline', 'compass-outline', 'document-text-outline', 'cube-outline'] as const
    : variant === 'ocean' ? ['anchor', 'sail-boat', 'waves', 'compass-outline'] as const
      : variant === 'space' ? ['earth', 'star-four-points', 'orbit', 'satellite-variant'] as const : [];
  const iconSize = size.width < 120 ? 15 : 56;
  return <View pointerEvents="none" style={[styles.root, { backgroundColor: colors.bg }, style]}
    onLayout={(event) => setSize(event.nativeEvent.layout)}>
    {Array.from({ length: columns }, (_, index) => <View key={`c${index}`}
      style={[styles.vertical, { left: index * spacing, backgroundColor: colors.line }]} />)}
    {Array.from({ length: rows }, (_, index) => <View key={`r${index}`}
      style={[styles.horizontal, { top: index * spacing, backgroundColor: colors.line }]} />)}
    {size.width > 0 && motifs.map((icon, index) => <View key={icon} style={[
      styles.motif,
      index % 2 === 0 ? { left: 4 } : { right: 4 },
      { top: Math.max(4, (size.height - iconSize) * index / (motifs.length - 1)) },
    ]}>
      {variant === 'ocean' || variant === 'space'
        ? <MaterialCommunityIcons name={icon as 'anchor' | 'sail-boat' | 'waves' | 'compass-outline' | 'earth' | 'star-four-points' | 'orbit' | 'satellite-variant'} size={iconSize} color={colors.ink} />
        : <Ionicons name={icon as 'pencil-outline' | 'compass-outline' | 'document-text-outline' | 'cube-outline'} size={iconSize} color={colors.ink} />}
    </View>)}
  </View>;
}

const styles = StyleSheet.create({
  root: { overflow: 'hidden' },
  vertical: { position: 'absolute', top: 0, bottom: 0, width: 1, opacity: 0.55 },
  horizontal: { position: 'absolute', left: 0, right: 0, height: 1, opacity: 0.55 },
  motif: { position: 'absolute', opacity: 0.65 },
});
