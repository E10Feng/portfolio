import Link from "next/link"
import { SECTION_ORDER } from "./buildings"
import type { SectionMap } from "@/lib/sections"

export function IndexStrip({ sections }: { sections: SectionMap }) {
  return (
    <nav aria-label="Index" id="index" className="index-strip">
      {SECTION_ORDER.map((key) => {
        const s = sections[key]
        return (
          <section key={key} className="index-col">
            <h2>
              <Link href={`/?at=${key}`}>{s.kicker}</Link>
            </h2>
            <ul>
              {s.items.map((it) => (
                <li key={it.title}>
                  {it.href ? (
                    it.external ? (
                      <a href={it.href} target="_blank" rel="noopener noreferrer">{it.title}</a>
                    ) : (
                      <Link href={it.href}>{it.title}</Link>
                    )
                  ) : (
                    <span>{it.title}</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </nav>
  )
}
