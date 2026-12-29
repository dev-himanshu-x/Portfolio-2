"use client";

import { type RefObject, useEffect, useRef } from "react";

export type ParticleRun = { id: number; mode: "in" | "out" } | null;

const PAD = 160;
const COUNT = 3400;
const DURATION = 2.8;
const ease = (k: number) => 1 - (1 - k) ** 3;

interface P {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  delay: number;
  spin: number;
  size: number;
  hue: number;
}

/** Dust that swirls out of a cloud into the dial and text, or back out again. */
export function AssembleParticles({
  card,
  run,
}: {
  card: RefObject<HTMLDivElement | null>;
  run: ParticleRun;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = card.current?.getBoundingClientRect();
    const ctx = canvas?.getContext("2d");
    if (!run || !canvas || !box || !ctx || !card.current) return;
    const out = run.mode === "out";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spots: { x: number; y: number; w: number; r: number; hw: number }[] =
      [];
    for (const el of card.current.querySelectorAll<SVGElement>("[data-cell]")) {
      const b = el.getBoundingClientRect();
      const heat = Number(el.dataset.heat ?? 0);
      spots.push({
        x: b.left - box.left + PAD + b.width / 2,
        y: b.top - box.top + PAD + b.height / 2,
        w: 0.15 + heat * 3,
        r: Math.min(b.width, b.height) * 0.35,
        hw: 0,
      });
    }
    for (const el of card.current.querySelectorAll<HTMLElement>("[data-p]")) {
      const b = el.getBoundingClientRect();
      spots.push({
        x: b.left - box.left + PAD + b.width / 2,
        y: b.top - box.top + PAD + b.height / 2,
        w: (b.width * b.height) / 1400,
        r: 0,
        hw: b.width / 2,
      });
    }
    const total = spots.reduce((a, s) => a + s.w, 0);
    const ps: P[] = [];
    for (let i = 0; i < COUNT; i++) {
      let pick = Math.random() * total;
      let s = spots[0];
      for (const c of spots) {
        pick -= c.w;
        if (pick <= 0) {
          s = c;
          break;
        }
      }
      const tx = s.hw
        ? s.x + (Math.random() - 0.5) * 2 * s.hw
        : s.x + (Math.random() - 0.5) * 2 * s.r;
      const ty = s.hw
        ? s.y + (Math.random() - 0.5) * 12
        : s.y + (Math.random() - 0.5) * 2 * s.r;
      const rel = (tx - PAD) / box.width;
      ps.push({
        sx: PAD + box.width * (0.5 + (Math.random() - 0.5) * 0.9),
        sy: PAD - 30 + Math.random() * box.height * 0.4 - box.height * 0.25,
        tx,
        ty,
        delay: (out ? 1 - rel : rel) * 0.9 + Math.random() * 0.35,
        spin: (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 2.5),
        size: 1 + Math.random() * 1.6,
        hue: Math.random(),
      });
    }

    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        const kk = Math.min(
          1,
          Math.max(0, (t - p.delay * 0.9) / (DURATION - 1.2)),
        );
        if (kk >= 1) continue;
        const k = out ? 1 - kk : kk;
        const rem = 1 - ease(k);
        const dx = p.sx - p.tx;
        const dy = p.sy - p.ty;
        const th = p.spin * rem * rem;
        const x = p.tx + (dx * Math.cos(th) - dy * Math.sin(th)) * rem;
        const y = p.ty + (dx * Math.sin(th) + dy * Math.cos(th)) * rem;
        const a = Math.min(1, k * 6) * (1 - Math.max(0, (k - 0.8) / 0.2));
        ctx.fillStyle = `rgba(${(190 + p.hue * 60) | 0},${(150 + p.hue * 80) | 0},${(250 - p.hue * 130) | 0},${a * 0.85})`;
        ctx.fillRect(x, y, p.size, p.size);
      }
      if (t < DURATION) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, w, h);
    };
  }, [card, run]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-[160px] z-20"
    >
      <canvas className="size-full" ref={ref} />
    </div>
  );
}
