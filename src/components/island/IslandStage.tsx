"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { cameraTransform, IDENTITY_CAMERA, type BBox } from "@/lib/iso";
import { prefersReducedMotion } from "@/lib/motionPreferences";
import type { SectionMap } from "@/lib/sections";
import { SECTION_ORDER, type SectionKey } from "./buildings";
import { IslandIndex } from "./IslandIndex";
import { PodProjectsOpen } from "./PodProjectLayer";
import { SectionPanel } from "./SectionPanel";
import { cameraFor, parseAt, urlFor, viewportCamera } from "./stage";

const HINT_MS = 3200;
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const CATEGORY_LINKS = "#index [data-index-section]";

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
  const cameraRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<SectionKey | null>(null);
  const [hint, setHint] = useState(true);
  const instant = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);

  // Imperative mirrors of the open state, read by DOM listeners.
  const activeRef = useRef<SectionKey | null>(null);
  const openerRef = useRef<HTMLElement | SVGElement | null>(null);
  const focusHeadingRef = useRef(false);
  const bboxes = useRef(new Map<SectionKey, BBox>());
  const categoryPositions = useRef(new Map<HTMLElement, DOMRect>());
  const categoryAnimations = useRef(new Map<HTMLElement, Animation>());

  const captureCategories = useCallback(() => {
    categoryPositions.current.clear();
    if (prefersReducedMotion()) return;
    rootRef.current?.querySelectorAll<HTMLElement>(CATEGORY_LINKS).forEach((link) => {
      categoryPositions.current.set(link, link.getBoundingClientRect());
    });
  }, []);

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
      const skip = [...g.querySelectorAll<SVGElement>(":scope > .tag, .n-only")];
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
      const cam = cameraRef.current;
      if (!root || !cam) return;
      let bbox = key && measure(key);
      const labels = key === "work" ? root.querySelector<SVGGElement>("#pod-projects")?.getBBox() : null;
      if (bbox && labels && labels.width > 0) {
        const x = Math.min(bbox.x, labels.x);
        const y = Math.min(bbox.y, labels.y);
        bbox = {
          x, y,
          width: Math.max(bbox.x + bbox.width, labels.x + labels.width) - x,
          height: Math.max(bbox.y + bbox.height, labels.y + labels.height) - y,
        };
      }
      const { clientWidth: width, clientHeight: height } = root;
      const camera = bbox ? viewportCamera(cameraFor(bbox, width, height, key ?? undefined), width, height) : IDENTITY_CAMERA;
      cam.style.transform = cameraTransform(camera);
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
        if (h.getAttribute("data-section") === "work") h.setAttribute("tabindex", on ? "-1" : "0");
      });
  }, []);

  const open = useCallback(
    (key: SectionKey, opener?: HTMLElement) => {
      captureCategories();
      activeRef.current = key;
      openerRef.current = opener ?? hotspot(key);
      focusHeadingRef.current = true;
      if (key !== "work") applyCamera(key);
      markHot(key);
      history.replaceState(null, "", urlFor(key, location.pathname, location.search, location.hash));
      setActive(key);
    },
    [applyCamera, captureCategories, hotspot, markHot],
  );

  const close = useCallback(() => {
    if (!activeRef.current) return;
    captureCategories();
    activeRef.current = null;
    focusHeadingRef.current = false;
    applyCamera(null);
    markHot(null);
    history.replaceState(null, "", urlFor(null, location.pathname, location.search, location.hash));
    setActive(null);
    // Return focus before the panel turns inert, so it is never stranded inside it.
    openerRef.current?.focus({ preventScroll: true });
    openerRef.current = null;
  }, [applyCamera, captureCategories, markHot]);

  // Clicks, Enter/Space, Esc and resize.
  useEffect(() => {
    const root = rootRef.current;
    const camera = cameraRef.current;
    if (!root || !camera) return;
    const onCameraTransition = (event: TransitionEvent) => {
      if (event.target === camera && event.propertyName === "transform") {
        camera.classList.toggle("camera-moving", event.type === "transitionrun");
      }
    };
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
    camera.addEventListener("transitionrun", onCameraTransition);
    camera.addEventListener("transitionend", onCameraTransition);
    camera.addEventListener("transitioncancel", onCameraTransition);
    window.addEventListener("keydown", onEsc);
    ro.observe(root);
    return () => {
      root.removeEventListener("click", onClick);
      root.removeEventListener("click", onIndexLink, true);
      root.removeEventListener("keydown", onKeyDown);
      camera.removeEventListener("transitionrun", onCameraTransition);
      camera.removeEventListener("transitionend", onCameraTransition);
      camera.removeEventListener("transitioncancel", onCameraTransition);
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

  // Move focus into the opened view after it becomes available.
  useEffect(() => {
    if (!active || !focusHeadingRef.current) return;
    focusHeadingRef.current = false;
    rootRef.current?.querySelector<HTMLElement | SVGElement>(
      active === "work" ? ".pod-link" : ".panel h2",
    )?.focus({ preventScroll: true });
  }, [active]);

  const workOpen = active === "work";
  useLayoutEffect(() => {
    if (workOpen) applyCamera("work");
  }, [applyCamera, workOpen]);

  useLayoutEffect(() => {
    // Measure the destination in the new layout, then animate from the last visible positions.
    // Capturing before the state change also handles reversing the zoom midway through.
    const animations = categoryAnimations.current;
    const positions = categoryPositions.current;
    if (!instant) {
      positions.forEach((from, link) => {
        const to = link.getBoundingClientRect();
        if (!to.width || !to.height || typeof link.animate !== "function") return;
        const x = from.left + (from.width - to.width) / 2 - to.left;
        const y = from.top + (from.height - to.height) / 2 - to.top;
        if (Math.abs(x) + Math.abs(y) + Math.abs(from.width - to.width) + Math.abs(from.height - to.height) < 1) return;
        const animation = link.animate([
          { transform: `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height})` },
          { transform: "none" },
        ], { duration: 540, easing: "cubic-bezier(.4,0,.2,1)" });
        animations.set(link, animation);
        animation.onfinish = () => {
          if (animations.get(link) === animation) animations.delete(link);
        };
      });
    }
    positions.clear();
    return () => {
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    };
  }, [active, instant]);

  const cls = ["stage", hint && "hint", active && "zoomed", workOpen && "work-zoomed", instant && "instant"].filter(Boolean).join(" ");
  return (
    <div ref={rootRef} className={cls}>
      <IslandIndex active={active} />
      <div ref={cameraRef} data-cam="">
        <PodProjectsOpen.Provider value={workOpen}>{children}</PodProjectsOpen.Provider>
      </div>
      {workOpen && <button className="tower-back" type="button" onClick={close}>Back to island</button>}
      <SectionPanel section={active && !workOpen ? sections[active] : null} onClose={close} />
    </div>
  );
}
