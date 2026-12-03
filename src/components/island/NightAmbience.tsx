"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motionPreferences";

const COUNT = 60;
const COLORS = ["62,242,224", "255,79,163", "184,255,74", "255,177,59"];

type Spore = { x: number; y: number; r: number; v: number; ph: number; c: string };

const isNight = () => document.documentElement.dataset.theme === "night";

/**
 * Night mist and drifting spores, scoped to the stage area (mockup 174–180, 576–605).
 * The spore loop only runs at night with the tab visible and the canvas on screen, and never
 * under reduced motion.
 */
export function NightAmbience() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;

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
      c: COLORS[Math.floor(rnd() * COLORS.length)],
    }));

    const size = () => {
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return; // not laid out; keep the last size
      const d = Math.min(window.devicePixelRatio || 1, 2);
      const sx = W ? r.width / W : r.width;
      const sy = H ? r.height / H : r.height;
      for (const p of spores) {
        p.x *= sx;
        p.y *= sy;
      }
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };

    let t = 0;
    let raf = 0;
    const draw = () => {
      t += 0.016;
      ctx.clearRect(0, 0, W, H);
      for (const p of spores) {
        p.y -= p.v;
        p.x += Math.sin(t + p.ph) * 0.3;
        if (p.y < -8) {
          p.y = H + 8;
          p.x = rnd() * W;
        }
        const a = 0.5 + 0.5 * Math.sin(t * 2 + p.ph);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, `rgba(${p.c},${0.9 * a})`);
        g.addColorStop(1, `rgba(${p.c},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5, 0, 6.28);
        ctx.fill();
      }
    };
    let onScreen = true; // IntersectionObserver keeps this current
    const runnable = () => !document.hidden && onScreen && isNight();
    const tick = () => {
      raf = 0;
      if (!runnable()) return; // paused; start() resumes
      draw();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf && runnable()) raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    // Going to day just freezes the last frame; the canvas fades out with --night.
    const sync = () => (runnable() ? start() : stop());

    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", sync);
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
    };
  }, []);

  return (
    <>
      <div className="mist" aria-hidden="true" />
      <canvas ref={canvasRef} className="spores" aria-hidden="true" />
    </>
  );
}
