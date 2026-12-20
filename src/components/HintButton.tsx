import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type PressableProps } from 'react-native';

type Props = Omit<PressableProps, 'children'> & {
  children: ReactNode;
  hint?: string;
  hintPlacement?: 'above' | 'below';
};

export function HintButton({ children, hint, hintPlacement = 'below', onLongPress,
  onHoverIn, onHoverOut, onFocus, onBlur, accessibilityLabel, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const label = hint ?? accessibilityLabel;
  const clear = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return <Pressable {...props} accessibilityLabel={accessibilityLabel ?? hint}
    onHoverIn={(event) => { clear(); setVisible(true); onHoverIn?.(event); }}
    onHoverOut={(event) => { clear(); setVisible(false); onHoverOut?.(event); }}
    onFocus={(event) => { if (Platform.OS === 'web') setVisible(true); onFocus?.(event); }}
    onBlur={(event) => { if (Platform.OS === 'web') setVisible(false); onBlur?.(event); }}
    onLongPress={(event) => {
      clear(); setVisible(true);
      timer.current = setTimeout(() => setVisible(false), 2800);
      onLongPress?.(event);
    }}>
    {children}
    {visible && !!label && <View pointerEvents="none" style={[styles.hint, hintPlacement === 'above' ? styles.above : styles.below]}>
      <Text style={styles.text}>{label}</Text>
    </View>}
  </Pressable>;
}

const styles = StyleSheet.create({
  hint: { position: 'absolute', alignSelf: 'center', zIndex: 1000, elevation: 8,
    backgroundColor: '#26334a', borderRadius: 6, paddingHorizontal: 9, paddingVertical: 5, minWidth: 80, maxWidth: 190 },
  above: { bottom: '100%', marginBottom: 6 },
  below: { top: '100%', marginTop: 6 },
  text: { color: '#ffffff', fontSize: 12, textAlign: 'center' },
});
