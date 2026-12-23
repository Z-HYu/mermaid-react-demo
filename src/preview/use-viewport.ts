import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { fitToView, zoomAt } from './viewport';

export function useViewport(width: number, height: number, isComparison: boolean) {
  const areaRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const fitScale = useRef(1);
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);

  const handleFit = useCallback(() => {
    const area = areaRef.current;
    if (!area?.clientWidth || !area.clientHeight) return;
    const next = fitToView(
      { width: area.clientWidth, height: area.clientHeight }, { width, height },
    );
    fitScale.current = next.scale;
    setView(next);
  }, [width, height]);

  const zoom = useCallback((factor: number, x = 0, y = 0) => {
    setView(old => zoomAt(old, factor, Math.min(0.1, fitScale.current), x, y));
  }, []);
  useLayoutEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    function handleWheel(event: WheelEvent) {
      if (!area) return;
      if (isComparison && !event.ctrlKey && window.matchMedia('(max-width: 840px)').matches) return;
      event.preventDefault();
      const rect = area.getBoundingClientRect();
      const speed = event.ctrlKey ? 0.012 : 0.002;
      const factor = Math.exp(-Math.max(-240, Math.min(240, event.deltaY)) * speed);
      zoom(factor, event.clientX - rect.x - rect.width / 2, event.clientY - rect.y - rect.height / 2);
    }
    handleFit();
    const observer = new ResizeObserver(handleFit);
    observer.observe(area);
    area.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      observer.disconnect();
      area.removeEventListener('wheel', handleWheel);
    };
  }, [handleFit, zoom, isComparison]);

  useLayoutEffect(() => {
    const image = imageRef.current;
    if (!image) return;
    image.style.transform = `translate(-50%, -50%) translate(${view.x}px, ${view.y}px)`;
    image.width = Math.max(1, Math.round(width * view.scale));
    image.height = Math.max(1, Math.round(height * view.scale));
  }, [view, width, height]);

  return { areaRef, imageRef, view, handleFit, zoom, ...gestures(drag, setView, zoom, handleFit) };
}

type Drag = { x: number; y: number; id: number };
type AreaEvent = PointerEvent<HTMLDivElement>;

function gestures(
  drag: React.RefObject<Drag | null>,
  setView: React.Dispatch<React.SetStateAction<ReturnType<typeof fitToView>>>,
  zoom: (factor: number) => void,
  handleFit: () => void,
) {
  function handlePointerDown(event: AreaEvent) {
    if (event.button !== 0 || !event.isPrimary) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function handlePointerMove(event: AreaEvent) {
    const start = drag.current;
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start.x = event.clientX;
    start.y = event.clientY;
    setView(old => ({ ...old, x: old.x + dx, y: old.y + dy }));
  }
  function handlePointerEnd(event: AreaEvent) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const delta = 36;
    switch (event.key) {
      case '0': handleFit(); break;
      case '+': case '=': zoom(1.2); break;
      case '-': zoom(1 / 1.2); break;
      case 'ArrowUp': setView(old => ({ ...old, y: old.y - delta })); break;
      case 'ArrowDown': setView(old => ({ ...old, y: old.y + delta })); break;
      case 'ArrowLeft': setView(old => ({ ...old, x: old.x - delta })); break;
      case 'ArrowRight': setView(old => ({ ...old, x: old.x + delta })); break;
      default: return;
    }
    event.preventDefault();
  }
  return { handlePointerDown, handlePointerMove, handlePointerEnd, handleKeyDown };
}
