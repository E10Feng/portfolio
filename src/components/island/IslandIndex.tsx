import Link from "next/link";
import { FileText, Github, Linkedin, type LucideIcon } from "lucide-react";
import { contactLinks } from "@/data/contact";
import { BUILDINGS, SECTION_ORDER, type SectionKey } from "./buildings";

const shortcutIcons: Partial<Record<string, LucideIcon>> = {
  GitHub: Github,
  LinkedIn: Linkedin,
  Résumé: FileText,
};

export function IslandIndex({ active }: { active: SectionKey | null }) {
  return (
    <nav aria-label="Island index" id="index" tabIndex={-1} className="island-index">
      <div className="island-categories">
        {SECTION_ORDER.map((key) => (
          <Link
            key={key}
            href={`/?at=${key}`}
            data-index-section={key}
            aria-controls={key === "work" ? "pod-projects" : "section-panel"}
            aria-expanded={active === key}
          >
            {BUILDINGS[key].kicker}
          </Link>
        ))}
      </div>
      {!active && (
        <div className="island-shortcuts">
          {contactLinks.map(({ label, href }) => {
            const Icon = shortcutIcons[label];
            if (!Icon) return null;
            return (
              <a key={label} href={href} data-index-shortcut={label} aria-label={label} title={label}>
                <Icon size={20} aria-hidden="true" />
              </a>
            );
          })}
        </div>
      )}
    </nav>
  );
}
