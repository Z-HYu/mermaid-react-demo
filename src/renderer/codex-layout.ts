import elkLayouts from '@mermaid-js/layout-elk';
import type { InternalHelpers, LayoutLoaderDefinition } from 'mermaid';
import { insetArrows, prepareNodes, type RoutedEdge } from './flow-geometry';

interface MeasuredLabel {
  label?: string;
  width?: number;
  height?: number;
}

function measureLabel(group: SVGGElement, edge: MeasuredLabel) {
  if (!edge.label) return;
  const rect = group.querySelector<SVGRectElement>('rect.background');
  const text = group.querySelector('text');
  if (!rect || !text) return;
  const bounds = text.getBBox();
  const height = Math.max(26, bounds.height + 8);
  rect.setAttribute('x', String(bounds.x - 12));
  rect.setAttribute('y', String(bounds.y - (height - bounds.height) / 2));
  rect.setAttribute('width', String(bounds.width + 24));
  rect.setAttribute('height', String(height));
  rect.style.removeProperty('stroke');
  const box = group.getBBox();
  edge.width = box.width;
  edge.height = box.height;
  const centerX = -box.x - box.width / 2;
  const centerY = -box.y - box.height / 2;
  group.parentElement?.setAttribute('transform', `translate(${centerX},${centerY})`);
}

function styleArrows(root: SVGElement) {
  const halfSpan = 4.5 / Math.SQRT2;
  for (const marker of root.querySelectorAll('marker')) {
    const isStart = /-pointStart(?:_|$)/.test(marker.id);
    if (!isStart && !/-pointEnd(?:_|$)/.test(marker.id)) continue;
    marker.setAttribute('viewBox', '-5 -5 10 10');
    marker.setAttribute('markerWidth', '10');
    marker.setAttribute('markerHeight', '10');
    marker.setAttribute('refX', '0');
    marker.setAttribute('refY', '0');
    const direction = isStart ? -1 : 1;
    const x = direction * 4;
    const base = direction * (4 - halfSpan);
    for (const path of marker.querySelectorAll('path')) {
      Object.assign(path.style, {
        fill: 'none', strokeWidth: '1', strokeDasharray: 'none',
        strokeLinecap: 'round', strokeLinejoin: 'round',
      });
      path.setAttribute('d', `M0 0H${x} M${base} ${-halfSpan} L${x} 0 L${base} ${halfSpan}`);
    }
  }
}

// Mermaid 11 的彩色箭头通过 document.getElementById 查找和复制 marker。
// 保留外层副本供它查询，同时隔离宿主应用的 SVG 样式。
function wrapHelpers(helpers: InternalHelpers, host: HTMLElement, root: SVGElement): InternalHelpers {
  return {
    ...helpers,
    insertMarkers(...args) {
      helpers.insertMarkers(...args);
      for (const marker of root.querySelectorAll('marker')) host.append(marker.cloneNode(true));
    },
    async insertEdgeLabel(parent: unknown, edge: MeasuredLabel) {
      const group = await helpers.insertEdgeLabel(parent, edge);
      measureLabel(group, edge);
      return group;
    },
    insertEdge(parent: unknown, edge: RoutedEdge, ...args) {
      const result = helpers.insertEdge(parent, insetArrows(edge), ...args);
      for (const marker of host.querySelectorAll('marker')) {
        if (!host.shadowRoot?.getElementById(marker.id)) root.append(marker.cloneNode(true));
      }
      return result;
    },
  };
}

export const CODEX_LAYOUT: LayoutLoaderDefinition = {
  name: 'chatgpt-flowchart',
  algorithm: 'elk.layered',
  async loader() {
    const layered = elkLayouts.find(layout => layout.algorithm === 'elk.layered');
    if (!layered) throw new Error('未找到 ELK 分层布局插件');
    const engine = await layered.loader();
    return {
      async render(data, svg, helpers, options, positions) {
        const root = svg.node();
        if (!(root instanceof SVGElement) || !root.parentElement) {
          throw new Error('Mermaid 缺少 SVG 挂载点');
        }
        prepareNodes(data.nodes);
        const host = document.createElement('div');
        root.before(host);
        host.attachShadow({ mode: 'open' }).append(root);
        try {
          // 将 D3 选择集的父节点移进 Shadow DOM，保证尺寸计算及选择器作用域一致。
          const selection = svg.selectAll(function () { return [this]; });
          const wrapped = wrapHelpers(helpers, host, root);
          await engine.render(data, selection, wrapped, options, positions);
          styleArrows(root);
        } finally {
          host.replaceWith(root);
        }
      },
    };
  },
};
