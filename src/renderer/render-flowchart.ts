import mermaid from 'mermaid';
import { CODEX_LAYOUT } from './codex-layout';
import { getFlowSource } from './flow-source';
import { applyPeleTheme, renderPeleSvg } from './pele-renderer';
import { FLOW_THEMES, flowConfig, type FlowPalette, type Mode, type Theme } from './flow-theme';

export interface RenderOptions {
  mode?: Mode;
  theme?: Theme;
  palette?: FlowPalette;
  signal?: AbortSignal;
}

export interface Diagram {
  svg: string;
  width: number;
  height: number;
  nodes: number;
  edges: number;
  surface: string;
}

mermaid.registerLayoutLoaders([CODEX_LAYOUT]);
let renderQueue = Promise.resolve();
let diagramId = 0;

function serializeDiagram(markup: string, palette: FlowPalette, theme: Theme, mode: Mode): Diagram {
  const { surface } = palette;
  const isPele = mode === 'pele';
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
  const svg = doc.documentElement;
  if (!(svg instanceof SVGSVGElement)) throw new Error('渲染器未返回有效的 SVG。');
  if (isPele) applyPeleTheme(svg, palette, theme);
  const { width, height } = svg.viewBox.baseVal;
  if (!(width > 0 && height > 0)) throw new Error('未找到可显示的流程图节点。');
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.style.maxWidth = 'none';
  svg.style.backgroundColor = surface;
  return {
    svg: new XMLSerializer().serializeToString(svg),
    width, height, surface,
    nodes: svg.querySelectorAll(isPele ? 'g.pele-node' : 'g.node').length,
    edges: svg.querySelectorAll(isPele ? 'g.pele-edge' : '.edgePaths path.flowchart-link').length,
  };
}

async function renderOnce(
  input: string,
  { mode = 'codex', theme = 'dark', palette = FLOW_THEMES[theme], signal }: RenderOptions,
) {
  signal?.throwIfAborted();
  const source = getFlowSource(input);
  await document.fonts.ready;
  signal?.throwIfAborted();
  const id = `flow-preview-${++diagramId}`;
  if (mode === 'pele') {
    const markup = renderPeleSvg(source, id);
    return serializeDiagram(markup, palette, theme, mode);
  }
  const layout = mode === 'codex' ? CODEX_LAYOUT.name : 'dagre';
  mermaid.initialize(flowConfig(mode, theme, palette, layout));
  const host = document.createElement('div');
  host.inert = true;
  host.setAttribute('aria-hidden', 'true');
  Object.assign(host.style, { position: 'fixed', inset: '0', visibility: 'hidden' });
  document.body.append(host);
  try {
    const { svg } = await mermaid.render(id, source, host);
    signal?.throwIfAborted();
    return serializeDiagram(svg, palette, theme, mode);
  } finally {
    host.remove();
  }
}

// Mermaid 的 initialize 修改全局配置。串行化可避免快速切主题时互相覆盖。
export function renderFlowchart(input: string, options: RenderOptions = {}): Promise<Diagram> {
  // Pele 不依赖 Mermaid.js 的全局配置，单独返回错误，避免用另外一栏的结果替代。
  if (options.mode === 'pele') return renderOnce(input, options);
  const result = renderQueue.then(() => renderOnce(input, options));
  renderQueue = result.then(() => undefined, () => undefined);
  return result;
}
