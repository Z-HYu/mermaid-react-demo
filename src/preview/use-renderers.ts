import type { Mode, Theme } from '../renderer/flow-theme';
import { useFlowchart } from '../renderer/use-flowchart';
import type { StudioView } from './render-modes';

export type RenderState = ReturnType<typeof useFlowchart>;
export type RenderResults = Record<Mode, RenderState>;

export function useRenderers(source: string, view: StudioView, theme: Theme): RenderResults {
  const shouldRenderAll = view === 'compare';
  const codex = useFlowchart(source, 'codex', theme, shouldRenderAll || view === 'codex');
  const pele = useFlowchart(source, 'pele', theme, shouldRenderAll || view === 'pele');
  const native = useFlowchart(source, 'native', theme, shouldRenderAll || view === 'native');
  return { codex, pele, native };
}
