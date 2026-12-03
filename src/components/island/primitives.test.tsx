import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { boxFaces, pointsAttr } from "@/lib/iso";
import {
  Bloom,
  Bracket,
  Bush,
  FaceL,
  FaceR,
  IsoBox,
  IsoCylinder,
  IsoDome,
  NeonText,
  Shroom,
  Tendril,
  Tree,
} from "./primitives";
import { SceneDefs } from "./SceneDefs";
import { DayOnly, NightOnly } from "./Mutation";

const svg = (n: ReactNode) => renderToStaticMarkup(<svg>{n}</svg>);
const count = (s: string, needle: string) => s.split(needle).length - 1;

describe("IsoBox", () => {
  it("renders 3 polygons with top points matching boxFaces", () => {
    const m = svg(<IsoBox x={0} y={0} z={0} w={1} d={1} h={1} left="red" right="blue" top="green" />);
    expect(count(m, "<polygon")).toBe(3);
    const top = pointsAttr(boxFaces(0, 0, 0, 1, 1, 1).top);
    expect(m).toContain(`points="${top}"`);
    expect(m.indexOf(`points="${top}"`)).toBeGreaterThan(m.lastIndexOf("blue"));
  });
  it("renders 2 polygons without top", () => {
    const m = svg(<IsoBox x={0} y={0} z={0} w={1} d={1} h={1} left="red" right="blue" />);
    expect(count(m, "<polygon")).toBe(2);
  });
});

describe("SceneDefs", () => {
  it("defines gradients with css var stops", () => {
    const m = svg(<SceneDefs />);
    for (const id of ["grass", "leaf", "fallG", "lipL", "solar", "fluid"]) expect(m).toContain(`id="${id}"`);
    expect(m).toContain("stop-color:var(--grass1)");
    expect(m).toContain("stop-opacity:0.95");
  });
});

describe("Night/Day wrappers", () => {
  it("NightOnly sets class and delay", () => {
    const m = svg(<NightOnly delay={0.2}><circle /></NightOnly>);
    expect(m).toContain('class="n-only"');
    expect(m).toContain("--d:0.2s");
  });
  it("DayOnly sets class", () => {
    expect(svg(<DayOnly><circle /></DayOnly>)).toContain('class="d-only"');
  });
});

describe("Tendril", () => {
  it("renders 2 paths, second dashed", () => {
    const m = svg(<Tendril points={[[0, 0], [10, 10], [20, 0]]} />);
    expect(count(m, "<path")).toBe(2);
    expect(m.indexOf("stroke-dasharray")).toBeGreaterThan(m.indexOf("<path", m.indexOf("<path") + 1));
  });
});

describe("no NaN", () => {
  it("renders every primitive cleanly", () => {
    const all = svg(
      <>
        <IsoBox x={1} y={2} z={0} w={2} d={2} h={1} left="a" right="b" top="c" topEdge="d" />
        <IsoCylinder x={1} y={2} z={0} r={0.5} h={1} side="a" top="b" edge="c" className="x" />
        <IsoDome x={1} y={2} z={0} r={0.5} dh={0.4} fill="a" className="glowc" />
        <FaceL x0={0} x1={2} y={1} z0={0} z1={1} fill="a" />
        <FaceR x={1} y0={0} y1={2} z0={0} z1={1} fill="a" />
        <Bush x={1} y={1} z={0} />
        <Tree x={1} y={1} />
        <Shroom x={1} y={1} s={1} />
        <Bracket at={[10, 10]} w={13} h={5} />
        <Bloom x={1} y={1} />
        <Tendril points={[[0, 0], [5, 5]]} width={4} />
        <NeonText text="BIO" x={1} y={1} z={1} color="#FF4FA3" />
      </>,
    );
    expect(all).not.toContain("NaN");
    expect(all).not.toContain("undefined");
    expect(all).toContain("glowc");
  });
});
