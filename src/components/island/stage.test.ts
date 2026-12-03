import { describe, expect, it } from "vitest";
import { fitCamera } from "@/lib/iso";
import { cameraFor, urlFor } from "./stage";

describe("cameraFor", () => {
  const box = { x: 100, y: 100, width: 200, height: 400 };

  it("targets the left-of-panel point on wide stages", () => {
    expect(cameraFor(box, 800)).toEqual(
      fitCamera(box, { target: [330, 430], maxScale: 2.3, maxW: 520, maxH: 560 }),
    );
    expect(cameraFor(box, 600)).toEqual(cameraFor(box, 800));
  });

  it("targets the upper-centre point on narrow stages", () => {
    const c = cameraFor(box, 390);
    expect(c.k).toBeCloseTo(0.75, 10);
    expect(c.tx).toBeCloseTo(500 - 200 * 0.75, 10);
    expect(c.tx).toBeCloseTo(350, 10);
    expect(c.ty).toBeCloseTo(205 - 300 * 0.75, 10);
    expect(cameraFor(box, 599)).toEqual(c);
  });
});

describe("urlFor", () => {
  it("adds ?at= for a section", () => {
    expect(urlFor("work", "/")).toBe("/?at=work");
    expect(urlFor("writing", "/")).toBe("/?at=writing");
  });
  it("returns the bare pathname when closed", () => {
    expect(urlFor(null, "/")).toBe("/");
  });
});
