import { Fragment, type CSSProperties } from "react";
import { project as P } from "@/lib/iso";
import { FaceL, IsoCylinder, IsoDome, Shroom } from "./primitives";
import { NightOnly } from "./Mutation";
import { Hotspot } from "./Hotspot";

const CAP = P(3.3, 10.3, 2.7);
const WINDOW = P(3.3, 11.0, 1.7);
const POLE = P(5.2, 11.6, 0);

const SPOTS: [number, number, number][] = [[-30, -14, 7], [8, -24, 9], [34, -8, 6], [-6, -4, 5], [18, 4, 4]];
const LANTERNS: [number, number][] = [[-50, 6], [-18, 20], [24, 18], [52, 4]];
const BANNERS: [number, number, string, string][] = [
  [-70, -2, "#8CFF6A", "SPORE·NET"],
  [-32, 17, "#FF4FA3", "NOTES"],
  [36, 15, "#FFB13B", "THINK·GROW"],
];
const SPORE_COLORS = ["#6FFFF0", "#FF4FA3", "#B8FF4A"];

const neon = (c: string, extra: CSSProperties = {}) => ({ "--n": c, ...extra }) as CSSProperties;

/** WRITING: a giant mushroom library with hanging lanterns and a pennant. */
export function SporeLibrary({ interactive = true }: { interactive?: boolean }) {
  return (
    <Hotspot section="writing" interactive={interactive}>
      <IsoCylinder x={3.3} y={10.3} z={0} r={0.7} h={2.9} side="url(#stalk)" top="var(--stalk1)" />
      <FaceL x0={3.0} x1={3.6} y={11.0} z0={0} z1={1.0} fill="var(--trunk)" />
      <circle cx={WINDOW[0]} cy={WINDOW[1]} r={6} fill="var(--win)" className="gloww" />
      <IsoDome x={3.3} y={10.3} z={2.7} r={2.2} dh={1.05} fill="url(#cap)" className="glowc" />
      {SPOTS.map(([dx, dy, r], i) => (
        <ellipse key={i} cx={CAP[0] + dx} cy={CAP[1] + dy} rx={r} ry={r * 0.6} fill="var(--stalk1)" opacity={0.9} />
      ))}
      {/* lanterns hanging from the rim */}
      {LANTERNS.map(([dx, dy], i) => (
        <Fragment key={i}>
          <line x1={CAP[0] + dx} y1={CAP[1] + dy - 6} x2={CAP[0] + dx} y2={CAP[1] + dy + 12} stroke="var(--ink-dim)" strokeWidth={1} />
          <rect x={CAP[0] + dx - 4} y={CAP[1] + dy + 12} width={8} height={11} rx={3} fill="var(--win)" className="gloww" />
        </Fragment>
      ))}
      {/* pennant on a pole (posts) */}
      <line x1={POLE[0]} y1={POLE[1]} x2={POLE[0]} y2={POLE[1] - 66} stroke="var(--trunk)" strokeWidth={3} />
      <path d={`M${POLE[0]} ${POLE[1] - 64} h28 v38 l-14 -8 l-14 8z`} fill="var(--accent)" className="glowy" />
      <Shroom x={1.6} y={11.6} s={1} />
      <Shroom x={4.8} y={12.6} s={0.8} />
      <Shroom x={1.4} y={9.2} s={0.7} />

      {/* night: neon banners hang from the cap */}
      <NightOnly delay={0.3}>
        {BANNERS.map(([dx, dy, col, txt]) => {
          const x = CAP[0] + dx;
          const y = CAP[1] + dy;
          const h = txt.length * 5.6 + 12;
          return (
            <Fragment key={txt}>
              <line x1={x + 6} y1={y - 6} x2={x + 6} y2={y} stroke="var(--ink-dim)" strokeWidth={1} />
              <rect x={x} y={y} width={13} height={h} rx={2} fill="rgba(6,8,18,.92)" stroke={col} strokeWidth={1.5} className="glown" style={neon(col)} />
              <text
                x={0}
                y={0}
                transform={`translate(${x + 3.6} ${y + 6}) rotate(90)`}
                fill="#fff"
                fontSize={8}
                fontWeight={500}
                letterSpacing={1}
                className="glown neonflick"
                style={neon(col, { fontFamily: "var(--font-plex), ui-monospace, monospace" })}
              >
                {txt}
              </text>
            </Fragment>
          );
        })}
      </NightOnly>
      {/* night: spores drift up off the cap */}
      <NightOnly delay={0.35}>
        {Array.from({ length: 12 }, (_, i) => {
          const c = SPORE_COLORS[i % 3];
          return (
            <circle
              key={i}
              cx={CAP[0] - 60 + ((i * 37) % 120)}
              cy={CAP[1] - 30 - ((i * 13) % 30)}
              r={1.6 + (i % 3) * 0.6}
              fill={c}
              className="spore glown"
              style={neon(c, { animationDelay: `${(-i * 0.41).toFixed(2)}s` })}
            />
          );
        })}
      </NightOnly>
    </Hotspot>
  );
}
