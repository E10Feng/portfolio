import { fitCamera, type BBox, type Camera, type Point } from "@/lib/iso";
import { SECTION_ORDER, type SectionKey } from "./buildings";

/** Stage width (px) at and above which the panel sits beside the island instead of below it. */
export const WIDE_STAGE = 600;
const WIDE_TARGET: Point = [330, 430];
/** Narrow stages: smaller zoom and a higher target keep the building above the bottom sheet. */
const NARROW_TARGET: Point = [500, 205];
const NARROW_MAX_H = 300;
const FIT = { maxScale: 2.3, maxW: 520, maxH: 560 } as const;

/** Camera that flies a building (bbox in scene units) to the point left of / above the panel. */
export function cameraFor(bbox: BBox, stageWidth: number): Camera {
  const wide = stageWidth >= WIDE_STAGE;
  return fitCamera(bbox, { target: wide ? WIDE_TARGET : NARROW_TARGET, ...FIT, maxH: wide ? FIT.maxH : NARROW_MAX_H });
}

/** URL reflecting the open section, for history.replaceState. */
export function urlFor(key: SectionKey | null, pathname: string): string {
  return key ? `${pathname}?at=${key}` : pathname;
}

/**
 * `?at=<key>` → section key; anything else (missing, empty, uppercase, unknown) → null.
 * Lives here, not in `@/lib/sections`, so client components can import it without pulling
 * in the fs-based content readers; `@/lib/sections` re-exports it.
 */
export function parseAt(search: string): SectionKey | null {
  const v = new URLSearchParams(search).get("at");
  return v && (SECTION_ORDER as string[]).includes(v) ? (v as SectionKey) : null;
}
