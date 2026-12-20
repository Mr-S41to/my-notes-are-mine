import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { editorDocument } from './editorDocument';
import type { EditorFrameProps, EditorHandle } from './EditorFrame';

export const EditorFrame = forwardRef<EditorHandle, EditorFrameProps>(function EditorFrame(props, ref) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [html] = useState(() => editorDocument(props.initialHtml, props.dark, props.transparent));
  const onChange = useRef(props.onChange);
  const onImageSelected = useRef(props.onImageSelected);
  onChange.current = props.onChange;
  onImageSelected.current = props.onImageSelected;
  useImperativeHandle(ref, () => ({
    command: (command) => frame.current?.contentWindow?.postMessage(JSON.stringify(command), '*'),
  }), []);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || typeof event.data !== 'string') return;
      try {
        const message = JSON.parse(event.data) as { type?: string; html?: string; selected?: boolean };
        if (message.type === 'change' && typeof message.html === 'string') onChange.current(message.html);
        if (message.type === 'imageSelection') onImageSelected.current(!!message.selected);
      } catch (error) { console.warn('Falha ao ler o editor', error); }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);
  return <iframe ref={frame} title="Editor de conteúdo" srcDoc={html}
    style={{ flex: 1, width: '100%', minHeight: 160, border: 0 }} />;
});
