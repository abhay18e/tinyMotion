import { ask } from '../ai.js';
import type { Scene, PlanResult, ObjectMeta } from '../types.js';

export async function plan(scene: Scene): Promise<PlanResult> {
  const system = `You are a scene planner for SVG generation. Given a scene description, output a JSON object.

FORMAT - output EXACTLY this structure:
{
  "canvas": { "width": 800, "height": 600, "orientation": "landscape" },
  "objects": [
    { "name": "cat", "bbox": { "width": 160, "height": 200 }, "z": 2, "x": 300, "y": 250 }
  ]
}

RULES:
1. "canvas": Choose orientation based on scene:
   - "landscape" (width > height) for wide/group scenes
   - "portrait" (height > width) for tall/single subject
   - "square" for balanced scenes
   - Width/height: 600-1000px range

2. "objects": Array of foreground objects ONLY (no backgrounds/sky/wall/floor):
   - "name": simple object name (lowercase, underscores ok)
   - "bbox": estimated size in pixels { "width": N, "height": N }
   - "z": layer order (0=back, higher=front)
   - "x": horizontal position (0 = left edge, canvas.width = right edge)
   - "y": vertical position (0 = top edge, canvas.height = bottom edge)
   
   Position objects so they form a coherent scene:
   - Main subjects near center
   - Related objects near each other (dog near frisbee)
   - Consider overlaps (z-index determines what's on top)

3. Do NOT include any other text, just the JSON object.`;

  const result = await ask(system, scene);

  const match = result.match(/\{[\s\S]*\}/);
  if (!match) throw new Error(`Failed to parse plan: ${result}`);

  const parsed = JSON.parse(match[0]);

  const objects: ObjectMeta[] = (parsed.objects || []).map((obj: any) => ({
    name: obj.name || obj,
    bbox: obj.bbox || obj.meta?.bbox || { width: 150, height: 150 },
    z: obj.z ?? 1,
    x: obj.x ?? 400,
    y: obj.y ?? 300
  }));

  return {
    canvas: parsed.canvas || { width: 800, height: 600, orientation: 'landscape' },
    objects
  };
}
