import type { CSSProperties } from "react";
import { project as P } from "@/lib/iso";
import { IsoBox, Shroom } from "./primitives";
import { DayOnly, NightOnly } from "./Mutation";
import { Hotspot } from "./Hotspot";

const FLAG = P(13.4, 13.0, 1.75);
const PLANE = P(13.5, 12.4, 3.0);
const LAMP = P(13.6, 13.1, 1.05);

const neon = (c: string) => ({ "--n": c }) as CSSProperties;

/** CONTACT: a mailbox on a post; by day a paper plane, by night a glowing moth. */
export function PostBox({ interactive = true }: { interactive?: boolean }) {
  return (
    <Hotspot section="contact" interactive={interactive}>
      <IsoBox x={12.9} y={12.9} z={0} w={0.2} d={0.2} h={1.2} left="var(--trunk)" right="var(--trunk)" top="var(--trunk)" />
      <IsoBox x={12.6} y={12.65} z={1.2} w={0.8} d={0.65} h={0.55} left="url(#roof)" right="var(--roof2)" top="var(--roof1)" />
      <path d={`M${FLAG[0]} ${FLAG[1]} v-16 h12 v7 h-12`} fill="var(--accent)" stroke="var(--ink)" strokeWidth={1} />
      <DayOnly>
        <path
          d={`M${PLANE[0]} ${PLANE[1]} l28 -12 l-10 18 z M${PLANE[0]} ${PLANE[1]} l18 6 l10 -18`}
          fill="var(--stalk1)"
          stroke="var(--ink-dim)"
          strokeWidth={1}
          className="plane"
        />
      </DayOnly>
      <Shroom x={12.2} y={13.4} s={0.7} />
      <Shroom x={13.5} y={12.0} s={0.55} />

      {/* night: the paper plane becomes a moth, a lantern lights up */}
      <NightOnly delay={0.3}>
        <g className="moth">
          <ellipse cx={PLANE[0] + 8} cy={PLANE[1]} rx={10} ry={6} fill="#FF4FA3" className="wing glown" style={neon("#FF4FA3")} />
          <ellipse cx={PLANE[0] + 28} cy={PLANE[1]} rx={10} ry={6} fill="#FFB13B" className="wing r glown" style={neon("#FFB13B")} />
          <rect x={PLANE[0] + 16.5} y={PLANE[1] - 6} width={3} height={13} rx={1.5} fill="#fff" />
        </g>
        <line x1={LAMP[0]} y1={LAMP[1] - 10} x2={LAMP[0]} y2={LAMP[1]} stroke="var(--ink-dim)" strokeWidth={1} />
        <rect x={LAMP[0] - 4} y={LAMP[1]} width={8} height={11} rx={3} fill="#FFD36B" className="glown" style={neon("#FFB13B")} />
      </NightOnly>
    </Hotspot>
  );
}
