import Link from "next/link";
import type { ReactNode } from "react";
import { BUILDINGS, type SectionKey } from "@/components/island/buildings";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { BuildingVignette } from "./BuildingVignette";

interface Props {
  section: SectionKey;
  back?: { href: string; label: string };
  children: ReactNode;
}

export function DetailShell({ section, back, children }: Props) {
  const b = BUILDINGS[section];
  const link = back ?? { href: `/?at=${section}`, label: `← back to the ${b.name}` };
  return (
    <main className="island-root detail-root min-h-screen px-6 py-6">
      <div className="detail-fade mx-auto max-w-3xl">
        <div className="mb-10 flex items-center justify-between">
          <Link href="/" className="font-display text-lg font-bold text-ink">
            Ethan Feng
          </Link>
          <ThemeToggle />
        </div>
        <Link
          href={link.href}
          className="mb-6 inline-block font-sans text-sm text-ink-dim transition-colors hover:text-accent-ink"
        >
          {link.label}
        </Link>
        <div className="mb-6 flex items-end">
          <BuildingVignette section={section} className="h-[120px] w-auto" />
        </div>
        <div className="rounded-[22px] border border-panel-line bg-panel p-6 backdrop-blur sm:p-10">
          {children}
        </div>
      </div>
    </main>
  );
}
