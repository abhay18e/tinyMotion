import { ask } from '../ai.js';
import type { Scene, CanvasConfig, ObjectMeta } from '../types.js';

interface LayoutInput {
  name: string;
  bbox: { width: number; height: number };
  z: number;
}

interface LayoutPosition {
  name: string;
  x: number;
  y: number;
}

export async function layout(
  scene: Scene,
  canvas: CanvasConfig,
  objects: LayoutInput[]
): Promise<LayoutPosition[]> {
  const objectList = objects.map(o => 
    `- "${o.name}" (${o.bbox.width}x${o.bbox.height}px, z:${o.z})`
  ).join('\n');

  const system = `You are a scene layout specialist. Given a scene description, canvas size, and list of objects with their sizes, determine the best x,y position for each object.

CANVAS: ${canvas.width}x${canvas.height}px (${canvas.orientation})

OBJECTS:
${objectList}

RULES:
1. Position objects to create a visually coherent scene
2. Main subjects should be prominent (larger, near center)
3. Related objects should be near each other (e.g., dog near frisbee)
4. Consider z-index: lower z = further back, higher z = in front
5. Keep objects within canvas bounds (0,0 is top-left)
6. Account for object sizes when positioning to avoid unwanted overlaps
7. Use the full canvas space - don't cluster everything in the center

OUTPUT format - JSON array ONLY:
[
  { "name": "object_name", "x": 123, "y": 456 }
]

Output ONLY the JSON array, nothing else.`;

  const result = await ask(system, `Scene: ${scene}`);

  const match = result.match(/\[[\s\S]*\]/);
  if (!match) throw new Error(`Failed to parse layout: ${result}`);

  const positions: LayoutPosition[] = JSON.parse(match[0]);
  return positions;
}
