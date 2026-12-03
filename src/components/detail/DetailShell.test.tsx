import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DetailShell } from "./DetailShell";
import { BUILDINGS } from "@/components/island/buildings";

describe("DetailShell", () => {
  const m = renderToStaticMarkup(
    <DetailShell section="work">
      <p>x</p>
    </DetailShell>,
  );

  it("links back to the section's building and shows a non-interactive vignette", () => {
    expect(m).toContain('href="/?at=work"');
    expect(m).toContain("back to the Pod Tower");
    expect(m).toContain(`viewBox="${BUILDINGS.work.vignette.join(" ")}"`);
    expect(m).not.toContain('role="button"');
  });

  it("accepts a custom back link", () => {
    const c = renderToStaticMarkup(
      <DetailShell section="writing" back={{ href: "/thoughts", label: "← all writing" }}>
        <p>x</p>
      </DetailShell>,
    );
    expect(c).toContain('href="/thoughts"');
    expect(c).not.toContain('href="/?at=writing"');
  });
});
