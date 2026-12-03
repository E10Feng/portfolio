import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SectionPanel } from "./SectionPanel";
import type { Section } from "@/lib/sections";

const section = {
  key: "contact",
  kicker: "k",
  heading: "h",
  intro: "i",
  items: [
    { title: "Email", meta: "m", blurb: "b", href: "mailto:e@x.com", external: true },
    { title: "GitHub", meta: "m", blurb: "b", href: "https://github.com/x", external: true },
  ],
} as unknown as Section;

describe("SectionPanel external links", () => {
  const m = renderToStaticMarkup(<SectionPanel section={section} onClose={() => {}} />);
  it("opens http(s) links in a new tab", () => {
    expect(m).toMatch(/<a class="item" href="https:\/\/github.com\/x" target="_blank"/);
  });
  it("does not give mailto: links a target", () => {
    const a = m.match(/<a[^>]*href="mailto:e@x.com"[^>]*>/)![0];
    expect(a).not.toContain("target=");
  });
});
