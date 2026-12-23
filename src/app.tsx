import { useCallback, useLayoutEffect, useState } from 'react';
import { clsx as cn } from 'clsx';
import { useTimeout } from 'ahooks';
import { AppHeader } from './app-header';
import { EditorPanel } from './editor/editor-panel';
import { EXAMPLES, type ExampleId } from './examples';
import { ComparisonView } from './preview/comparison-view';
import { SinglePreview } from './preview/single-preview';
import { useRenderers } from './preview/use-renderers';
import { useStudioView } from './preview/use-studio-view';
import { downloadDiagram } from './renderer/export-diagram';
import { FLOW_THEMES, type Theme } from './renderer/flow-theme';

export function App() {
  const [activeId, setActiveId] = useState<ExampleId>('agent-loop');
  const [theme, setTheme] = useState<Theme>('dark');
  const [drafts, setDrafts] = useState<Partial<Record<ExampleId, string>>>({});
  const {
    view, isComparing, isExpanded, isEditorOpen, handleEditor, handleExpand, handleView,
  } = useStudioView();
  const [notice, setNotice] = useState('');
  const source = drafts[activeId] ?? EXAMPLES[activeId].source;
  const results = useRenderers(source, view, theme);
  const current = results[view === 'compare' ? 'codex' : view];
  const { diagram, error, isPending, canExport } = current;
  useTimeout(() => setNotice(''), notice ? 3000 : undefined);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.setProperty('--diagram-surface', diagram?.surface ?? FLOW_THEMES[theme].surface);
  }, [theme, diagram]);

  const handleChange = useCallback((text: string) => {
    setDrafts(prev => ({ ...prev, [activeId]: text }));
  }, [activeId]);

  function handleReset() { handleChange(EXAMPLES[activeId].source); }
  async function handleDownload(format: 'svg' | 'png') {
    if (!diagram || !canExport || isComparing) return;
    try {
      await downloadDiagram(diagram, format, `${activeId}-${view}-${theme}`);
    } catch {
      setNotice('导出失败，请尝试其他格式。');
    }
  }

  const hasEditor = isEditorOpen && !isExpanded;
  const title = EXAMPLES[activeId].name;
  const headerProps = { activeId, view, theme, canExport, isEditorOpen };
  const editorProps = { source, view, diagram, isPending, error: isComparing ? undefined : error };
  return (
    <main className={cn('studio flex h-dvh flex-col', isExpanded && 'expanded', hasEditor && 'editing')}>
      {!isExpanded && (
        <AppHeader {...headerProps} onExample={setActiveId} onView={handleView} onTheme={setTheme}
          onDownload={handleDownload} onEditor={handleEditor} />
      )}
      <div className="workspace relative flex min-h-0 flex-1">
        <div className="sidebar">
          <EditorPanel {...editorProps} key={activeId} filename={activeId}
            isChanged={source !== EXAMPLES[activeId].source} onChange={handleChange}
            onReset={handleReset} onClose={handleEditor} />
        </div>
        {isComparing ? (
          <ComparisonView results={results} title={title} onSelect={handleView} />
        ) : (
          <SinglePreview result={current} title={title} notice={notice} isExpanded={isExpanded}
            isEditorOpen={isEditorOpen} onEditor={handleEditor} onExpand={handleExpand} />
        )}
      </div>
    </main>
  );
}
