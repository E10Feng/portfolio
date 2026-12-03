import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { IslandScene } from "./IslandScene";
import { PodTower } from "./PodTower";
import { BUILDINGS, SECTION_ORDER } from "./buildings";

const count = (s: string, needle: string) => s.split(needle).length - 1;

describe("IslandScene", () => {
  const m = renderToStaticMarkup(<IslandScene />);

  it("renders the five sections once each, back to front", () => {
    expect(count(m, "data-section=")).toBe(5);
    const idx = SECTION_ORDER.map((k) => m.indexOf(`data-section="${k}"`));
    expect(SECTION_ORDER).toEqual(["work", "experience", "writing", "about", "contact"]);
    idx.forEach((i) => expect(i).toBeGreaterThan(-1));
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });

  it("makes each building a focusable button labelled with its name", () => {
    expect(count(m, 'role="button"')).toBe(5);
    expect(count(m, 'tabindex="0"')).toBe(5);
    for (const k of SECTION_ORDER) {
      const { name, kicker } = BUILDINGS[k];
      expect(m).toContain(`aria-label="${name}: open ${kicker.toLowerCase()}"`);
    }
    expect(m).toContain('aria-label="Pod Tower: open work"');
  });

  it("has the scene frame, camera group and day/night layers", () => {
    expect(m).toContain('viewBox="0 0 1000 820"');
    expect(m).toContain("data-cam");
    expect(count(m, 'class="n-only"')).toBeGreaterThanOrEqual(7);
    expect(count(m, 'class="d-only"')).toBe(1);
  });

  it("renders a label tag per building", () => {
    expect(count(m, 'class="tag"')).toBe(5);
    for (const k of SECTION_ORDER) expect(m).toContain(`>${BUILDINGS[k].name}</text>`);
  });

  it("keeps the swimmer inside the Lap Pool hotspot", () => {
    const about = m.indexOf('data-section="about"');
    const contact = m.indexOf('data-section="contact"');
    const motion = m.indexOf("<animateMotion");
    expect(motion).toBeGreaterThan(about);
    expect(motion).toBeLessThan(contact);
  });

  it("contains no NaN or undefined", () => {
    expect(m).not.toContain("NaN");
    expect(m).not.toContain("undefined");
  });

  it("is deterministic", () => {
    expect(renderToStaticMarkup(<IslandScene />)).toBe(m);
  });
});

describe("BUILDINGS", () => {
  it("has a finite anchor and a positive vignette per section", () => {
    for (const k of SECTION_ORDER) {
      const b = BUILDINGS[k];
      expect(b.anchor.every(Number.isFinite)).toBe(true);
      expect(b.vignette).toHaveLength(4);
      expect(b.vignette[2]).toBeGreaterThan(0);
      expect(b.vignette[3]).toBeGreaterThan(0);
    }
  });
});

describe("non-interactive building", () => {
  it("drops button semantics", () => {
    const p = renderToStaticMarkup(
      <svg>
        <PodTower interactive={false} />
      </svg>,
    );
    expect(p).toContain('data-section="work"');
    expect(p).toContain('aria-hidden="true"');
    expect(p).not.toContain('role="button"');
    expect(p).not.toContain("tabindex");
  });
});
