import { useState } from 'react';
import { useTimeout } from 'ahooks';
import type { Diagram } from '../renderer/render-flowchart';
import { ENGINES, type StudioView } from '../preview/render-modes';
import { SourceEditor } from './source-editor';

interface EditorPanelProps {
  source: string;
  filename: string;
  view: StudioView;
  diagram?: Diagram;
  isPending: boolean;
  error?: string;
  isChanged: boolean;
  onChange: (source: string) => void;
  onReset: () => void;
  onClose: () => void;
}

function describeStatus(isPending: boolean, diagram?: Diagram, error?: string) {
  if (isPending) return '正在排版…';
  if (error) return '语法错误';
  if (!diagram) return '等待输入';
  return `${diagram.nodes} 个节点 · ${diagram.edges} 条连线`;
}

export function EditorPanel({
  source, filename, view, diagram, isPending, error, isChanged, onChange, onReset, onClose,
}: EditorPanelProps) {
  const [copyState, setCopyState] = useState('');
  useTimeout(() => setCopyState(''), copyState ? 1800 : undefined);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(source);
      setCopyState('已复制');
    } catch {
      setCopyState('请手动复制');
    }
  }

  return (
    <section className="editor-panel flex min-h-0 flex-col" aria-label="流程图源码">
      <div className="editor-header flex shrink-0 items-center">
        <h2 className="mr-auto font-mono">{filename}.mmd</h2>
        <button onClick={onReset} disabled={!isChanged} title="恢复当前示例，可用撤销键找回编辑">还原</button>
        <button onClick={handleCopy} disabled={!source} aria-live="polite">{copyState || '复制'}</button>
        <button className="mobile-preview" onClick={onClose}>预览</button>
      </div>
      <SourceEditor source={source} onChange={onChange} />
      {error && (
        <div className="error-panel" role="alert">
          {error}
          {diagram && <p>画布保留上次成功的结果。</p>}
        </div>
      )}
      <footer className="editor-status flex shrink-0 items-center justify-between">
        <span role="status" data-invalid={Boolean(error)}>
          {view === 'compare' ? '同步编辑' : describeStatus(isPending, diagram, error)}
        </span>
        <span>{view === 'compare' ? '3 种渲染器' : ENGINES[view].layout}</span>
      </footer>
    </section>
  );
}
