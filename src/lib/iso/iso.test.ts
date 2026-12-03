import { describe, expect, it } from "vitest";
import {
  IDENTITY_CAMERA,
  boxFaces,
  cameraTransform,
  cylinderSidePath,
  cylinderTop,
  domePath,
  ellipseRadii,
  fitCamera,
  pointsAttr,
  project,
  smoothPath,
} from "./index";

describe("project", () => {
  it("maps grid coordinates to screen", () => {
    expect(project(0, 0, 0)).toEqual([500, 240]);
    expect(project(0, 0, 1)).toEqual([500, 210]);
    const [x, y] = project(14, 0, 0);
    expect(x).toBeCloseTo(863.72, 2);
    expect(y).toBeCloseTo(450, 2);
    const [x2, y2] = project(0, 14, 0);
    expect(x2).toBeCloseTo(136.28, 2);
    expect(y2).toBeCloseTo(450, 2);
  });
});

describe("ellipseRadii", () => {
  it("scales radius to iso ellipse", () => {
    const { rx, ry } = ellipseRadii(1);
    expect(rx).toBeCloseTo(36.741, 3);
    expect(ry).toBeCloseTo(21.213, 3);
  });
});

describe("pointsAttr", () => {
  it("formats with one decimal", () => {
    expect(pointsAttr([[1, 2], [3.456, 4]])).toBe("1.0,2.0 3.5,4.0");
  });
});

describe("shapes", () => {
  it("boxFaces returns four-point faces in mockup order", () => {
    const f = boxFaces(0, 0, 0, 1, 1, 1);
    expect(f.top).toHaveLength(4);
    expect(f.left).toHaveLength(4);
    expect(f.right).toHaveLength(4);
    expect(f.top[0]).toEqual(project(0, 0, 1));
    expect(f.left[0]).toEqual(project(0, 1, 0));
  });

  it("cylinder helpers produce finite geometry", () => {
    const top = cylinderTop(1, 1, 0, 1, 2);
    expect(top.cx).toBeCloseTo(500, 5);
    expect(top.rx).toBeCloseTo(36.741, 3);
    expect(cylinderSidePath(1, 1, 0, 1, 2)).not.toContain("NaN");
  });

  it("domePath is a closed path", () => {
    const d = domePath(0, 0, 0, 1, 1);
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    expect(d).not.toContain("NaN");
  });

  it("smoothPath builds Catmull-Rom beziers", () => {
    const d = smoothPath([[0, 0], [10, 0], [20, 0]]);
    expect(d.startsWith("M0.0 0.0")).toBe(true);
    expect(d.split(" C")).toHaveLength(3);
    expect(d).not.toContain("NaN");
  });
});

describe("camera", () => {
  const opts = { target: [330, 430] as [number, number], maxScale: 2.3, maxW: 520, maxH: 560 };
  it("fits bbox to target", () => {
    const c = fitCamera({ x: 100, y: 100, width: 200, height: 400 }, opts);
    expect(c.k).toBeCloseTo(1.4, 10);
    expect(c.tx).toBeCloseTo(50, 10);
    expect(c.ty).toBeCloseTo(10, 10);
  });
  it("clamps scale for tiny bboxes", () => {
    expect(fitCamera({ x: 0, y: 0, width: 10, height: 10 }, opts).k).toBe(2.3);
  });
  it("formats transform", () => {
    expect(cameraTransform({ tx: 5, ty: -3, k: 2 })).toBe("translate(5px, -3px) scale(2)");
    expect(IDENTITY_CAMERA).toEqual({ tx: 0, ty: 0, k: 1 });
  });
});
