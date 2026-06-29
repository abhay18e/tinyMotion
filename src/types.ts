export type Scene = string
export type SVGContent = string

export interface CanvasConfig {
  width: number;
  height: number;
  orientation: 'landscape' | 'portrait' | 'square';
}

export interface ObjectMeta {
  name: string;
  bbox: { width: number; height: number };
  z: number;
  x: number;
  y: number;
}

export interface PlanResult {
  canvas: CanvasConfig;
  objects: ObjectMeta[];
}

export interface PositionedElement {
  svg: SVGContent;
  meta: ObjectMeta;
}
