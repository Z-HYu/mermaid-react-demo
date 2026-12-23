import { forgetTextWidths, render } from 'pele';
import { FLOW_FONT, FLOW_SIZE, type FlowPalette, type Theme } from './flow-theme.ts';

// 桌面端蓝色主题的系列色按顺序循环使用，普通流程图主要使用 FlowPalette。
const SERIES = {
  dark: ['#1f4e94', '#3a843f', '#ac4f23', '#d9a337', '#7849d1', '#ab4f7a'],
  light: ['#539af8', '#6bc67f', '#ef8b57', '#f8d45d', '#b897f4', '#f68ebc'],
};

// 调用方在浏览器中先等待 document.fonts.ready，以免缓存后备字体的宽度。
export function renderPeleSvg(source: string, idPrefix: string) {
  forgetTextWidths();
  const result = render(source, {
    idPrefix,
    fontFamily: FLOW_FONT,
    fontSize: FLOW_SIZE,
    responsive: false,
    autoDirection: false,
    links: false,
    images: false,
    limit: 50_000,
    outputLimit: 4_000_000,
    maxEdges: 500,
  });
  if (result.type !== 'flowchart') throw new Error('该预览仅支持 Mermaid 流程图。');
  return result.svg;
}

export function applyPeleTheme(svg: SVGSVGElement, colors: FlowPalette, theme: Theme) {
  const series = SERIES[theme];
  const tokens = {
    '--pele-bg': colors.surface,
    '--pele-fg': colors.foreground,
    '--pele-muted': colors.line,
    '--pele-line': colors.labelBorder,
    '--pele-surface': colors.node,
    '--pele-surface-alt': colors.secondary,
    '--pele-border': colors.nodeBorder,
    '--pele-accent': series[0],
    '--pele-critical': series[1],
    '--pele-font': FLOW_FONT,
  };
  for (const [key, value] of Object.entries(tokens)) svg.style.setProperty(key, value);
  for (let i = 0; i < 8; i++) svg.style.setProperty(`--pele-series-${i + 1}`, series[i % series.length]);
}
