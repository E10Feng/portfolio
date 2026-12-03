export type Point = [number, number];

export const ISO = { S: 30, OX: 500, OY: 240, VIEW_W: 1000, VIEW_H: 820 } as const;

/** Project isometric grid coords (x, y, z) to SVG screen coords. */
export function project(x: number, y: number, z = 0): Point {
  return [
    ISO.OX + (x - y) * 0.866 * ISO.S,
    ISO.OY + (x + y) * 0.5 * ISO.S - z * ISO.S,
  ];
}

export function ellipseRadii(r: number): { rx: number; ry: number } {
  return { rx: r * ISO.S * 1.2247, ry: r * ISO.S * 0.7071 };
}

export function pointsAttr(points: Point[]): string {
  return points.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
}
