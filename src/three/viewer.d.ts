export interface Stage {
  canvas: HTMLCanvasElement;
  resize(width: number, height: number): void;
  /** angle in radians, 0 = the opening view */
  draw(angle: number): void;
  dispose(): void;
}
export function createStage(host: HTMLElement, options?: { keep?: boolean; pixels?: number; shadows?: number }): Stage;
