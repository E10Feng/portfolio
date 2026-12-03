import { HomeHeader } from "@/components/island/HomeHeader"
import { IndexStrip } from "@/components/island/IndexStrip"
import { IslandScene } from "@/components/island/IslandScene"
import { IslandStage } from "@/components/island/IslandStage"
import { NightAmbience } from "@/components/island/NightAmbience"
import { getSections } from "@/lib/sections"

export default function Home() {
  const sections = getSections()
  return (
    <>
      <a href="#index" className="skip-link">Skip to index</a>
      <main className="island-root">
        <NightAmbience />
        <HomeHeader />
        <div className="stage-wrap">
          <IslandStage sections={sections}>
            <IslandScene />
          </IslandStage>
          <p className="hint-line mono">tap a building to explore</p>
        </div>
        <IndexStrip sections={sections} />
      </main>
    </>
  )
}
