"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { cameraTransform, IDENTITY_CAMERA, type BBox } from "@/lib/iso";
import { prefersReducedMotion } from "@/lib/motionPreferences";
import type { SectionMap } from "@/lib/sections";
import { SECTION_ORDER, type SectionKey } from "./buildings";
import { IslandIndex } from "./IslandIndex";
import { SectionPanel } from "./SectionPanel";
import { cameraFor, parseAt, urlFor } from "./stage";

const HINT_MS = 3200;
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window.matchMedia !== "function") return () => {};
  const mq = window.matchMedia(REDUCE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const asKey = (v: string | null): SectionKey | null =>
  v && (SECTION_ORDER as string[]).includes(v) ? (v as SectionKey) : null;

/**
 * Client shell around the server-rendered island: camera fly-to, the section panel,
 * keyboard handling and `?at=` sync. `children` is the scene (`<IslandScene/>`); its
 * `[data-cam]` and `[data-section]` nodes are found through this component's root.
 */
export function IslandStage({ sections, children }: { sections: SectionMap; children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<SectionKey | null>(null);
  const [hint, setHint] = useState(true);
  const instant = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);

  // Imperative mirrors of the open state, read by DOM listeners.
  const activeRef = useRef<SectionKey | null>(null);
  const openerRef = useRef<HTMLElement | SVGElement | null>(null);
  const focusHeadingRef = useRef(false);
  const bboxes = useRef(new Map<SectionKey, BBox>());

  const hotspot = useCallback(
    (key: SectionKey) => rootRef.current?.querySelector<SVGGraphicsElement>(`[data-section="${key}"]`) ?? null,
    [],
  );

  /**
   * Building bbox in scene units (the camera's space), cached per section. Labels and
   * night-only mutations are excluded (display:none drops them from getBBox) so framing is the
   * same in both themes and mid-grow, and matches the mockup's day-geometry camera.
   */
  const measure = useCallback(
    (key: SectionKey): BBox | null => {
      const hit = bboxes.current.get(key);
      if (hit) return hit;
      const g = hotspot(key);
      if (!g) return null;
      const skip = [...g.querySelectorAll<SVGElement>(":scope > .tag, .pod-label, .n-only")];
      skip.forEach((el) => (el.style.display = "none"));
      const b = g.getBBox();
      skip.forEach((el) => (el.style.display = ""));
      if (!(b.width > 0 && b.height > 0)) return null; // not laid out yet; retry next time
      const bbox = { x: b.x, y: b.y, width: b.width, height: b.height };
      bboxes.current.set(key, bbox);
      return bbox;
    },
    [hotspot],
  );

  const applyCamera = useCallback(
    (key: SectionKey | null) => {
      const root = rootRef.current;
      const cam = root?.querySelector<SVGGElement>("[data-cam]");
      if (!root || !cam) return;
      const bbox = key && measure(key);
      cam.style.transform = cameraTransform(bbox ? cameraFor(bbox, root.clientWidth, root.clientHeight) : IDENTITY_CAMERA);
    },
    [measure],
  );

  const markHot = useCallback((key: SectionKey | null) => {
    rootRef.current
      ?.querySelectorAll("[data-section]")
      .forEach((h) => {
        const on = h.getAttribute("data-section") === key;
        h.classList.toggle("on", on);
        if (h.hasAttribute("aria-expanded")) h.setAttribute("aria-expanded", String(on));
      });
  }, []);

  const open = useCallback(
    (key: SectionKey, opener?: HTMLElement) => {
      activeRef.current = key;
      const building = hotspot(key);
      openerRef.current = opener ?? (key === "work" ? building?.querySelector<SVGAElement>(".pod-link") ?? null : building);
      focusHeadingRef.current = true;
      applyCamera(key);
      markHot(key);
      history.replaceState(null, "", urlFor(key, location.pathname, location.search, location.hash));
      setActive(key);
    },
    [applyCamera, hotspot, markHot],
  );

  const close = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = null;
    focusHeadingRef.current = false;
    applyCamera(null);
    markHot(null);
    history.replaceState(null, "", urlFor(null, location.pathname, location.search, location.hash));
    setActive(null);
    // Return focus before the panel turns inert, so it is never stranded inside it.
    openerRef.current?.focus({ preventScroll: true });
    openerRef.current = null;
  }, [applyCamera, markHot]);

  // Clicks, Enter/Space, Esc and resize.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const hotFrom = (target: EventTarget | null) => {
      const el = target instanceof Element ? target.closest('[data-section][role="button"]') : null;
      return el && root.contains(el) ? el : null;
    };
    const onClick = (e: MouseEvent) => {
      const key = asKey(hotFrom(e.target)?.getAttribute("data-section") ?? null);
      if (!key) return;
      if (activeRef.current === key) close();
      else open(key);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const hot = hotFrom(e.target);
      if (!hot || hot !== e.target) return; // only the focused hotspot itself
      const key = asKey(hot.getAttribute("data-section"));
      if (!key) return;
      e.preventDefault(); // Space would scroll the page
      if (activeRef.current === key) close();
      else open(key);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    // Open the index's section links in place and keep normal navigation for modified clicks.
    const onIndexLink = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("#index a[href^='/?at=']") : null;
      const key = a && asKey(parseAt(new URL(a.href).search));
      if (!a || !key) return;
      e.preventDefault();
      e.stopPropagation(); // capture phase: keep next/link from also pushing a route
      if (activeRef.current === key) close();
      else open(key, a);
    };
    const ro = new ResizeObserver(() => {
      if (activeRef.current) applyCamera(activeRef.current);
    });
    root.addEventListener("click", onClick);
    root.addEventListener("click", onIndexLink, true);
    root.addEventListener("keydown", onKeyDown);
    window.addEventListener("keydown", onEsc);
    ro.observe(root);
    return () => {
      root.removeEventListener("click", onClick);
      root.removeEventListener("click", onIndexLink, true);
      root.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keydown", onEsc);
      ro.disconnect();
    };
  }, [applyCamera, close, open]);

  // After the first frame (getBBox needs layout): measure every building up front, so the brief
  // display toggle in measure() happens before anyone is watching, then honour `?at=<key>`.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      SECTION_ORDER.forEach(measure);
      const key = parseAt(location.search);
      if (key) open(key);
    });
    return () => cancelAnimationFrame(id);
  }, [measure, open]);

  // Labels show for a moment on load, then only on hover/focus.
  useEffect(() => {
    const id = setTimeout(() => setHint(false), HINT_MS);
    return () => clearTimeout(id);
  }, []);

  // After the panel renders (and stops being inert), move focus to its heading.
  useEffect(() => {
    if (!active || !focusHeadingRef.current) return;
    focusHeadingRef.current = false;
    rootRef.current?.querySelector<HTMLElement>(".panel h2")?.focus({ preventScroll: true });
  }, [active]);

  const cls = ["stage", hint && "hint", active && "zoomed", instant && "instant"].filter(Boolean).join(" ");
  return (
    <div ref={rootRef} className={cls}>
      <IslandIndex active={active} />
      {children}
      <SectionPanel section={active ? sections[active] : null} onClose={close} />
    </div>
  );
}
