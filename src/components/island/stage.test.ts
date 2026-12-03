import { describe, expect, it } from "vitest";
import { fitCamera } from "@/lib/iso";
import { cameraFor, urlFor } from "./stage";

/** Pixel rect of a scene bbox after the camera, on a stage that letterboxes the 1000x820 viewBox. */
function pixelRect(box: { x: number; y: number; width: number; height: number }, w: number, h: number) {
  const c = cameraFor(box, w, h);
  const s = Math.min(w / 1000, h / 820);
  const ox = (w - 1000 * s) / 2;
  const oy = (h - 820 * s) / 2;
  const px = (x: number) => ox + s * (c.k * x + c.tx);
  const py = (y: number) => oy + s * (c.k * y + c.ty);
  return { left: px(box.x), right: px(box.x + box.width), top: py(box.y), bottom: py(box.y + box.height), k: c.k };
}

describe("cameraFor", () => {
  const tall = { x: 100, y: 100, width: 200, height: 400 };
  const wideBox = { x: 100, y: 100, width: 480, height: 300 };

  it("targets the left-of-panel point on wide stages", () => {
    expect(cameraFor(tall, 800, 800)).toEqual(
      fitCamera(tall, { target: [330, 430], maxScale: 2.3, maxW: 520, maxH: 560 }),
    );
    expect(cameraFor(tall, 600, 900)).toEqual(cameraFor(tall, 800, 900));
  });

  it.each([[1280, 800], [1440, 900], [1024, 768]])("keeps the building clear of the side panel at %ix%i", (w, h) => {
    for (const box of [tall, wideBox]) {
      const r = pixelRect(box, w, h);
      const panelLeft = w - 16 - Math.min(340, 0.46 * w);
      expect(r.right).toBeLessThan(panelLeft);
      expect(r.left).toBeGreaterThan(0);
      expect(r.top).toBeGreaterThan(70);
      expect(r.bottom).toBeLessThan(h);
    }
  });

  it.each([[390, 844], [390, 700], [360, 640]])("keeps the building between header and bottom sheet at %ix%i", (w, h) => {
    for (const box of [tall, wideBox]) {
      const r = pixelRect(box, w, h);
      const sheetTop = h * (1 - 0.52) - 12;
      expect(r.top).toBeGreaterThanOrEqual(96 - 1);
      expect(r.bottom).toBeLessThanOrEqual(sheetTop - 1);
      expect(r.left).toBeGreaterThanOrEqual(0);
      expect(r.right).toBeLessThanOrEqual(w);
    }
  });

  it("zooms a narrow phone view well beyond the unzoomed island", () => {
    // 390x844: the whole island is 0.39 px/unit; a tall building should be magnified clearly.
    expect(cameraFor(tall, 390, 844).k).toBeGreaterThan(1);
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
