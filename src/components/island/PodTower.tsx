import { Fragment, type CSSProperties } from "react";
import { ellipseRadii, project as P, smoothPath, type Point } from "@/lib/iso";
import { newestProjectsFirst, projects } from "@/data/projects";
import { Bracket, Bush, IsoCylinder, Shroom } from "./primitives";
import { Hotspot } from "./Hotspot";
import { PodProjectLayer } from "./PodProjectLayer";
import { NightOnly } from "./Mutation";

const PODS = newestProjectsFirst(projects).reverse().map((project, i, ordered) => {
  const floor = i / Math.max(1, ordered.length - 1);
  const z = 0.7 + floor * 5.8;
  const dx = i % 2 ? 0.35 : -0.3;
  const dy = i % 2 ? -0.3 : 0.3;
  const r = 1.35 - floor * 0.28;
  return { project, z, r, cx: 3.4 + dx, cy: 3.4 + dy };
});

const VINE: Point[] = PODS.flatMap(({ z, r, cx, cy }) => [
  P(cx - r * 0.55, cy + r * 0.9, z + 0.05),
  P(cx - r * 0.85, cy + r * 0.6, z + 0.7),
]);

const TOP = P(3.4, 3.4, 7.8);

/** WORK: a vertical-farm tower of glass pods with a wind turbine on top. */
export function PodTower({ interactive = true }: { interactive?: boolean }) {
  const vd = smoothPath(VINE);
  return (
    <Hotspot section="work" interactive={interactive}>
      <IsoCylinder x={3.4} y={3.4} z={0} r={1.5} h={0.35} side="url(#stone)" top="var(--stone1)" />
      <IsoCylinder x={3.4} y={3.4} z={0.35} r={0.28} h={7.4} side="url(#glassS)" top="var(--edge)" edge="var(--edge)" />
      {PODS.map(({ project, z, r, cx, cy }) => {
        const wl = P(cx, cy, z + 0.2);
        return (
          <Fragment key={project.id}>
            <IsoCylinder x={cx} y={cy} z={z} r={r} h={0.56} side="url(#glassS)" top="url(#glassT)" edge="var(--edge)" />
            <ellipse cx={wl[0]} cy={wl[1] + 4} rx={ellipseRadii(r).rx * 0.55} ry={4} fill="var(--win)" opacity={0.7} className="gloww" />
            <Bush x={cx - 0.5} y={cy + 0.3} z={z + 0.56} s={0.55} />
            <Bush x={cx + 0.4} y={cy - 0.2} z={z + 0.56} s={0.45} />
          </Fragment>
        );
      })}
      {/* turbine */}
      <line x1={TOP[0]} y1={TOP[1]} x2={TOP[0]} y2={TOP[1] - 20} stroke="var(--edge)" strokeWidth={2} />
      <g className="blades">
        {[0, 120, 240].map((a) => (
          <path
            key={a}
            d={`M${TOP[0]} ${TOP[1] - 20} l ${16 * Math.cos((a * Math.PI) / 180)} ${16 * Math.sin((a * Math.PI) / 180)}`}
            stroke="var(--edge)"
            strokeWidth={3}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* night: bracket fungi on every pod + a glowing vine up the front */}
      <NightOnly delay={0.1}>
        {PODS.map(({ z, r, cx, cy }, i) => (
          <Fragment key={i}>
            <Bracket at={P(cx - r * 0.25, cy + r * 0.98, z + 0.3)} w={13} h={5} />
            <Bracket at={P(cx + r * 0.98, cy - r * 0.2, z + 0.45)} w={10} h={4} />
          </Fragment>
        ))}
        <path d={vd} stroke="#0E3B2C" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path
          d={vd}
          stroke="#8CFF6A"
          strokeWidth={1.6}
          fill="none"
          strokeLinecap="round"
          className="glown"
          style={{ "--n": "#8CFF6A" } as CSSProperties}
        />
        {VINE.filter((_, i) => i % 2).map((p, i) => (
          <ellipse
            key={i}
            cx={p[0] - 5}
            cy={p[1] + 2}
            rx={6}
            ry={3}
            fill="#2FAE6A"
            transform={`rotate(-30 ${p[0] - 5} ${p[1] + 2})`}
          />
        ))}
        <Shroom x={3.1} y={3.6} s={1.3} z={7.75} />
        <Shroom x={3.7} y={3.2} s={0.9} z={7.75} />
      </NightOnly>
    </Hotspot>
  );
}

/** Drawn over the scene so labels and their hit areas stay above the other buildings. */
export function PodProjects() {
  return (
    <PodProjectLayer>
      {PODS.map(({ project, z, r, cx, cy }, i) => {
        const [x, y] = P(cx, cy, z + 0.2);
        const right = i % 2 === 1;
        const width = 176;
        const boxX = right ? 572 : 428 - width;
        const edge = right ? boxX : boxX + width;
        const podEdge = x + ellipseRadii(r).rx * (right ? 0.78 : -0.78);
        const split = project.title.length > 19 ? project.title.lastIndexOf(" ", 19) : -1;
        const lines = split > 0 ? [project.title.slice(0, split), project.title.slice(split + 1)] : [project.title];
        const center = boxX + width / 2;

        return (
          <a key={project.id} className="pod-link" href={`/projects/${project.id}`} aria-label={project.title} tabIndex={0}>
            <rect x={x - ellipseRadii(r).rx * 0.85} y={y - 13} width={ellipseRadii(r).rx * 1.7} height={26} fill="transparent" />
            <path d={`M ${podEdge} ${y} H ${edge}`} />
            <circle cx={podEdge} cy={y} r={3} />
            <rect className="pod-label" x={boxX} y={y - 21} width={width} height={42} rx={9} />
            <text x={center} y={y} textAnchor="middle" dominantBaseline="central" aria-hidden="true">
              {lines.map((line, index) => (
                <tspan key={line} x={center} y={y + (index - (lines.length - 1) / 2) * 17}>{line}</tspan>
              ))}
            </text>
          </a>
        );
      })}
    </PodProjectLayer>
  );
}
