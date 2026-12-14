export interface PngExportOptions {
  scale: 1 | 2 | 3;
  filename: string;
  backgroundColor?: string | null;
}

async function svgToPngBlob(svgElement: SVGSVGElement, options: PngExportOptions): Promise<Blob> {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;

  const viewBox = svgElement.viewBox.baseVal;
  const width = viewBox && viewBox.width > 0 ? viewBox.width : svgElement.clientWidth || 1080;
  const height = viewBox && viewBox.height > 0 ? viewBox.height : svgElement.clientHeight || 620;

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to rasterize SVG chart for PNG export.'));
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * options.scale);
    canvas.height = Math.round(height * options.scale);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable.');
    }

    ctx.scale(options.scale, options.scale);

    if (options.backgroundColor) {
      ctx.fillStyle = options.backgroundColor;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG image.'));
      }, 'image/png');
    });

    return pngBlob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadSvgAsPng(
  svgElement: SVGSVGElement,
  options: PngExportOptions
): Promise<void> {
  const blob = await svgToPngBlob(svgElement, options);
  const downloadUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName = options.filename
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'waterfall-chart';

  anchor.href = downloadUrl;
  anchor.download = `${safeName}.png`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
}

export async function copySvgAsPngToClipboard(
  svgElement: SVGSVGElement,
  options: Omit<PngExportOptions, 'filename'>
): Promise<void> {
  if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
    throw new Error('Image clipboard copy is not supported in this browser.');
  }
  const blob = await svgToPngBlob(svgElement, { ...options, filename: 'chart' });
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}
