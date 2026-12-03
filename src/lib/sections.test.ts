import { describe, it, expect } from "vitest";
import { buildSections, parseAt } from "@/lib/sections";
import { BUILDINGS, SECTION_ORDER } from "@/components/island/buildings";
import type { ProjectItem, ResumeItem } from "@/types";

const proj = (id: string, year: number, date?: string) =>
  ({ id, title: `T-${id}`, description: `D-${id}`, year, date }) as unknown as ProjectItem;
const res = (id: string, startDate: string, endDate: string) =>
  ({ id, organization: `Org-${id}`, role: "Eng", location: "Remote", startDate, endDate }) as unknown as ResumeItem;

const base = {
  projects: [proj("c", 2025), proj("b", 2026, "2026-04-09"), proj("a", 2026, "2026-05-31")],
  resume: [res("x", "jan 2026", "present"), res("y", "2024", "2025")],
  thoughts: [] as { slug: string; title: string; date: string; excerpt: string }[],
  about: { pitch: "pitch", disciplines: [{ title: "A", meta: "m", blurb: "b" }] },
  contact: [
    { label: "Email", meta: "↗", display: "e@x.com", href: "mailto:e@x.com" },
    { label: "Résumé", meta: "PDF", display: "dl", href: "/resume.pdf" },
  ],
};

describe("buildSections", () => {
  it("orders work by date desc with undated fallback", () => {
    const w = buildSections(base).work;
    expect(w.items.map((i) => i.href)).toEqual(["/projects/a", "/projects/b", "/projects/c"]);
  });
  it("does not throw on a missing or malformed thought date", () => {
    const bad = [
      { slug: "a", title: "A", date: "", excerpt: "e" },
      { slug: "b", title: "B", date: "not-a-date", excerpt: "e" },
      { slug: "c", title: "C", date: undefined as unknown as string, excerpt: "e" },
    ];
    const w = buildSections({ ...base, thoughts: bad }).writing;
    expect(w.items.map((i) => i.meta)).toEqual(["", "", ""]);
  });
  it("keeps experience order and formats meta", () => {
    const e = buildSections(base).experience;
    expect(e.items.map((i) => i.href)).toEqual(["/resume/x", "/resume/y"]);
    expect(e.items[0].meta).toBe("jan 2026 – present");
  });
  it("handles empty and populated writing", () => {
    const w = buildSections(base).writing;
    expect(w.items).toHaveLength(0);
    expect(w.empty).toBe("No posts yet. Check back soon.");
    expect(w.more?.href).toBe("/thoughts");
    const p = buildSections({ ...base, thoughts: [{ slug: "s", title: "t", date: "2026-05-08", excerpt: "e" }] });
    expect(p.writing.items[0].meta).toBe("May 2026");
    expect(p.writing.items[0].href).toBe("/thoughts/s");
  });
  it("marks contact items external", () => {
    const c = buildSections(base).contact;
    expect(c.items.every((i) => i.external === true)).toBe(true);
    expect(c.items[0].href?.startsWith("mailto:")).toBe(true);
  });
  it("prefixes kickers with building name", () => {
    const s = buildSections(base);
    for (const k of SECTION_ORDER) expect(s[k].kicker.startsWith(BUILDINGS[k].name)).toBe(true);
  });
});

describe("parseAt", () => {
  it.each([
    ["?at=work", "work"],
    ["at=contact", "contact"],
    ["?at=nope", null],
    ["?at=WORK", null],
    ["", null],
    ["?foo=1", null],
  ])("%s", (s, e) => expect(parseAt(s)).toBe(e));
});
