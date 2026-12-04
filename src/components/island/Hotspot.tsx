import type { ReactNode } from "react";
import { BUILDINGS, type SectionKey } from "./buildings";

/** Label pill: bottom-centre on the building's anchor (mockup 484–501). */
function Tag({ section }: { section: SectionKey }) {
  const { name, kicker, anchor } = BUILDINGS[section];
  const w = Math.max(kicker.length * 6.6, name.length * 7.4) + 22;
  const left = anchor[0] - w / 2;
  const bottom = anchor[1];
  return (
    <g className="tag">
      <rect rx={10} x={left} y={bottom - 36} width={w} height={36} />
      <text className="k" x={left + 11} y={bottom - 22}>
        {kicker}
      </text>
      <text x={left + 11} y={bottom - 7}>
        {name}
      </text>
    </g>
  );
}

export function Hotspot({
  section,
  interactive = true,
  children,
}: {
  section: SectionKey;
  interactive?: boolean;
  children?: ReactNode;
}) {
  if (!interactive) {
    // Decorative copy (e.g. a detail-page vignette): no button semantics, no label.
    return (
      <g data-section={section} aria-hidden="true">
        {children}
      </g>
    );
  }
  const { name, kicker } = BUILDINGS[section];
  return (
    <g
      className="hot"
      data-section={section}
      role="button"
      tabIndex={0}
      aria-expanded="false"
      aria-controls={section === "work" ? "pod-projects" : "section-panel"}
      aria-label={`${name}: open ${kicker.toLowerCase()}`}
    >
      {children}
      <Tag section={section} />
    </g>
  );
}
