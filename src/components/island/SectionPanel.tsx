"use client";

import { useState } from "react";
import Link from "next/link";
import type { Section, SectionItem } from "@/lib/sections";

function ItemBody({ item }: { item: SectionItem }) {
  return (
    <>
      <b>{item.title}</b>
      <em className="mono">{item.meta}</em>
      <span>{item.blurb}</span>
    </>
  );
}

function Item({ item }: { item: SectionItem }) {
  if (!item.href) {
    return (
      <div className="item">
        <ItemBody item={item} />
      </div>
    );
  }
  if (item.external) {
    // Only web links open a new tab; mailto:/tel: hand off to the OS.
    const web = /^https?:/i.test(item.href);
    return (
      <a className="item" href={item.href} {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        <ItemBody item={item} />
      </a>
    );
  }
  return (
    <Link className="item" href={item.href}>
      <ItemBody item={item} />
    </Link>
  );
}

/** Slide-out panel for the open building. Closed → off-screen and inert (nothing inside is focusable). */
export function SectionPanel({ section, onClose }: { section: Section | null; onClose: () => void }) {
  // Keep rendering the last section while the panel slides out, instead of blanking mid-transition.
  // (Adjusting state during render is React's sanctioned "derive from previous props" pattern.)
  const [last, setLast] = useState(section);
  if (section && section !== last) setLast(section);
  const shown = section ?? last;
  const open = section !== null;

  return (
    <aside id="section-panel" className={open ? "panel open" : "panel"} aria-live="polite" inert={!open}>
      {shown && (
        <>
          <button type="button" className="x" aria-label="Back to island" onClick={onClose}>
            ×
          </button>
          <div className="k mono">{shown.kicker}</div>
          <h2 tabIndex={-1}>{shown.heading}</h2>
          <p>{shown.intro}</p>
          {shown.items.length > 0 ? (
            <div className="items">
              {shown.items.map((item) => (
                <Item key={`${item.title}|${item.href ?? ""}`} item={item} />
              ))}
            </div>
          ) : (
            shown.empty && <p className="empty">{shown.empty}</p>
          )}
          {shown.more && (
            <Link className="more mono" href={shown.more.href}>
              {shown.more.label} →
            </Link>
          )}
        </>
      )}
    </aside>
  );
}
