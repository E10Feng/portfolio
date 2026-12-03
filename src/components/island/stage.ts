import { fitCamera, type BBox, type Camera, type Point } from "@/lib/iso";
import { SECTION_ORDER, type SectionKey } from "./buildings";

/** Stage width (px) at and above which the panel sits beside the island instead of below it. */
export const WIDE_STAGE = 600;
const WIDE_TARGET: Point = [330, 430];
const FIT = { maxScale: 2.3, maxW: 520, maxH: 560 } as const;

/** Scene viewBox, and the bottom-sheet geometry (must match `.panel` in island.css). */
const VIEW_W = 1000;
const VIEW_H = 820;
const HEADER_PX = 96; // title + toggle pinned at the top
const SHEET_FRACTION = 0.52; // panel max-height on narrow stages
const SHEET_GAP_PX = 24; // sheet bottom margin (12) + breathing room (12)

/**
 * Camera that flies a building (bbox in scene units) clear of the panel.
 * Wide: to the point left of the side panel. Narrow: centred in the band between the header
 * and the bottom sheet, with the band's size capping the zoom (so it stays large but never
 * runs under the sheet). The stage letterboxes the viewBox (meet), so the band is converted
 * from pixels to scene units.
 */
export function cameraFor(bbox: BBox, stageWidth: number, stageHeight: number): Camera {
  if (stageWidth >= WIDE_STAGE) return fitCamera(bbox, { target: WIDE_TARGET, ...FIT });
  const s = Math.min(stageWidth / VIEW_W, stageHeight / VIEW_H);
  const oy = (stageHeight - VIEW_H * s) / 2;
  const top = HEADER_PX;
  const bottom = Math.max(top + 120, stageHeight * (1 - SHEET_FRACTION) - SHEET_GAP_PX);
  return fitCamera(bbox, {
    target: [VIEW_W / 2, ((top + bottom) / 2 - oy) / s],
    maxScale: FIT.maxScale,
    maxW: (stageWidth - 32) / s,
    maxH: (bottom - top) / s,
  });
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
