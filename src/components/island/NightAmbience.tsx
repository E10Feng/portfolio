"use client";

import { useEffect, useRef } from "react";

const COUNT = 60;
const COLORS = ["62,242,224", "255,79,163", "184,255,74", "255,177,59"];
const SPRITE_SIZE = 48;
const FRAME_MS = 1000 / 60;

type Spore = { x: number; y: number; r: number; v: number; ph: number; color: number };

const isNight = () => document.documentElement.dataset.theme === "night";

function makeGlow(color: string) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = SPRITE_SIZE;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;
  const radius = SPRITE_SIZE / 2;
  const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, `rgba(${color},0.9)`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return sprite;
}

/**
 * Night mist and drifting spores, scoped to the stage area (mockup 174–180, 576–605).
 * The spore loop only runs at night with the tab visible and the canvas on screen, and never
 * under reduced motion.
 */
export function NightAmbience() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let glows: HTMLCanvasElement[] | undefined;

    let W = 0;
    let H = 0;
    let sd = 9; // seeded Park–Miller RNG: same field on every load, no Math.random
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    // Positions are stored as fractions until the first size, then kept in px and rescaled on resize.
    const spores: Spore[] = Array.from({ length: COUNT }, () => ({
      x: rnd(),
      y: rnd(),
      r: 0.6 + rnd() * 1.8,
      v: 0.15 + rnd() * 0.4,
      ph: rnd() * 6.28,
      color: Math.floor(rnd() * COLORS.length),
    }));

    const size = () => {
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return; // not laid out; keep the last size
      if (W === r.width && H === r.height) return;
      const sx = W ? r.width / W : r.width;
      const sy = H ? r.height / H : r.height;
      for (const p of spores) {
        p.x *= sx;
        p.y *= sy;
      }
      W = r.width;
      H = r.height;
      // Soft halos can use a smaller backing buffer even on high-DPI displays.
      const scale = Math.min(1, 1600 / W, 900 / H);
      cv.width = Math.max(1, Math.round(W * scale));
      cv.height = Math.max(1, Math.round(H * scale));
      ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    };

    let t = 0;
    let raf = 0;
    let lastFrame: number | null = null;
    const draw = (elapsed: number) => {
      glows ??= COLORS.map(makeGlow);
      t += elapsed / 1000;
      const step = elapsed / FRAME_MS;
      ctx.clearRect(0, 0, W, H);
      for (const p of spores) {
        p.y -= p.v * step;
        p.x += Math.sin(t + p.ph) * 0.3 * step;
        if (p.y < -8) {
          p.y = H + 8;
          p.x = rnd() * W;
        }
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + p.ph);
        const radius = p.r * 5;
        ctx.drawImage(glows[p.color], p.x - radius, p.y - radius, radius * 2, radius * 2);
      }
    };
    let onScreen = true; // IntersectionObserver keeps this current
    const runnable = () => !motion?.matches && !document.hidden && onScreen && isNight();
    const tick = (now: number) => {
      raf = 0;
      if (!runnable()) return; // paused; start() resumes
      draw(lastFrame === null ? FRAME_MS : Math.min(now - lastFrame, 50));
      lastFrame = now;
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf && runnable()) raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      lastFrame = null;
    };
    // Going to day just freezes the last frame; the canvas fades out with --night.
    const sync = () => (runnable() ? start() : stop());

    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", sync);
    motion?.addEventListener("change", sync);
    // Pause while the stage is scrolled out of view.
    const io = typeof IntersectionObserver === "function"
      ? new IntersectionObserver((entries) => {
          onScreen = entries[entries.length - 1].isIntersecting;
          sync();
        })
      : null;
    io?.observe(cv);
    start();

    return () => {
      stop();
      ro.disconnect();
      mo.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion?.removeEventListener("change", sync);
    };
  }, []);

  return (
    <>
      <div className="mist" aria-hidden="true" />
      <canvas ref={canvasRef} className="spores" aria-hidden="true" />
    </>
  );
}
