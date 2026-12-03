import { BUILDINGS, type SectionKey } from "@/components/island/buildings";
import { about as aboutData, type About } from "@/data/about";
import { contactLinks, type ContactLink } from "@/data/contact";
import { projects } from "@/data/projects";
import { resumeItems } from "@/data/resume";
import { getAllThoughts, type Thought } from "@/lib/thoughts";
import type { ProjectItem, ResumeItem } from "@/types";

export interface SectionItem {
  title: string;
  meta: string;
  blurb: string;
  href?: string;
  external?: boolean;
}

export interface Section {
  key: SectionKey;
  kicker: string;
  heading: string;
  intro: string;
  items: SectionItem[];
  empty?: string;
  more?: { label: string; href: string };
}

export type SectionMap = Record<SectionKey, Section>;

export interface SectionInput {
  projects: ProjectItem[];
  resume: ResumeItem[];
  thoughts: Pick<Thought, "slug" | "title" | "date" | "excerpt">[];
  about: About;
  contact: ContactLink[];
}

const LABELS: Record<SectionKey, string> = {
  work: "Work",
  experience: "Experience",
  writing: "Writing",
  about: "About",
  contact: "Contact",
};

const kicker = (key: SectionKey) => `${BUILDINGS[key].name} · ${LABELS[key]}`;

const monthYear = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** "May 2026"; "" for a missing or malformed date (Intl throws RangeError on those). */
function formatMonthYear(date: string | undefined): string {
  const d = new Date(date as string);
  return Number.isNaN(d.getTime()) ? "" : monthYear.format(d);
}

export function buildSections(input: SectionInput): SectionMap {
  const sortKey = (p: ProjectItem) => p.date ?? `${p.year}-01-01`;
  const work = [...input.projects]
    .sort((a, b) => sortKey(b).localeCompare(sortKey(a)))
    .map((p): SectionItem => ({
      title: p.title,
      meta: String(p.year),
      blurb: p.description,
      href: `/projects/${p.id}`,
    }));

  return {
    work: {
      key: "work",
      kicker: kicker("work"),
      heading: "Things I’ve grown",
      intro: "Each pod is a project. Pick one to open its case study.",
      items: work,
    },
    experience: {
      key: "experience",
      kicker: kicker("experience"),
      heading: "Where I’ve worked",
      intro: "From wet lab to mission systems to clinical AI.",
      items: input.resume.map((r): SectionItem => ({
        title: r.organization,
        meta: `${r.startDate} – ${r.endDate}`,
        blurb: `${r.role} · ${r.location}`,
        href: `/resume/${r.id}`,
      })),
    },
    writing: {
      key: "writing",
      kicker: kicker("writing"),
      heading: "Notes & thoughts",
      intro: "Ideas released into the network.",
      items: input.thoughts.map((t): SectionItem => ({
        title: t.title,
        meta: formatMonthYear(t.date),
        blurb: t.excerpt,
        href: `/thoughts/${t.slug}`,
      })),
      empty: "No posts yet. Check back soon.",
      more: { label: "All writing", href: "/thoughts" },
    },
    about: {
      key: "about",
      kicker: kicker("about"),
      heading: "Three disciplines",
      intro: input.about.pitch,
      items: input.about.disciplines.map((d): SectionItem => ({ ...d })),
    },
    contact: {
      key: "contact",
      kicker: kicker("contact"),
      heading: "Send a message",
      intro: "Open to full-time roles. Detroit or remote.",
      items: input.contact.map((c): SectionItem => ({
        title: c.label,
        meta: c.meta,
        blurb: c.display,
        href: c.href,
        external: true,
      })),
    },
  };
}

export function getSections(): SectionMap {
  return buildSections({
    projects,
    resume: resumeItems,
    thoughts: getAllThoughts(),
    about: aboutData,
    contact: contactLinks,
  });
}

// Defined beside the stage helpers so client components can import it without this module's fs readers.
export { parseAt } from "@/components/island/stage";
