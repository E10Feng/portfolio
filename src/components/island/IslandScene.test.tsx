import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { projects } from "@/data/projects";
import { IslandScene } from "./IslandScene";
import { PodTower } from "./PodTower";
import { PodProjectsOpen } from "./PodProjectLayer";
import { BUILDINGS, SECTION_ORDER } from "./buildings";

const count = (s: string, needle: string) => s.split(needle).length - 1;

describe("IslandScene", () => {
  const m = renderToStaticMarkup(<IslandScene />);
  const expanded = renderToStaticMarkup(
    <PodProjectsOpen.Provider value={true}><IslandScene /></PodProjectsOpen.Provider>,
  );

  it("renders the five sections once each, back to front", () => {
    expect(count(m, "data-section=")).toBe(5);
    const idx = SECTION_ORDER.map((k) => m.indexOf(`data-section="${k}"`));
    expect(SECTION_ORDER).toEqual(["work", "experience", "writing", "about", "contact"]);
    idx.forEach((i) => expect(i).toBeGreaterThan(-1));
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });

  it("makes the five section buildings focusable buttons labelled with their names", () => {
    expect(count(m, 'role="button"')).toBe(5);
    expect(count(m, 'tabindex="0"')).toBe(5);
    for (const k of SECTION_ORDER) {
      const { name, kicker } = BUILDINGS[k];
      expect(m).toContain(`aria-label="${name}: open ${kicker.toLowerCase()}"`);
    }
  });

  it("keeps project links out of the overview", () => {
    expect(m).toContain('id="pod-projects"');
    expect(m).not.toContain('href="/projects/');
  });

  it("links every pod to its project, with older projects below newer ones", () => {
    const links = [...expanded.matchAll(/class="pod-link" href="([^"]+)"/g)].map((match) => match[1]);
    expect(links).toHaveLength(projects.length);
    expect(new Set(links)).toEqual(new Set(projects.map((project) => `/projects/${project.id}`)));
    expect(links[0]).toBe("/projects/derm-fairness-project");
    expect(links.at(-1)).toBe("/projects/western-blot-mcp");
    for (const project of projects) {
      expect(expanded).toContain(`href="/projects/${project.id}" aria-label="${project.title}"`);
    }
  });

  it("has the scene frame and day/night layers", () => {
    expect(m).toContain('viewBox="0 0 1000 820"');
    expect(count(m, 'class="n-only"')).toBeGreaterThanOrEqual(7);
    expect(count(m, 'class="d-only"')).toBe(1);
  });

  it("renders labels for the five section buildings and every pod", () => {
    expect(count(m, 'class="tag"')).toBe(5);
    expect(count(expanded, 'class="pod-label"')).toBe(projects.length);
    for (const k of SECTION_ORDER) {
      expect(m).toContain(`>${BUILDINGS[k].name}</text>`);
    }
  });

  it("keeps the swimmer inside the Lap Pool hotspot", () => {
    const about = m.indexOf('data-section="about"');
    const contact = m.indexOf('data-section="contact"');
    const motion = m.indexOf("<animateMotion");
    expect(motion).toBeGreaterThan(about);
    expect(motion).toBeLessThan(contact);
    expect(m.slice(about, motion)).toContain('data-camera-ignore=""');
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
  it("drops interactive semantics", () => {
    const p = renderToStaticMarkup(
      <svg>
        <PodTower interactive={false} />
      </svg>,
    );
    expect(p).toContain('data-section="work"');
    expect(p).toContain('aria-hidden="true"');
    expect(p).not.toContain('role="button"');
    expect(p).not.toContain('href="/projects/');
    expect(p).not.toContain("tabindex");
  });
});
