import type { CSSProperties } from "react";
import { pointsAttr, project as P } from "@/lib/iso";
import { Bloom, Bush, FaceL, FaceR, IsoBox, IsoCylinder, NeonText, Tendril } from "./primitives";
import { NightOnly } from "./Mutation";
import { Hotspot } from "./Hotspot";

const TANKS: [number, number][] = [[13.2, 1.6], [13.2, 3.0]];
const DISH = P(11.1, 2.4, 2.3);

/** EXPERIENCE: a green-roofed lab with a satellite dish and two bioreactor tanks. */
export function FieldLab({ interactive = true }: { interactive?: boolean }) {
  return (
    <Hotspot section="experience" interactive={interactive}>
      <IsoBox x={8.6} y={1.4} z={0} w={3.6} d={2.6} h={2.3} left="url(#wallL)" right="url(#wallR)" top="url(#roof)" />
      {[0, 1, 2].map((i) => (
        <FaceL key={i} x0={9.0 + i * 1.1} x1={9.7 + i * 1.1} y={4.0} z0={0.9} z1={1.8} fill="var(--win)" className="gloww" />
      ))}
      <FaceR x={12.2} y0={1.8} y1={2.6} z0={0.9} z1={1.8} fill="var(--win)" className="gloww" />
      <FaceR x={12.2} y0={3.0} y1={3.6} z0={0} z1={1.4} fill="var(--accent)" />
      {/* green roof + dish */}
      <Bush x={9.3} y={1.9} z={2.3} s={0.6} />
      <Bush x={9.4} y={3.4} z={2.3} s={0.5} />
      <line x1={DISH[0]} y1={DISH[1]} x2={DISH[0]} y2={DISH[1] - 22} stroke="var(--stone2)" strokeWidth={4} />
      <ellipse
        cx={DISH[0] - 2}
        cy={DISH[1] - 30}
        rx={22}
        ry={11}
        fill="var(--stone1)"
        stroke="var(--stone2)"
        strokeWidth={2}
        transform={`rotate(-28 ${DISH[0]} ${DISH[1] - 30})`}
      />
      <circle cx={DISH[0] + 6} cy={DISH[1] - 38} r={3} fill="var(--accent)" className="glowy" />
      {/* bioreactor tanks */}
      {TANKS.map(([x, y], i) => {
        const b = P(x, y, 0.6);
        return (
          <g key={i}>
            <IsoCylinder x={x} y={y} z={0} r={0.5} h={0.25} side="url(#stone)" top="var(--stone1)" />
            <IsoCylinder x={x} y={y} z={0.25} r={0.36} h={1.15} side="url(#fluid)" top="var(--glow)" className="glowy" />
            <IsoCylinder x={x} y={y} z={0.25} r={0.46} h={1.75} side="url(#glassS)" top="url(#glassT)" edge="var(--edge)" />
            {[0, 1, 2].map((k) => (
              <circle
                key={k}
                cx={b[0] - 5 + k * 5}
                cy={b[1]}
                r={2}
                fill="#fff"
                opacity={0.8}
                className="bubble"
                style={{ animationDelay: `${(-k * 0.8 - i * 0.4).toFixed(1)}s` }}
              />
            ))}
          </g>
        );
      })}
      <path d={`M${P(12.2, 2.0, 1.3).join(" ")} L${P(12.75, 2.0, 1.3).join(" ")}`} stroke="var(--stone2)" strokeWidth={4} fill="none" />

      {/* night: roots overgrow the walls, neon sign, blooms at the door */}
      <NightOnly delay={0.2}>
        <Tendril width={6} points={[P(8.7, 4.0, 0), P(9.1, 4.0, 0.9), P(8.8, 4.0, 1.7), P(9.4, 4.0, 2.3), P(9.9, 3.2, 2.32), P(10.6, 2.6, 2.32)]} />
        <Tendril width={5} points={[P(12.2, 3.9, 0), P(12.2, 3.5, 1.0), P(12.2, 2.9, 1.8), P(12.2, 2.2, 2.3), P(11.5, 1.9, 2.32)]} />
        <Tendril width={4} points={[P(10.4, 4.0, 0), P(10.7, 4.0, 0.6), P(10.3, 4.0, 1.1)]} />
        <polygon
          points={pointsAttr([P(9.7, 3.7, 2.3), P(11.5, 3.7, 2.3), P(11.5, 3.7, 3.05), P(9.7, 3.7, 3.05)])}
          fill="rgba(8,6,20,.92)"
          stroke="#FF4FA3"
          strokeWidth={1.6}
          className="glown"
          style={{ "--n": "#FF4FA3" } as CSSProperties}
        />
        <NeonText text="BIO·LAB" x={9.95} y={3.7} z={2.48} color="#FF4FA3" size={11} />
        <Bloom x={8.3} y={4.4} z={0} s={1} />
        <Bloom x={12.5} y={4.2} z={0} s={0.9} />
        <Bloom x={10.9} y={4.3} z={0} s={0.8} />
      </NightOnly>
    </Hotspot>
  );
}
