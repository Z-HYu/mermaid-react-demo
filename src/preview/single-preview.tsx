import { DiagramView } from './diagram-view';
import type { RenderState } from './use-renderers';

interface SinglePreviewProps {
  result: RenderState;
  title: string;
  notice: string;
  isExpanded: boolean;
  isEditorOpen: boolean;
  onEditor: () => void;
  onExpand: () => void;
}

export function SinglePreview({
  result, title, notice, isExpanded, isEditorOpen, onEditor, onExpand,
}: SinglePreviewProps) {
  const { diagram, error, isPending } = result;
  const hasEditor = isEditorOpen && !isExpanded;
  return (
    <section className="preview relative flex min-w-0 flex-1 flex-col" aria-label="渲染预览" aria-busy={isPending}>
      {diagram && <DiagramView diagram={diagram} title={title} />}
      {!diagram && (
        <div className="placeholder m-auto px-6 text-center" role="status">
          {isPending ? '正在排版…' : '在源码区输入有效的 Mermaid 流程图'}
        </div>
      )}
      {!hasEditor && error && <div className="notice" role="alert">{error}</div>}
      {notice && <div className="notice" role="alert">{notice}</div>}
      {!isExpanded && (
        <button className="panel-switch" onClick={onEditor}>
          {isEditorOpen ? '收起源码' : '编辑源码'}
        </button>
      )}
      <button className="expand-switch" onClick={onExpand} aria-pressed={isExpanded}>
        {isExpanded ? '退出全屏' : '全屏预览'}
      </button>
    </section>
  );
}
