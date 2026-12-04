import ThemeToggle from "@/components/theme/ThemeToggle"

export function HomeHeader() {
  return (
    <header className="top">
      <div className="who">
        <h1>Ethan Feng</h1>
        <p>
          WashU Swammer,<br />
          FDAI @ Makai Labs,<br />
          and someone who believes in AI for good
        </p>
      </div>
      <div className="ctrls">
        <span className="status mono">
          <i aria-hidden="true" />
          incoming Jan 2027
        </span>
        <ThemeToggle />
      </div>
    </header>
  )
}
