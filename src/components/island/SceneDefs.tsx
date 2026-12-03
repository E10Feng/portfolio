import type { CSSProperties } from "react";

const sc = (v: string, extra = ""): { style: CSSProperties } => ({
  style: { stopColor: `var(--${v})`, ...(extra ? { stopOpacity: extra } : {}) },
});

function Lg({ id, a, b, x2 = 0, y2 = 1 }: { id: string; a: string; b: string; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1={0} y1={0} x2={x2} y2={y2}>
      <stop offset={0} {...sc(a)} />
      <stop offset={1} {...sc(b)} />
    </linearGradient>
  );
}

function Rg({ id, a, b }: { id: string; a: string; b: string }) {
  return (
    <radialGradient id={id} cx={0.35} cy={0.3} r={0.75}>
      <stop offset={0} {...sc(a)} />
      <stop offset={1} {...sc(b)} />
    </radialGradient>
  );
}

export function SceneDefs() {
  return (
    <defs>
      <Lg id="grass" a="grass1" b="grass2" x2={1} y2={1} />
      <Lg id="lipL" a="lipL" b="lipL" />
      <Lg id="lipR" a="lipR" b="lipR" />
      <Lg id="soilL" a="soilL1" b="soilL2" />
      <Lg id="soilR" a="soilR1" b="soilR2" />
      <Lg id="rockL" a="rockL1" b="rockL2" />
      <Lg id="rockR" a="rockR1" b="rockR2" />
      <Lg id="glassS" a="glass1" b="glass2" x2={1} y2={0} />
      <Lg id="glassT" a="glass1" b="glass2" x2={1} y2={1} />
      <Lg id="wallL" a="wallL1" b="wallL2" />
      <Lg id="wallR" a="wallR1" b="wallR2" />
      <Lg id="roof" a="roof1" b="roof2" x2={1} y2={1} />
      <Lg id="cap" a="cap1" b="cap2" />
      <Lg id="stalk" a="stalk1" b="stalk2" x2={1} y2={0} />
      <Lg id="water" a="water1" b="water2" x2={1} y2={1} />
      <Lg id="stone" a="stone1" b="stone2" x2={1} y2={1} />
      <Lg id="solar" a="solar2" b="solar1" x2={1} y2={1} />
      <Lg id="trunk" a="trunk" b="trunk" />
      <Rg id="leaf" a="leaf1" b="leaf2" />
      <Lg id="fluid" a="glow" b="leaf2" />
      <linearGradient id="fallG" x1={0} y1={0} x2={0} y2={1}>
        <stop offset={0} style={{ stopColor: "var(--water1)", stopOpacity: 0.95 }} />
        <stop offset={1} style={{ stopColor: "var(--water1)", stopOpacity: 0 }} />
      </linearGradient>
    </defs>
  );
}
