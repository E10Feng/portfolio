import { SceneDefs } from "./SceneDefs";
import { Island } from "./Island";
import { PodTower } from "./PodTower";
import { FieldLab } from "./FieldLab";
import { SporeLibrary } from "./SporeLibrary";
import { LapPool } from "./LapPool";
import { PostBox } from "./PostBox";

/** The whole floating island. Buildings paint back → front, matching SECTION_ORDER. */
export function IslandScene() {
  return (
    <svg viewBox="0 0 1000 820" role="group" aria-label="Floating island. Tower pods open projects. Other buildings open sections.">
      <SceneDefs />
      <g data-cam="">
        <g className="bob">
          <Island />
          <PodTower />
          <FieldLab />
          <SporeLibrary />
          <LapPool />
          <PostBox />
        </g>
      </g>
    </svg>
  );
}
