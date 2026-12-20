import { forwardRef, useImperativeHandle, useMemo, useRef, useState, type ComponentType, type RefAttributes } from 'react';
import { WebView } from 'react-native-webview';
import type { AndroidWebViewProps } from 'react-native-webview/lib/WebViewTypes';
import { editorDocument, type EditorCommand } from './editorDocument';

export type EditorHandle = { command: (command: EditorCommand) => void };
export type EditorFrameProps = {
  initialHtml: string;
  dark: boolean;
  transparent?: boolean;
  onChange: (html: string) => void;
  onImageSelected: (selected: boolean) => void;
};
type WebViewHandle = { injectJavaScript: (script: string) => void };
// This frame is used on Android. The web platform has its own implementation.
const AndroidWebView = WebView as unknown as ComponentType<AndroidWebViewProps & RefAttributes<WebViewHandle>>;

export const EditorFrame = forwardRef<EditorHandle, EditorFrameProps>(function EditorFrame(props, ref) {
  const webView = useRef<WebViewHandle>(null);
  const [html] = useState(() => editorDocument(props.initialHtml, props.dark, props.transparent));
  const source = useMemo(() => ({ html }), [html]);
  useImperativeHandle(ref, () => ({
    command: (command) => webView.current?.injectJavaScript(`window.editorCommand(${JSON.stringify(command)}); true;`),
  }), []);
  return <AndroidWebView ref={webView} source={source} style={{ flex: 1, backgroundColor: 'transparent' }}
    containerStyle={{ flex: 1, backgroundColor: 'transparent' }} onMessage={(event) => {
    try {
      const message = JSON.parse(event.nativeEvent.data) as { type?: string; html?: string; selected?: boolean };
      if (message.type === 'change' && typeof message.html === 'string') props.onChange(message.html);
      if (message.type === 'imageSelection') props.onImageSelected(!!message.selected);
    } catch (error) { console.warn('Falha ao ler o editor', error); }
  }} />;
});
