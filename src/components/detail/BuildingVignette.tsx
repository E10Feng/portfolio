import { BUILDINGS, type SectionKey } from "@/components/island/buildings";
import { SceneDefs } from "@/components/island/SceneDefs";
import { PodTower } from "@/components/island/PodTower";
import { FieldLab } from "@/components/island/FieldLab";
import { SporeLibrary } from "@/components/island/SporeLibrary";
import { LapPool } from "@/components/island/LapPool";
import { PostBox } from "@/components/island/PostBox";

const COMPONENTS: Record<SectionKey, (p: { interactive?: boolean }) => React.ReactNode> = {
  work: PodTower,
  experience: FieldLab,
  writing: SporeLibrary,
  about: LapPool,
  contact: PostBox,
};

/** A small, non-interactive rendering of one island building. */
export function BuildingVignette({ section, className }: { section: SectionKey; className?: string }) {
  const Building = COMPONENTS[section];
  return (
    <svg viewBox={BUILDINGS[section].vignette.join(" ")} aria-hidden="true" className={className}>
      <SceneDefs />
      <Building interactive={false} />
    </svg>
  );
}
