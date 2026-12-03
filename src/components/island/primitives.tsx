import {
  boxFaces,
  cylinderSidePath,
  cylinderTop,
  domePath,
  pointsAttr,
  project,
  smoothPath,
  type Point,
} from "@/lib/iso";

type Cls = { className?: string };

export function IsoBox({
  x, y, z, w, d, h, left, right, top, topEdge, className,
}: { x: number; y: number; z: number; w: number; d: number; h: number; left: string; right: string; top?: string; topEdge?: string } & Cls) {
  const f = boxFaces(x, y, z, w, d, h);
  return (
    <g className={className}>
      <polygon points={pointsAttr(f.left)} fill={left} />
      <polygon points={pointsAttr(f.right)} fill={right} />
      {top && (
        <polygon
          points={pointsAttr(f.top)}
          fill={top}
          {...(topEdge ? { stroke: topEdge, strokeWidth: 1 } : {})}
        />
      )}
    </g>
  );
}

export function IsoCylinder({
  x, y, z, r, h, side, top, edge, className,
}: { x: number; y: number; z: number; r: number; h: number; side: string; top: string; edge?: string } & Cls) {
  const t = cylinderTop(x, y, z, r, h);
  return (
    <g className={className}>
      <path d={cylinderSidePath(x, y, z, r, h)} fill={side} />
      <ellipse
        cx={t.cx}
        cy={t.cy}
        rx={t.rx}
        ry={t.ry}
        fill={top}
        {...(edge ? { stroke: edge, strokeWidth: 1.2 } : {})}
      />
    </g>
  );
}

export function IsoDome({
  x, y, z, r, dh, fill, className,
}: { x: number; y: number; z: number; r: number; dh: number; fill: string } & Cls) {
  return <path d={domePath(x, y, z, r, dh)} fill={fill} className={className} />;
}

export function FaceL({
  x0, x1, y, z0, z1, fill, className,
}: { x0: number; x1: number; y: number; z0: number; z1: number; fill: string } & Cls) {
  const pts: Point[] = [project(x0, y, z0), project(x1, y, z0), project(x1, y, z1), project(x0, y, z1)];
  return <polygon points={pointsAttr(pts)} fill={fill} className={className} />;
}

export function FaceR({
  x, y0, y1, z0, z1, fill, className,
}: { x: number; y0: number; y1: number; z0: number; z1: number; fill: string } & Cls) {
  const pts: Point[] = [project(x, y1, z0), project(x, y0, z0), project(x, y0, z1), project(x, y1, z1)];
  return <polygon points={pointsAttr(pts)} fill={fill} className={className} />;
}

export function Bush({ x, y, z, s = 1 }: { x: number; y: number; z: number; s?: number }) {
  const c = project(x, y, z);
  return (
    <>
      {([[-9, -4, 10], [8, -3, 9], [0, -12, 11]] as const).map(([dx, dy, r], i) => (
        <circle key={i} cx={c[0] + dx * s} cy={c[1] + dy * s} r={r * s} fill="url(#leaf)" />
      ))}
    </>
  );
}

export function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const c = project(x, y, 0.9 * s);
  return (
    <>
      <IsoCylinder x={x} y={y} z={0} r={0.14 * s} h={0.9 * s} side="url(#trunk)" top="var(--trunk)" />
      {([[-11, -6, 14], [12, -4, 13], [0, -20, 16], [2, -6, 15]] as const).map(([dx, dy, r], i) => (
        <circle key={i} cx={c[0] + dx * s} cy={c[1] + dy * s} r={r * s} fill="url(#leaf)" />
      ))}
    </>
  );
}

export function Shroom({
  x, y, s, z = 0, className = "glowc",
}: { x: number; y: number; s: number; z?: number } & Cls) {
  return (
    <>
      <IsoCylinder x={x} y={y} z={z} r={0.13 * s} h={0.55 * s} side="url(#stalk)" top="var(--stalk1)" />
      <IsoDome x={x} y={y} z={z + 0.5 * s} r={0.4 * s} dh={0.28 * s} fill="url(#cap)" className={className} />
    </>
  );
}

export function Bracket({ at, w, h }: { at: Point; w: number; h: number }) {
  const [x, y] = at;
  return (
    <>
      <path
        d={`M${x - w} ${y} Q${x} ${y - h * 1.9} ${x + w} ${y} Q${x} ${y + h * 0.7} ${x - w} ${y}Z`}
        fill="url(#cap)"
        className="glowc"
      />
      <path
        d={`M${x - w * 0.7} ${y + 1} Q${x} ${y + h * 0.5} ${x + w * 0.7} ${y + 1}`}
        stroke="var(--cap2)"
        strokeWidth={1}
        fill="none"
      />
    </>
  );
}

export function Bloom({ x, y, z = 0, s = 1 }: { x: number; y: number; z?: number; s?: number }) {
  const c = project(x, y, z);
  return (
    <>
      <path d={`M${c[0]} ${c[1]} q-3 -9 1 -${17 * s}`} stroke="var(--leaf1)" strokeWidth={2} fill="none" />
      <g className="bloomg">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <ellipse
              key={i}
              cx={c[0] + 1 + Math.cos(a) * 5 * s}
              cy={c[1] - 17 * s + Math.sin(a) * 3.2 * s}
              rx={4.2 * s}
              ry={2.8 * s}
              fill="#FF3B5C"
            />
          );
        })}
        <circle cx={c[0] + 1} cy={c[1] - 17 * s} r={2.4 * s} fill="#FFD36B" />
      </g>
    </>
  );
}

export function Tendril({ points, width = 5 }: { points: Point[]; width?: number }) {
  const d = smoothPath(points);
  return (
    <>
      <path d={d} stroke="#3B1E4F" strokeWidth={width} fill="none" strokeLinecap="round" />
      <path
        d={d}
        stroke="var(--root)"
        strokeWidth={1.4}
        fill="none"
        strokeLinecap="round"
        strokeDasharray="2 7"
        className="glowr"
      />
    </>
  );
}

export function NeonText({
  text, x, y, z, color, size = 10, face = "L",
}: { text: string; x: number; y: number; z: number; color: string; size?: number; face?: "L" | "R" }) {
  const o = project(x, y, z);
  const m = face === "L" ? `matrix(.866 .5 0 1 ${o[0]} ${o[1]})` : `matrix(.866 -.5 0 1 ${o[0]} ${o[1]})`;
  return (
    <text
      transform={m}
      fill="#fff"
      fontSize={size}
      fontWeight={500}
      letterSpacing={1.5}
      className="glown neonflick"
      style={{ "--n": color, fontFamily: "var(--font-plex), ui-monospace, monospace" } as React.CSSProperties}
    >
      {text}
    </text>
  );
}
