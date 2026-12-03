import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { IslandIndex } from "./IslandIndex";
import { buildSections } from "@/lib/sections";
import type { ProjectItem, ResumeItem } from "@/types";

const sections = buildSections({
  projects: [{ id: "alpha", title: "Alpha", description: "d", year: 2026 } as unknown as ProjectItem],
  resume: [
    { id: "job", organization: "Org", role: "Eng", location: "Remote", startDate: "2024", endDate: "2025" } as unknown as ResumeItem,
  ],
  thoughts: [],
  about: { pitch: "p", disciplines: [{ title: "A", meta: "m", blurb: "b" }] },
  contact: [{ label: "Email", meta: "↗", display: "e@x.com", href: "mailto:e@x.com" }],
});

describe("IslandIndex", () => {
  const m = renderToStaticMarkup(<IslandIndex sections={sections} />);

  it("is a labelled nav", () => {
    expect(m).toContain('<nav aria-label="Island index"');
  });

  it("links each section heading in the order of the two groups", () => {
    const idx = ["work", "writing", "experience", "about", "contact"].map((k) => m.indexOf(`href="/?at=${k}"`));
    idx.forEach((i) => expect(i).toBeGreaterThan(-1));
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });

  it("links items to their detail pages", () => {
    expect(m).toContain('href="/projects/alpha"');
    expect(m).toContain('href="/resume/job"');
    expect(m).toContain('href="mailto:e@x.com"');
  });

  it("links to all writing under Writing", () => {
    expect(m).toContain('href="/thoughts"');
  });

  it("does not render an empty list for a section without items", () => {
    // sections here have no thoughts, so writing has no items
    const writing = m.slice(m.indexOf('href="/?at=writing"'), m.indexOf('href="/?at=experience"'));
    expect(writing).not.toContain("<ul></ul>");
    expect(m).not.toContain("<ul></ul>");
  });
});
