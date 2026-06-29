import type { CanvasConfig, PositionedElement, SVGContent } from '../types.js';

export function compose(canvas: CanvasConfig, elements: PositionedElement[]): string {
  // Sort by z-index (back to front)
  const sorted = [...elements].sort((a, b) => a.meta.z - b.meta.z);

  const svgElements: string[] = [];

  for (const el of sorted) {
    // Use x,y positions from meta (Plan A or Layout agent)
    const x = el.meta.x ?? 400;
    const y = el.meta.y ?? 300;

    svgElements.push(
      `  <g transform="translate(${x}, ${y})">${el.svg}</g>`
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvas.width} ${canvas.height}" width="${canvas.width}" height="${canvas.height}">
  <rect width="100%" height="100%" fill="#f0f0f0"/>
${svgElements.join('\n')}
</svg>`;
}
