import { ask } from '../ai.js';
import type { SVGContent } from '../types.js';

export async function artist(object: string): Promise<SVGContent> {
  const system = `You are an SVG artist. Given an object name, create a simple SVG <g> group element 
  representing that object. Use basic shapes (rect, circle, ellipse, path, polygon).
  Use colors. Make it recognizable. The viewBox is 0 0 500 500.
  
  IMPORTANT: Do NOT create backgrounds, solid color fills, or full-canvas rectangles.
  Only draw the object itself. The background is handled separately.
  
  Output ONLY the SVG <g> element, nothing else.`;

  return ask(system, object);
}
