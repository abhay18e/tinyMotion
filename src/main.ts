import { writeFile, mkdir } from 'fs/promises';
import { imagine } from './agents/imagine.js';
import { plan } from './agents/plan.js';
import { layout } from './agents/layout.js';
import { artist } from './agents/artist.js';
import { compose } from './agents/compose.js';
import type { CanvasConfig, ObjectMeta, PositionedElement } from './types.js';

function sanitize(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function isBackground(name: string): boolean {
  return /background|backdrop|sky|wall|floor/.test(name.toLowerCase());
}

function wrapSvg(content: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">${content}</svg>`;
}

async function main() {
  await mkdir('output', { recursive: true });

  // Step 1: Imagine
  console.log('1. Imagining scene...');
  const scene = await imagine('A cat sitting on a windowsill');
  console.log('   Scene:', scene);

  // Step 2: Plan (returns positions for Plan A)
  console.log('2. Planning objects (Plan A - includes positions)...');
  const planResult = await plan(scene);
  console.log('   Canvas:', planResult.canvas);

  const foreground = planResult.objects.filter(obj => !isBackground(obj.name));
  const backgrounds = planResult.objects.filter(obj => isBackground(obj.name));
  if (backgrounds.length) console.log('   Filtered backgrounds:', backgrounds.map(b => b.name));
  console.log('   Objects (Plan A):', foreground.map(o => 
    `${o.name} [z:${o.z}] (${o.bbox.width}x${o.bbox.height}) @ (${o.x},${o.y})`
  ));

  // Step 3: Artist (parallel)
  console.log('3. Drawing objects in parallel...');
  const svgs = await Promise.all(foreground.map(obj => artist(obj.name)));

  // Save individual SVGs
  console.log('   Saving individual SVGs...');
  for (let i = 0; i < foreground.length; i++) {
    const name = sanitize(foreground[i].name);
    await writeFile(`output/${name}.svg`, wrapSvg(svgs[i]));
    console.log(`   - ${name}.svg`);
  }

  // === PLAN A: Use positions from plan agent ===
  console.log('\n=== PLAN A: Positions from Plan agent ===');
  const positionedA: PositionedElement[] = svgs.map((svg, i) => ({
    svg,
    meta: foreground[i]
  }));

  const finalSvgA = compose(planResult.canvas, positionedA);
  await writeFile('output/finalA.svg', finalSvgA);
  console.log('   Saved: output/finalA.svg');

  // === PLAN B: Use layout agent for positions ===
  console.log('\n=== PLAN B: Positions from Layout agent ===');
  const layoutPositions = await layout(
    scene,
    planResult.canvas,
    foreground.map(obj => ({ name: obj.name, bbox: obj.bbox, z: obj.z }))
  );
  console.log('   Layout positions:', layoutPositions);

  // Merge layout positions with object metadata
  const objectsWithLayout = foreground.map(obj => {
    const pos = layoutPositions.find(p => p.name === obj.name);
    return {
      ...obj,
      x: pos?.x ?? 400,
      y: pos?.y ?? 300
    };
  });

  const positionedB: PositionedElement[] = svgs.map((svg, i) => ({
    svg,
    meta: objectsWithLayout[i]
  }));

  const finalSvgB = compose(planResult.canvas, positionedB);
  await writeFile('output/finalB.svg', finalSvgB);
  console.log('   Saved: output/finalB.svg');

  console.log('\nDone! Compare output/finalA.svg vs output/finalB.svg');
}

main().catch(console.error);
