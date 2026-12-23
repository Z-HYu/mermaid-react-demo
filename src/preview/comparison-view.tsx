import type { Mode } from '../renderer/flow-theme';
import { DiagramView } from './diagram-view';
import { ENGINES, MODES } from './render-modes';
import type { RenderResults } from './use-renderers';

interface ComparisonViewProps {
  title: string;
  results: RenderResults;
  onSelect: (mode: Mode) => void;
}

interface ComparisonPaneProps extends ComparisonViewProps {
  mode: Mode;
}

function ComparisonPane({ title, results, mode, onSelect }: ComparisonPaneProps) {
  const engine = ENGINES[mode];
  const { diagram, error, isPending } = results[mode];
  const isCurrent = diagram && !error && !isPending;
  const layout = mode === 'pele' ? 'v1.3.0' : engine.layout;

  function handleSelect() { onSelect(mode); }

  return (
    <section className="comparison-pane flex min-h-0 min-w-0 flex-col"
      aria-label={`${engine.title} 渲染结果`} aria-busy={isPending}>
      <header className="pane-heading flex shrink-0 items-center">
        <h2>{engine.title}</h2>
        <span>{layout}</span>
        <button className="ml-auto" onClick={handleSelect}
          aria-label={`单独查看 ${engine.title}`}>单独查看</button>
      </header>
      <div className="preview relative flex min-h-0 flex-1 flex-col">
        {diagram && (
          <DiagramView diagram={diagram} title={`${title} · ${engine.title}`} isComparison />
        )}
        {!diagram && !error && (
          <div className="placeholder m-auto px-6 text-center">
            {isPending ? '正在排版…' : '输入 Mermaid 流程图源码即可预览'}
          </div>
        )}
        {error && (
          <div className="notice" role="alert">
            {error}
            {diagram && <p>此栏保留上次成功的结果。</p>}
          </div>
        )}
      </div>
      <footer className="pane-measurements flex shrink-0 items-center justify-between" aria-live="polite">
        {isCurrent && (
          <>
            <span>{diagram.nodes} 个节点 · {diagram.edges} 条连线</span>
            <span title="SVG 原始宽高（像素）">{Math.round(diagram.width)} × {Math.round(diagram.height)}</span>
          </>
        )}
        {isPending && <span>正在排版…</span>}
        {error && <span>渲染失败</span>}
      </footer>
    </section>
  );
}

export function ComparisonView({ title, results, onSelect }: ComparisonViewProps) {
  return (
    <div className="comparison-grid grid min-w-0 flex-1" aria-label="三种渲染器对比">
      {MODES.map(mode => (
        <ComparisonPane key={mode} mode={mode} title={title} results={results} onSelect={onSelect} />
      ))}
    </div>
  );
}
