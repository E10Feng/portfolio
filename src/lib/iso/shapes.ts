import { ISO, ellipseRadii, project, type Point } from "./project";

export interface BoxFaces {
  left: Point[];
  right: Point[];
  top: Point[];
}

export function boxFaces(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
): BoxFaces {
  const A = project(x, y + d, z);
  const B = project(x + w, y + d, z);
  const C = project(x + w, y, z);
  const A2 = project(x, y + d, z + h);
  const B2 = project(x + w, y + d, z + h);
  const C2 = project(x + w, y, z + h);
  const D2 = project(x, y, z + h);
  return { left: [A, B, B2, A2], right: [B, C, C2, B2], top: [D2, C2, B2, A2] };
}

export function cylinderSidePath(x: number, y: number, z: number, r: number, h: number): string {
  const c = project(x, y, z);
  const t = project(x, y, z + h);
  const { rx, ry } = ellipseRadii(r);
  return `M${c[0] - rx} ${c[1]} A${rx} ${ry} 0 0 0 ${c[0] + rx} ${c[1]} L${t[0] + rx} ${t[1]} L${t[0] - rx} ${t[1]}Z`;
}

export function cylinderTop(
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
): { cx: number; cy: number; rx: number; ry: number } {
  const t = project(x, y, z + h);
  const { rx, ry } = ellipseRadii(r);
  return { cx: t[0], cy: t[1], rx, ry };
}

export function domePath(x: number, y: number, z: number, r: number, dh: number): string {
  const t = project(x, y, z);
  const { rx, ry } = ellipseRadii(r);
  const l = t[0] - rx;
  const rr = t[0] + rx;
  const H = dh * ISO.S;
  return `M${l} ${t[1]} C${l} ${t[1] - H * 1.35} ${rr} ${t[1] - H * 1.35} ${rr} ${t[1]} A${rx} ${ry} 0 0 1 ${l} ${t[1]}Z`;
}

/** Catmull-Rom spline through points, as cubic Bezier path data. */
export function smoothPath(a: Point[]): string {
  let d = `M${a[0][0].toFixed(1)} ${a[0][1].toFixed(1)}`;
  for (let i = 0; i < a.length - 1; i++) {
    const p0 = a[i - 1] || a[i];
    const p1 = a[i];
    const p2 = a[i + 1];
    const p3 = a[i + 2] || p2;
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}
