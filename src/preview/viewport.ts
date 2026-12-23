export interface Viewport {
  x: number;
  y: number;
  scale: number;
}

interface Size {
  width: number;
  height: number;
}

export function fitToView(area: Size, diagram: Size): Viewport {
  const width = Math.max(area.width - 32, 1);
  const height = Math.max(area.height - 24, 1);
  return { x: 0, y: 0, scale: Math.min(width / diagram.width, height / diagram.height, 1.5) };
}

export function zoomAt(view: Viewport, factor: number, minScale: number, x = 0, y = 0) {
  const scale = Math.min(5, Math.max(minScale, view.scale * factor));
  const ratio = scale / view.scale;
  return { scale, x: x + (view.x - x) * ratio, y: y + (view.y - y) * ratio };
}
