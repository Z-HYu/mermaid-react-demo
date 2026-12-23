import { HighlightStyle, StreamLanguage, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

export const MERMAID_LANGUAGE = StreamLanguage.define({
  token(stream) {
    if (stream.eatSpace()) return null;
    if (stream.match('%%')) {
      stream.skipToEnd();
      return 'comment';
    }
    if (stream.match(/^(?:flowchart|graph|end|subgraph|direction|classDef|class|style|linkStyle)\b/)) {
      return 'keyword';
    }
    if (stream.match(/^(?:TD|TB|LR|RL|BT)\b/)) return 'typeName';
    if (stream.match(/^\|[^|]*\||^-\..*?\.->/)) return 'string';
    if (stream.match(/^<?[-=.]+[>ox]?/)) return 'operator';
    if (stream.match(/^[\[{(][^\]})]*[\]})]/)) return 'content';
    if (stream.match(/^[a-zA-Z0-9_]+/)) return 'variableName';
    stream.next();
    return null;
  },
});

export const MERMAID_HIGHLIGHT = syntaxHighlighting(HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--code-keyword)', fontWeight: '600' },
  { tag: tags.typeName, color: 'var(--code-direction)' },
  { tag: tags.variableName, color: 'var(--code-id)' },
  { tag: tags.string, color: 'var(--code-label)' },
  { tag: tags.operator, color: 'var(--code-edge)' },
  { tag: tags.comment, color: 'var(--muted)' },
]));
