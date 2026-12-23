import type { LayoutData } from 'mermaid';

const DECISIONS = new Set(['diamond', 'diam', 'decision', 'question']);
const PROCESSES = new Set([
  'rect', 'squareRect', 'proc', 'process', 'rectangle', 'rounded', 'roundedRect', 'event',
]);

export interface Point {
  x: number;
  y: number;
}

export interface RoutedEdge {
  points?: Point[];
  arrowTypeStart?: string;
  arrowTypeEnd?: string;
}

// 在测量前替换判断框。只在最终 SVG 上改形状会留下菱形的连线锚点。
export function prepareNodes(nodes: LayoutData['nodes']) {
  for (const node of nodes) {
    if (node.isGroup || !node.shape) continue;
    if (DECISIONS.has(node.shape)) {
      node.shape = 'rect';
      node.cssClasses = [node.cssClasses, 'mermaid-decision'].filter(Boolean).join(' ');
    }
    if (!PROCESSES.has(node.shape)) continue;
    node.shape = 'rect';
    node.padding = 16;
    node.labelPaddingX = 36;
    node.height = Math.max(node.height ?? 0, 60);
  }
}

function insetPoint(tip: Point, next: Point) {
  const dx = next.x - tip.x;
  const dy = next.y - tip.y;
  const distance = Math.hypot(dx, dy);
  if (!distance) return tip;
  const inset = Math.min(8, Math.max(0, distance / 2 - 4));
  return { x: tip.x + inset * dx / distance, y: tip.y + inset * dy / distance };
}

// 仅修改绘制副本，ELK 原路径仍用于放置标签。
export function insetArrows<T extends RoutedEdge>(edge: T): T {
  const { points } = edge;
  if (!points || points.length < 2) return edge;
  const path = points.map(point => ({ ...point }));
  const end = points.length - 1;
  if (edge.arrowTypeStart === 'arrow_point') path[0] = insetPoint(points[0], points[1]);
  if (edge.arrowTypeEnd === 'arrow_point') path[end] = insetPoint(points[end], points[end - 1]);
  return { ...edge, points: path };
}
