"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { THEME_STORAGE_KEY, type Theme } from "@/lib/theme"

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("day")

  useEffect(() => {
    const current = document.documentElement.dataset.theme
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync from pre-paint DOM attribute (SSR-safe)
    if (current === "night") setTheme("night")
  }, [])

  function flip() {
    const next: Theme = theme === "night" ? "day" : "night"
    document.documentElement.dataset.theme = next
    setTheme(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {}
  }

  return (
    <button
      type="button"
      className="toggle"
      aria-pressed={theme === "night"}
      aria-label={theme === "night" ? "Switch to day" : "Switch to night"}
      onClick={flip}
    >
      {theme === "night" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  )
}
