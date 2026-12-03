import Link from "next/link";
import { BUILDINGS, type SectionKey } from "./buildings";
import type { Section, SectionMap } from "@/lib/sections";

const GROUPS: SectionKey[][] = [
  ["work", "writing"],
  ["experience", "about", "contact"],
];

function IndexSection({ section }: { section: Section }) {
  const label = BUILDINGS[section.key].kicker.toLowerCase();
  return (
    <section className="island-index-section">
      <h2>
        <Link href={`/?at=${section.key}`}>{label[0].toUpperCase() + label.slice(1)}</Link>
      </h2>
      {section.items.length > 0 && (
        <ul>
          {section.items.map((item) => (
            <li key={item.title}>
              {item.href ? (
                item.external ? (
                  <a href={item.href} {...(/^https?:/i.test(item.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{item.title}</a>
                ) : (
                  <Link href={item.href}>{item.title}</Link>
                )
              ) : (
                <span>{item.title}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      {section.more && (
        <Link className="index-more" href={section.more.href}>{section.more.label} →</Link>
      )}
    </section>
  );
}

export function IslandIndex({ sections }: { sections: SectionMap }) {
  return (
    <nav aria-label="Island index" id="index" tabIndex={-1} className="island-index">
      {GROUPS.map((group) => (
        <div key={group[0]} className="island-index-group">
          {group.map((key) => <IndexSection key={key} section={sections[key]} />)}
        </div>
      ))}
    </nav>
  );
}
