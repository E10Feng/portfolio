import { IDENTITY_CAMERA, fitCamera, type BBox, type Camera } from "@/lib/iso";
import { SECTION_ORDER, type SectionKey } from "./buildings";

/** Stage width (px) above which the panel sits beside the island instead of below it. */
export const WIDE_STAGE = 600;
const FIT = { maxScale: 2.3, maxW: 520, maxH: 560 } as const;

/** Scene viewBox (IslandScene `viewBox="0 0 1000 820"`, preserveAspectRatio meet). */
const VIEW_W = 1000;
const VIEW_H = 820;
// Clears the header and compact island index in island.css.
const HEADER_PX = 174;
// Mirrors `.panel` in the `@container (max-width: 600px)` block of island.css: max-height 52%, bottom 12px.
const SHEET_FRACTION = 0.52;
const SHEET_GAP_PX = 24; // sheet bottom margin (12) + breathing room (12)
// Mirrors `.panel` in island.css: `right: 16px; width: min(340px, 46%)`.
const PANEL_MAX_W = 340;
const PANEL_FRACTION = 0.46;
const PANEL_INSET_PX = 16;
const SIDE_GAP_PX = 16; // breathing room between building and side panel

const valid = (n: number) => Number.isFinite(n) && n > 0;

/** Move the entire rendered scene in CSS pixels, preserving its SVG letterbox. */
export function viewportCamera(camera: Camera, width: number, height: number): Camera {
  const scale = Math.min(width / VIEW_W, height / VIEW_H);
  const x = (width - VIEW_W * scale) / 2;
  const y = (height - VIEW_H * scale) / 2;
  return {
    k: camera.k,
    tx: camera.tx * scale + x * (1 - camera.k),
    ty: camera.ty * scale + y * (1 - camera.k),
  };
}

/**
 * Camera that flies a building (bbox in scene units) clear of the panel. The stage letterboxes
 * the viewBox (meet), so both layouts work in pixels and convert to scene units:
 * - Wide: centred in the band left of the side panel, below the header, band capping the zoom.
 * - Narrow: centred in the band between the header and the bottom sheet, band capping the zoom.
 * Non-positive or non-finite stage sizes return the identity camera.
 */
export function cameraFor(bbox: BBox, stageWidth: number, stageHeight: number, section?: SectionKey): Camera {
  if (!valid(stageWidth) || !valid(stageHeight)) return IDENTITY_CAMERA;
  const s = Math.min(stageWidth / VIEW_W, stageHeight / VIEW_H);
  const ox = (stageWidth - VIEW_W * s) / 2;
  const oy = (stageHeight - VIEW_H * s) / 2;
  const top = HEADER_PX;
  if (section === "work") {
    const bottom = Math.max(top + 1, stageHeight - 70);
    return fitCamera(bbox, {
      target: [VIEW_W / 2, ((top + bottom) / 2 - oy) / s],
      maxScale: FIT.maxScale,
      maxW: Math.min(880, (stageWidth - 24) / s),
      maxH: (bottom - top) / s,
    });
  }
  if (stageWidth > WIDE_STAGE) {
    const panelLeft = stageWidth - PANEL_INSET_PX - Math.min(PANEL_MAX_W, PANEL_FRACTION * stageWidth);
    const right = panelLeft - SIDE_GAP_PX;
    const bottom = Math.max(top + 120, stageHeight - PANEL_INSET_PX - 8);
    return fitCamera(bbox, {
      target: [((right / 2) - ox) / s, ((top + bottom) / 2 - oy) / s],
      maxScale: FIT.maxScale,
      maxW: Math.min(FIT.maxW, right / s),
      maxH: Math.min(FIT.maxH, (bottom - top) / s),
    });
  }
  const bottom = Math.max(top + 120, stageHeight * (1 - SHEET_FRACTION) - SHEET_GAP_PX);
  return fitCamera(bbox, {
    target: [VIEW_W / 2, ((top + bottom) / 2 - oy) / s],
    maxScale: FIT.maxScale,
    maxW: (stageWidth - 32) / s,
    maxH: (bottom - top) / s,
  });
}

/** URL reflecting the open section, for history.replaceState. */
export function urlFor(key: SectionKey | null, pathname: string, search = "", hash = ""): string {
  const params = new URLSearchParams(search);
  if (key) params.set("at", key);
  else params.delete("at");
  const q = params.toString();
  return `${pathname}${q ? `?${q}` : ""}${hash}`;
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
