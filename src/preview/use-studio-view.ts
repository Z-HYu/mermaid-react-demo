import { useEffect, useState } from 'react';
import { getInitialView, type StudioView } from './render-modes';

const COMPACT_SCREEN = window.matchMedia('(max-width: 840px)');

export function useStudioView() {
  const [view, setView] = useState(() => getInitialView(window.location.search));
  const isComparing = view === 'compare';
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(!isComparing && !COMPACT_SCREEN.matches);

  useEffect(() => {
    function handleResize() { setIsEditorOpen(!isComparing && !COMPACT_SCREEN.matches); }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsExpanded(false);
    }
    COMPACT_SCREEN.addEventListener('change', handleResize);
    window.addEventListener('keydown', handleEscape);
    return () => {
      COMPACT_SCREEN.removeEventListener('change', handleResize);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isComparing]);

  function handleView(next: StudioView) {
    if (next === view) return;
    const url = new URL(window.location.href);
    url.searchParams.set('view', next);
    if (url.protocol !== 'file:') window.history.replaceState(null, '', url);
    if (next === 'compare') setIsEditorOpen(false);
    else if (isComparing) setIsEditorOpen(!COMPACT_SCREEN.matches);
    setIsExpanded(false);
    setView(next);
  }

  function handleEditor() { setIsEditorOpen(open => !open); }
  function handleExpand() { setIsExpanded(open => !open); }
  return { view, isComparing, isExpanded, isEditorOpen, handleEditor, handleExpand, handleView };
}
