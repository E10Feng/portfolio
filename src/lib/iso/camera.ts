import type { Point } from "./project";

export interface BBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Camera {
  tx: number;
  ty: number;
  k: number;
}

export const IDENTITY_CAMERA: Camera = { tx: 0, ty: 0, k: 1 };

export function fitCamera(
  bbox: BBox,
  opts: { target: Point; maxScale: number; maxW: number; maxH: number },
): Camera {
  const k = Math.min(opts.maxScale, opts.maxH / bbox.height, opts.maxW / bbox.width);
  return {
    k,
    tx: opts.target[0] - (bbox.x + bbox.width / 2) * k,
    ty: opts.target[1] - (bbox.y + bbox.height / 2) * k,
  };
}

export function cameraTransform(c: Camera): string {
  return `translate(${c.tx}px, ${c.ty}px) scale(${c.k})`;
}
