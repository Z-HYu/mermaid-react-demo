import { DiagramImage } from './diagram-image';
import type { Mode, Theme } from './flow-theme';
import { useFlowchart } from './use-flowchart';

export interface MermaidFlowchartProps {
  source: string;
  alt?: string;
  theme?: Theme;
  mode?: Mode;
  className?: string;
}

// 仅依赖浏览器 DOM，不依赖工作台的样式、编辑器或缩放控件。
export function MermaidFlowchart({
  source, alt = 'Mermaid 流程图', theme = 'dark', mode = 'codex', className,
}: MermaidFlowchartProps) {
  const { diagram, error, isPending } = useFlowchart(source, mode, theme);
  return (
    <div aria-busy={isPending}>
      {error && <p role="alert">{error}</p>}
      {isPending && !diagram && <span role="status">正在排版…</span>}
      {diagram && <DiagramImage diagram={diagram} alt={alt} className={className} />}
    </div>
  );
}
