import type { ChangeEvent } from 'react';
import { EXAMPLES, type ExampleId } from './examples';
import type { Theme } from './renderer/flow-theme';
import type { StudioView } from './preview/render-modes';

interface AppHeaderProps {
  activeId: ExampleId;
  view: StudioView;
  isEditorOpen: boolean;
  theme: Theme;
  canExport: boolean;
  onExample: (id: ExampleId) => void;
  onView: (view: StudioView) => void;
  onEditor: () => void;
  onTheme: (theme: Theme) => void;
  onDownload: (format: 'svg' | 'png') => void;
}

export function AppHeader({
  activeId, view, theme, canExport, isEditorOpen, onExample, onView, onTheme, onDownload, onEditor,
}: AppHeaderProps) {
  function handleExample(event: ChangeEvent<HTMLSelectElement>) {
    const id = event.target.value;
    if (Object.hasOwn(EXAMPLES, id)) onExample(id as ExampleId);
  }
  function handleCodex() { onView('codex'); }
  function handlePele() { onView('pele'); }
  function handleNative() { onView('native'); }
  function handleCompare() { onView('compare'); }
  function handleTheme() { onTheme(theme === 'dark' ? 'light' : 'dark'); }
  function handleSvg() { onDownload('svg'); }
  function handlePng() { onDownload('png'); }

  return (
    <header className="app-header flex shrink-0 items-center">
      <div className="brand-group flex items-center">
        <h1>Mermaid <span>Studio</span></h1>
        <select aria-label="选择示例" value={activeId} onChange={handleExample}>
          {Object.entries(EXAMPLES).map(([id, item]) => (
            <option key={id} value={id}>{item.name}</option>
          ))}
        </select>
      </div>
      <div className="header-actions flex items-center">
        <div className="mode-picker flex items-center" role="group" aria-label="渲染模式">
          <button aria-pressed={view === 'codex'} onClick={handleCodex}>Codex</button>
          <button aria-pressed={view === 'pele'} onClick={handlePele}>Pele</button>
          <button aria-pressed={view === 'native'} onClick={handleNative}>原生 Mermaid</button>
          <button aria-pressed={view === 'compare'} onClick={handleCompare}>并排对比</button>
        </div>
        <button className="theme-switch" onClick={handleTheme}>
          {theme === 'dark' ? '浅色模式' : '深色模式'}
        </button>
        <div className="export-group flex items-center">
          {view === 'compare' ? (
            <button onClick={onEditor} aria-expanded={isEditorOpen}>
              {isEditorOpen ? '收起源码' : '编辑源码'}
            </button>
          ) : (
            <>
              <button disabled={!canExport} onClick={handleSvg}>导出 SVG</button>
              <button disabled={!canExport} aria-label="导出 PNG" onClick={handlePng}>PNG</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
