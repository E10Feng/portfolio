import type { Point } from "@/lib/iso";

export type SectionKey = "work" | "experience" | "writing" | "about" | "contact";

/** Back → front: paint order, DOM order and tab order. */
export const SECTION_ORDER: SectionKey[] = ["work", "experience", "writing", "about", "contact"];

export type Building = {
  name: string;
  kicker: string;
  /**
   * Label tag bottom-centre, in scene units. Matches where the mockup's
   * getBBox()-based placement puts each label (12px above the building).
   */
  anchor: Point;
  /**
   * Detail-page viewBox [x, y, w, h]: union of the building's day and night getBBox()
   * (label excluded, idle animations frozen), padded by 12.
   */
  vignette: [number, number, number, number];
};

export const BUILDINGS: Record<SectionKey, Building> = {
  work: { name: "Pod Tower", kicker: "PROJECTS", anchor: [499, 60], vignette: [409, 62, 169, 324] },
  experience: { name: "Field Lab", kicker: "EXPERIENCE", anchor: [720, 307], vignette: [581, 309, 251, 197] },
  writing: { name: "Spore Library", kicker: "WRITING", anchor: [312, 307], vignette: [213, 292, 198, 224] },
  about: { name: "Lap Pool", kicker: "ABOUT", anchor: [521, 437], vignette: [407, 439, 227, 171] },
  contact: { name: "Post", kicker: "CONTACT", anchor: [508, 512], vignette: [446, 514, 133, 131] },
};
