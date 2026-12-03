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
        <HomeHeader />
        <div className="stage-wrap">
          <div className="stars" aria-hidden="true" />
          <div className="aurora" aria-hidden="true" />
          <div className="cloud" aria-hidden="true" style={{ left: "6%", top: "30%", width: 130, height: 34 }} />
          <div className="cloud" aria-hidden="true" style={{ left: "70%", top: "20%", width: 170, height: 40, animationDuration: "80s" }} />
          <div className="cloud" aria-hidden="true" style={{ left: "58%", top: "78%", width: 120, height: 30, animationDuration: "70s" }} />
          <IslandStage sections={sections}>
            <IslandScene />
          </IslandStage>
          <NightAmbience />
          <p className="hint-line mono">tap a building to explore</p>
        </div>
        <IndexStrip sections={sections} />
      </main>
    </>
  )
}
