import { describe, expect, it } from "vitest";
import { cameraFor, urlFor, viewportCamera } from "./stage";

/** Pixel rect of a scene bbox after the camera, on a stage that letterboxes the 1000x820 viewBox. */
function pixelRect(box: { x: number; y: number; width: number; height: number }, w: number, h: number, section?: Parameters<typeof cameraFor>[3]) {
  const c = viewportCamera(cameraFor(box, w, h, section), w, h);
  const s = Math.min(w / 1000, h / 820);
  const ox = (w - 1000 * s) / 2;
  const oy = (h - 820 * s) / 2;
  const px = (x: number) => (ox + s * x) * c.k + c.tx;
  const py = (y: number) => (oy + s * y) * c.k + c.ty;
  return { left: px(box.x), right: px(box.x + box.width), top: py(box.y), bottom: py(box.y + box.height), k: c.k };
}

describe("cameraFor", () => {
  const tall = { x: 100, y: 100, width: 200, height: 400 };
  const wideBox = { x: 100, y: 100, width: 480, height: 300 };

  it.each([[1280, 800], [390, 700]])("keeps the tower and its callouts in view at %ix%i", (w, h) => {
    const r = pixelRect({ x: 252, y: 80, width: 496, height: 295 }, w, h, "work");
    expect(r.left).toBeGreaterThanOrEqual(11);
    expect(r.right).toBeLessThanOrEqual(w - 11);
    expect(r.top).toBeGreaterThanOrEqual(123);
    expect(r.bottom).toBeLessThanOrEqual(h - 69);
    expect(r.k).toBeGreaterThan(1);
  });

  it.each([[1280, 800], [1440, 900], [1024, 768], [768, 1024], [844, 560]])("keeps the building clear of the side panel at %ix%i", (w, h) => {
    for (const box of [tall, wideBox]) {
      const r = pixelRect(box, w, h);
      const panelLeft = w - 16 - Math.min(340, 0.46 * w);
      expect(r.right).toBeLessThanOrEqual(panelLeft - 8);
      expect(r.left).toBeGreaterThanOrEqual(0);
      expect(r.top).toBeGreaterThanOrEqual(124 - 1);
      expect(r.bottom).toBeLessThanOrEqual(h);
    }
  });

  it("returns the identity camera for unusable stage sizes", () => {
    for (const [w, h] of [[0, 800], [800, 0], [NaN, 800], [800, Infinity], [-1, -1]]) {
      expect(cameraFor(tall, w, h)).toEqual({ tx: 0, ty: 0, k: 1 });
    }
  });

  it.each([[390, 844], [390, 700], [360, 640]])("keeps the building between header and bottom sheet at %ix%i", (w, h) => {
    for (const box of [tall, wideBox]) {
      const r = pixelRect(box, w, h);
      const sheetTop = h * (1 - 0.52) - 12;
      expect(r.top).toBeGreaterThanOrEqual(124 - 1);
      expect(r.bottom).toBeLessThanOrEqual(sheetTop - 1);
      expect(r.left).toBeGreaterThanOrEqual(0);
      expect(r.right).toBeLessThanOrEqual(w);
    }
  });

  it("treats a stage of exactly 600px as narrow (matches the CSS container query)", () => {
    const r = pixelRect(tall, 600, 800);
    const sheetTop = 800 * (1 - 0.52) - 12;
    expect(r.bottom).toBeLessThanOrEqual(sheetTop - 1);
    // wide layout would centre the building in the left band instead of the viewport middle
    expect((r.left + r.right) / 2).toBeCloseTo(300, 0);
    // one pixel wider is the side-panel layout
    expect(pixelRect(tall, 601, 800).right).toBeLessThanOrEqual(601 - 16 - Math.min(340, 0.46 * 601) - 8);
  });

  it("zooms a narrow phone view well beyond the unzoomed island", () => {
    // 390x844: the whole island is 0.39 px/unit; a tall building should be magnified clearly.
    expect(cameraFor(tall, 390, 844).k).toBeGreaterThan(1);
  });
});

describe("urlFor", () => {
  it("changes only `at`, keeping other params and the hash", () => {
    expect(urlFor("work", "/", "?utm=1&at=about", "#x")).toBe("/?utm=1&at=work#x");
    expect(urlFor(null, "/", "?utm=1&at=about", "#x")).toBe("/?utm=1#x");
    expect(urlFor("work", "/", "", "")).toBe("/?at=work");
  });
  it("adds ?at= for a section", () => {
    expect(urlFor("work", "/")).toBe("/?at=work");
    expect(urlFor("writing", "/")).toBe("/?at=writing");
  });
  it("returns the bare pathname when closed", () => {
    expect(urlFor(null, "/")).toBe("/");
  });
});
