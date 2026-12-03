import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { IslandIndex } from "./IslandIndex";

describe("IslandIndex", () => {
  it("renders the five categories and three shortcuts in a labelled nav", () => {
    const markup = renderToStaticMarkup(<IslandIndex active={null} />);
    expect(markup).toContain('<nav aria-label="Island index"');
    expect([...markup.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual([
      "/?at=work",
      "/?at=experience",
      "/?at=writing",
      "/?at=about",
      "/?at=contact",
      "https://github.com/E10Feng",
      "https://linkedin.com/in/ethan-feng-604993221/",
      "/resume.pdf",
    ]);
    for (const label of ["GitHub", "LinkedIn", "Résumé"]) {
      expect(markup).toContain(`data-index-shortcut="${label}" aria-label="${label}"`);
    }
  });

  it("marks only the open category as expanded", () => {
    const markup = renderToStaticMarkup(<IslandIndex active="writing" />);
    expect(markup).toContain('data-index-section="writing" aria-controls="section-panel" aria-expanded="true"');
    expect(markup.match(/aria-expanded="true"/g)).toHaveLength(1);
  });
});
