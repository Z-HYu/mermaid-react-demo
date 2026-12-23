import type { Diagram } from '../renderer/render-flowchart';
import { DiagramImage } from '../renderer/diagram-image';
import { useViewport } from './use-viewport';

interface DiagramViewProps {
  diagram: Diagram;
  title: string;
  isComparison?: boolean;
}

export function DiagramView({ diagram, title, isComparison = false }: DiagramViewProps) {
  const {
    areaRef, imageRef, view, zoom, handleFit, handlePointerDown,
    handlePointerMove, handlePointerEnd, handleKeyDown,
  } = useViewport(diagram.width, diagram.height, isComparison);

  function handleZoomIn() { zoom(1.2); }
  function handleZoomOut() { zoom(1 / 1.2); }
  function handleActualSize() { zoom(1 / view.scale); }

  return (
    <>
      <div
        className="canvas relative min-h-0 flex-1 touch-none select-none overflow-hidden"
        ref={areaRef}
        role="region"
        aria-label="流程图画布，方向键平移，加减键缩放，0 键适应窗口"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        onKeyDown={handleKeyDown}
        onDoubleClick={handleFit}
      >
        <DiagramImage
          diagram={diagram}
          imageRef={imageRef}
          alt={title}
          className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
        />
      </div>
      <div className="zoom-bar flex items-center" role="group" aria-label="缩放">
        <button aria-label="缩小" onClick={handleZoomOut}>−</button>
        <button className="zoom-value" title="原始尺寸" onClick={handleActualSize}>
          {Math.round(view.scale * 100)}%
        </button>
        <button aria-label="放大" onClick={handleZoomIn}>+</button>
        <button className="zoom-fit" title="适应窗口 (0)" onClick={handleFit}>适应</button>
      </div>
    </>
  );
}
