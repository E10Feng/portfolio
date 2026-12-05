import { pointsAttr, project as P } from "@/lib/iso";
import { Bracket, IsoBox, Tendril } from "./primitives";
import { NightOnly } from "./Mutation";
import { Hotspot } from "./Hotspot";

const WATER = pointsAttr([P(8.2, 8.7, 0.03), P(12.6, 8.7, 0.03), P(12.6, 10.7, 0.03), P(8.2, 10.7, 0.03)]);
const ALGAE = pointsAttr([P(8.2, 8.7, 0.035), P(12.6, 8.7, 0.035), P(12.6, 10.7, 0.035), P(8.2, 10.7, 0.035)]);
const POSTS: [number, number][] = [[11.4, 8.5], [12.8, 8.5], [11.4, 10.9], [12.8, 10.9]];
const SWIM_A = P(8.45, 9.45, 0.05);
const SWIM_B = P(12.35, 9.45, 0.05);

/** ABOUT: a four-lane pool under a solar canopy, with a swimmer doing laps. */
export function LapPool({ interactive = true }: { interactive?: boolean }) {
  return (
    <Hotspot section="about" interactive={interactive}>
      <polygon points={pointsAttr([P(7.9, 8.4, 0.02), P(12.9, 8.4, 0.02), P(12.9, 11.0, 0.02), P(7.9, 11.0, 0.02)])} fill="url(#stone)" />
      <polygon points={WATER} fill="url(#water)" />
      <g stroke="rgba(255,255,255,.9)" strokeWidth={2} strokeDasharray="3 4">
        {[9.2, 9.7, 10.2].map((y) => {
          const a = P(8.2, y, 0.04);
          const b = P(12.6, y, 0.04);
          return <line key={y} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
        })}
      </g>
      <g stroke="rgba(255,255,255,.55)" strokeWidth={2} fill="none">
        {[8.95, 9.45, 9.95, 10.45].map((y) => {
          const a = P(8.3, y, 0.04);
          const b = P(12.5, y, 0.04);
          return (
            <line key={y} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="shimmer" style={{ animationDelay: `${-y}s` }} />
          );
        })}
      </g>
      {/* starting blocks */}
      {[9.0, 9.5, 10.0, 10.5].map((y) => (
        <IsoBox key={y} x={7.95} y={y - 0.14} z={0} w={0.3} d={0.28} h={0.3} left="var(--stone2)" right="var(--stone2)" top="var(--accent)" />
      ))}
      {/* solar canopy over the far end */}
      {POSTS.map(([x, y], i) => {
        const a = P(x, y, 0);
        const b = P(x, y, 2.4);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--stone2)" strokeWidth={3} />;
      })}
      <polygon
        points={pointsAttr([P(11.2, 8.3, 2.7), P(13.0, 8.3, 2.3), P(13.0, 11.1, 2.3), P(11.2, 11.1, 2.7)])}
        fill="url(#solar)"
        stroke="var(--edge)"
        strokeWidth={1}
      />
      <g stroke="rgba(255,255,255,.35)" strokeWidth={1}>
        {[9.0, 9.7, 10.4].map((y) => {
          const a = P(11.2, y, 2.7);
          const b = P(13.0, y, 2.3);
          return <line key={y} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
        })}
      </g>

      {/* night: bioluminescent algae, ripples, a tendril up a canopy post */}
      <NightOnly delay={0.25}>
        <polygon points={ALGAE} fill="#3EF2E0" opacity={0.3} className="glowc" />
        {([[9.6, 9.9, 0], [11.4, 9.2, -1.6]] as const).map(([x, y, d]) => {
          const c = P(x, y, 0.04);
          return (
            <ellipse
              key={x}
              cx={c[0]}
              cy={c[1]}
              rx={20}
              ry={11}
              fill="none"
              stroke="#B8FFF6"
              strokeWidth={1.4}
              className="ripple"
              style={{ animationDelay: `${d}s` }}
            />
          );
        })}
        <Tendril width={3.5} points={[P(11.4, 10.9, 0), P(11.4, 10.9, 1.2), P(11.3, 10.5, 2.0), P(11.25, 9.8, 2.66)]} />
        <Bracket at={P(12.8, 10.9, 1.5)} w={8} h={3.5} />
      </NightOnly>

      {/* swimmer (both themes) */}
      <g data-camera-ignore="">
        <ellipse cx={0} cy={0} rx={9} ry={3} fill="#fff" opacity={0.6} className="glowc" />
        <circle cx={0} cy={-2} r={3.4} fill="var(--accent)" />
        <animateMotion
          dur="7s"
          repeatCount="indefinite"
          path={`M${SWIM_A[0]} ${SWIM_A[1]} L${SWIM_B[0]} ${SWIM_B[1]} L${SWIM_A[0]} ${SWIM_A[1]}`}
          keyPoints="0;1;0"
          keyTimes="0;.5;1"
          calcMode="linear"
        />
      </g>
    </Hotspot>
  );
}
