import type { MermaidConfig } from 'mermaid';

export type Theme = 'dark' | 'light';
export type Mode = 'codex' | 'pele' | 'native';

export interface FlowPalette {
  surface: string;
  node: string;
  nodeBorder: string;
  foreground: string;
  decision: string;
  labelBorder: string;
  line: string;
  secondary: string;
}

// 桌面端由宿主注入主题。独立运行时暗色按参考画面取样，浅色取蓝色主题。
export const FLOW_THEMES: Record<Theme, FlowPalette> = {
  dark: {
    surface: '#363a43',
    node: '#162135',
    nodeBorder: 'rgba(255, 255, 255, 0.10)',
    foreground: '#a7bde5',
    decision: '#2b2e35',
    labelBorder: '#a0b6df',
    line: '#777e8b',
    secondary: '#30343c',
  },
  light: {
    surface: '#ffffff',
    node: '#e5f3ff',
    nodeBorder: 'rgba(0, 0, 0, 0.10)',
    foreground: '#004f99',
    decision: '#f5faff',
    labelBorder: '#a1c5e5',
    line: '#8098ad',
    secondary: '#f4f6f9',
  },
};

export const FLOW_FONT = 'Menlo, ui-monospace, "PingFang SC", "Microsoft YaHei", monospace';
export const FLOW_SIZE = 14;

function themeCss(colors: FlowPalette) {
  return `
    .node text { font-size:14px; font-weight:600; letter-spacing:normal; fill:${colors.foreground}; }
    .edgeLabels text { font-size:13px; font-weight:600; letter-spacing:-0.08px; fill:${colors.foreground}; }
    .node tspan[font-weight="normal"], .edgeLabels tspan[font-weight="normal"] { font-weight:600; }
    .edgeLabel .label rect {
      opacity:1; rx:13px; ry:13px; fill:${colors.decision}; stroke:${colors.labelBorder}; stroke-width:1px;
    }
    .node rect, .node circle, .node ellipse, .node polygon, .node path {
      fill:${colors.node}; stroke:${colors.nodeBorder}; stroke-width:1px;
    }
    .node rect { rx:16px; ry:16px; }
    .mermaid-decision .label-container {
      fill:${colors.decision}; stroke:${colors.labelBorder}; stroke-dasharray:2 2;
    }
    .edgePaths .flowchart-link {
      stroke:${colors.line}; stroke-width:1px; stroke-linecap:round; stroke-linejoin:round;
    }
    .marker { fill:${colors.line}; stroke:${colors.line}; }
  `;
}

export function flowConfig(
  mode: Exclude<Mode, 'pele'>,
  theme: Theme,
  colors: FlowPalette,
  layout: string,
): MermaidConfig {
  const common: MermaidConfig = {
    startOnLoad: false,
    suppressErrorRendering: true,
    securityLevel: 'strict',
    htmlLabels: false,
    flowchart: { useMaxWidth: false },
    layout,
  };
  if (mode === 'native') return { ...common, theme: theme === 'dark' ? 'dark' : 'default' };
  return {
    ...common,
    theme: 'base',
    darkMode: theme === 'dark',
    fontFamily: FLOW_FONT,
    themeCSS: themeCss(colors),
    themeVariables: {
      fontFamily: FLOW_FONT,
      fontSize: `${FLOW_SIZE}px`,
      background: 'transparent',
      primaryColor: colors.node,
      primaryTextColor: colors.foreground,
      primaryBorderColor: colors.nodeBorder,
      secondaryColor: colors.secondary,
      textColor: colors.foreground,
      nodeTextColor: colors.foreground,
      lineColor: colors.line,
      arrowheadColor: colors.line,
      clusterBkg: colors.secondary,
      clusterBorder: colors.line,
      edgeLabelBackground: colors.decision,
      titleColor: colors.foreground,
    },
  };
}
