import { ask } from '../ai.js';
import type { Scene } from '../types.js';

export async function imagine(prompt: string): Promise<Scene> {
  const system = `You are a creative director. Given a user's idea, write a vivid scene description 
  for an SVG animation. Be descriptive about positions, colors, and actions. 
  Keep it to 2-3 sentences. Output ONLY the scene description, nothing else.`;

  return ask(system, prompt);
}
