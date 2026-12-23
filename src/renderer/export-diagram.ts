import type { Diagram } from './render-flowchart';

export function svgBlob(diagram: Diagram) {
  return new Blob([diagram.svg], { type: 'image/svg+xml;charset=utf-8' });
}

async function pngBlob(diagram: Diagram) {
  const url = URL.createObjectURL(svgBlob(diagram));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { width, height, surface } = diagram;
    const scale = Math.min(2, 8192 / width, 8192 / height, Math.sqrt(16_000_000 / (width * height)));
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('当前浏览器无法导出 PNG');
    context.fillStyle = surface;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error('PNG 编码失败'));
      });
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadDiagram(diagram: Diagram, format: 'svg' | 'png', name: string) {
  const blob = format === 'svg' ? svgBlob(diagram) : await pngBlob(diagram);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name}.${format}`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 5_000);
}
