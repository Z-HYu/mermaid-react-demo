import { useLayoutEffect, useRef, type RefObject } from 'react';
import { svgBlob } from './export-diagram';
import type { Diagram } from './render-flowchart';

interface DiagramImageProps {
  diagram: Diagram;
  alt: string;
  imageRef?: RefObject<HTMLImageElement | null>;
  className?: string;
}

export function DiagramImage({ diagram, alt, imageRef, className }: DiagramImageProps) {
  const ownRef = useRef<HTMLImageElement>(null);
  const ref = imageRef ?? ownRef;
  useLayoutEffect(() => {
    const image = ref.current;
    if (!image) return;
    const url = URL.createObjectURL(svgBlob(diagram));
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [diagram, ref]);

  return <img ref={ref} alt={alt} draggable={false} className={className} />;
}
