import { Fragment } from "react";
import { ellipseRadii, pointsAttr, project as P, type Point } from "@/lib/iso";
import { FaceL, IsoBox, Bloom, Shroom, Tendril, Tree } from "./primitives";
import { NightOnly } from "./Mutation";

/** [start, length, bend] for the hanging roots (mockup 263–265). */
const ROOTS: [Point, number, number][] = [
  [P(7, 13.5, -4), 70, -12],
  [P(10, 10, -7.5), 90, 10],
  [P(12, 7, -5), 60, 18],
  [P(5, 13.4, -4.6), 46, -6],
  [P(13.2, 3.5, -4.6), 50, 14],
];

/** Night: thick glowing tendrils from the underside (mockup 413–414). */
const NIGHT_ROOTS: [Point, number, number][] = [
  [P(4, 13, -5), 120, -22],
  [P(10, 10, -7.5), 140, 16],
  [P(13, 4, -5), 110, 26],
];

/** Sap drips: points on the soil lip with drip length (mockup 405–406). */
const SAP: [Point, number][] = [
  ...([[2.5, 38], [5.8, 22], [8.6, 30], [12.6, 18]] as const).map(([x, l]): [Point, number] => [P(x, 14, -0.35), l]),
  ...([[2.4, 26], [5.6, 34], [9.2, 20]] as const).map(([y, l]): [Point, number] => [P(14, y, -0.35), l]),
];

const BLOOMS: [number, number][] = [
  [5.6, 5.3], [8.3, 5.7], [2.3, 8.0], [9.1, 12.9], [5.3, 8.6], [11.7, 6.1], [1.8, 2.8], [13.1, 11.6],
];

const TREES: [number, number, number][] = [
  [1.3, 1.4, 1.1], [6.2, 1.0, 0.9], [1.0, 6.4, 1],
  [13.0, 6.8, 0.9], [6.6, 13.0, 0.9], [1.2, 13.0, 1],
];

const path = { fill: "var(--path)", opacity: 0.85 };

/** Non-interactive terrain: rock underside, soil, grass, paths, stream, waterfall, trees. */
export function Island() {
  const plaza = P(7, 7);
  const plazaR = ellipseRadii(1.7);
  return (
    <g aria-hidden="true">
      {/* underside rock */}
      <polygon points={pointsAttr([P(0, 14, -2), P(14, 14, -2), P(10, 10, -7.5), P(4, 13, -5)])} fill="url(#rockL)" />
      <polygon points={pointsAttr([P(14, 14, -2), P(14, 0, -2), P(13, 4, -5), P(10, 10, -7.5)])} fill="url(#rockR)" />
      <g className="glowr" fill="none" stroke="var(--root)" strokeWidth={2.2} strokeLinecap="round" opacity={0.9}>
        {ROOTS.map(([p, len, bend], i) => (
          <path key={i} d={`M${p[0]} ${p[1]} q ${bend} ${len * 0.5} ${bend * 0.4} ${len}`} />
        ))}
      </g>
      <IsoBox x={0} y={0} z={-2} w={14} d={14} h={1.65} left="url(#soilL)" right="url(#soilR)" />
      <IsoBox x={0} y={0} z={-0.35} w={14} d={14} h={0.35} left="url(#lipL)" right="url(#lipR)" top="url(#grass)" />
      {[-1, -1.5].map((z) => (
        <polyline
          key={z}
          points={pointsAttr([P(0, 14, z), P(14, 14, z), P(14, 0, z)])}
          fill="none"
          stroke="rgba(0,0,0,.08)"
          strokeWidth={2}
        />
      ))}
      {/* paths + plaza */}
      <polygon points={pointsAttr([P(6.4, 2.6, 0.01), P(7.6, 2.6, 0.01), P(7.6, 13.4, 0.01), P(6.4, 13.4, 0.01)])} {...path} />
      <polygon points={pointsAttr([P(2.6, 6.4, 0.01), P(13.4, 6.4, 0.01), P(13.4, 7.6, 0.01), P(2.6, 7.6, 0.01)])} {...path} />
      <ellipse cx={plaza[0]} cy={plaza[1]} rx={plazaR.rx} ry={plazaR.ry} fill="var(--path)" />
      {/* stream + waterfall over the front-left face (y = 14) */}
      <polygon points={pointsAttr([P(10.0, 11.0, 0.02), P(10.8, 11.0, 0.02), P(11.2, 14, 0.02), P(10.4, 14, 0.02)])} fill="url(#water)" />
      <FaceL x0={10.4} x1={11.2} y={14} z0={-2} z1={0} fill="url(#water)" />
      <polygon points={pointsAttr([P(10.4, 14, -2), P(11.2, 14, -2), P(11.4, 14.2, -6.5), P(10.2, 14.2, -6.5)])} fill="url(#fallG)" />
      <g stroke="rgba(255,255,255,.75)" strokeWidth={1.5}>
        {[10.6, 10.9].map((x) => {
          const a = P(x, 14, 0);
          const b = P(x, 14.2, -5.5);
          return <line key={x} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="fall" />;
        })}
      </g>
      {TREES.map(([x, y, s], i) => (
        <Tree key={i} x={x} y={y} s={s} />
      ))}

      {/* ---------- night: sap, blooms, fungal trees, tendrils ---------- */}
      <NightOnly delay={0.05}>
        {SAP.map(([p, len], i) => (
          <Fragment key={i}>
            <path d={`M${p[0]} ${p[1]} L${p[0]} ${p[1] + len}`} stroke="#FFB13B" strokeWidth={3.2} strokeLinecap="round" className="sap" />
            <circle cx={p[0]} cy={p[1] + len + 3} r={3} fill="#FFB13B" className="sap drip" style={{ animationDelay: `${-(len % 3)}s` }} />
          </Fragment>
        ))}
      </NightOnly>
      <NightOnly delay={0.2}>
        {BLOOMS.map(([x, y], i) => (
          <Bloom key={i} x={x} y={y} z={0} s={0.8 + (i % 3) * 0.2} />
        ))}
      </NightOnly>
      <NightOnly delay={0.1}>
        <Shroom x={8.0} y={0.7} s={2.6} />
        <Shroom x={0.8} y={4.1} s={2.2} />
        <Shroom x={13.3} y={5.4} s={2.0} />
        <Shroom x={4.6} y={13.4} s={1.8} />
      </NightOnly>
      <NightOnly delay={0.15}>
        {NIGHT_ROOTS.map(([p, len, bend], i) => (
          <Tendril
            key={i}
            width={4}
            points={[
              p,
              [p[0] + bend * 0.3, p[1] + len * 0.35],
              [p[0] + bend, p[1] + len * 0.7],
              [p[0] + bend * 0.6, p[1] + len],
            ]}
          />
        ))}
      </NightOnly>
    </g>
  );
}
