import ThemeToggle from "@/components/theme/ThemeToggle"

export function HomeHeader() {
  return (
    <header className="top">
      <div className="who">
        <h1>Ethan Feng</h1>
        <p>AI engineer · computational biologist · swimmer</p>
      </div>
      <div className="ctrls">
        <span className="status mono">
          <i aria-hidden="true" />
          open to roles
        </span>
        <ThemeToggle />
      </div>
    </header>
  )
}
