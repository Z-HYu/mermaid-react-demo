import { useEffect, useRef } from 'react';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { EditorState } from '@codemirror/state';
import {
  EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, placeholder,
} from '@codemirror/view';
import { MERMAID_HIGHLIGHT, MERMAID_LANGUAGE } from './mermaid-language';

interface SourceEditorProps {
  source: string;
  onChange: (source: string) => void;
}

export function SourceEditor({ source, onChange }: SourceEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | null>(null);
  const initial = useRef(source);
  useEffect(() => {
    if (!host.current) return;
    const state = EditorState.create({
      doc: initial.current,
      extensions: [
        lineNumbers(), highlightActiveLine(), highlightActiveLineGutter(),
        history(), keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorView.lineWrapping, MERMAID_LANGUAGE, MERMAID_HIGHLIGHT,
        placeholder('输入 flowchart TD 开始绘制'),
        EditorView.contentAttributes.of({ 'aria-label': 'Mermaid 源码', spellcheck: 'false' }),
        EditorView.updateListener.of(update => {
          if (update.docChanged) onChange(update.state.doc.toString());
        }),
      ],
    });
    const view = new EditorView({ state, parent: host.current });
    editor.current = view;
    return () => {
      editor.current = null;
      view.destroy();
    };
  }, [onChange]);
  useEffect(() => {
    const view = editor.current;
    if (!view || view.state.doc.toString() === source) return;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: source } });
  }, [source]);
  return <div className="code-area min-h-0 flex-1 overflow-hidden" ref={host} />;
}
