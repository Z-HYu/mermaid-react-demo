import type { Mode } from '../renderer/flow-theme';

export type StudioView = Mode | 'compare';

export const ENGINES: Record<Mode, { title: string; layout: string }> = {
  codex: { title: 'Codex', layout: 'ELK Layered' },
  pele: { title: 'Pele', layout: 'Pele 1.3.0' },
  native: { title: '原生 Mermaid', layout: 'Dagre' },
};

export const MODES: Mode[] = ['codex', 'pele', 'native'];

export function getInitialView(search: string): StudioView {
  const view = new URLSearchParams(search).get('view');
  return MODES.find(mode => mode === view) ?? 'compare';
}
