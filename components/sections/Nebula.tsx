"use client";

import { useEffect, useRef } from "react";

const CELL = 6;
const STOPS = [
  [7, 4, 15],
  [58, 44, 130],
  [112, 94, 214],
  [170, 142, 250],
  [236, 120, 184],
  [252, 192, 112],
];

const TABLE = (() => {
  const t = new Float32Array(256 * 256);
  let s = 12345;
  for (let i = 0; i < t.length; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    t[i] = s / 4294967296;
  }
  return t;
})();

function noise(x: number, y: number, period: number) {
  const xf = Math.floor(x);
  const yf = Math.floor(y);
  const fx = x - xf;
  const fy = y - yf;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const x0 = (((xf % period) + period) % period) & 255;
  const x1 = ((x0 + 1) % period) & 255;
  const y0 = yf & 255;
  const y1 = (yf + 1) & 255;
  const a = TABLE[x0 + (y0 << 8)];
  const b = TABLE[x1 + (y0 << 8)];
  const c = TABLE[x0 + (y1 << 8)];
  const d = TABLE[x1 + (y1 << 8)];
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function ramp(t: number, out: number[]) {
  const k = Math.min(0.9999, Math.max(0, t)) * (STOPS.length - 1);
  const i = k | 0;
  const f = k - i;
  const a = STOPS[i];
  const b = STOPS[i + 1];
  out[0] = a[0] + (b[0] - a[0]) * f;
  out[1] = a[1] + (b[1] - a[1]) * f;
  out[2] = a[2] + (b[2] - a[2]) * f;
}

/** Pixelated violet-to-amber spiral flow field behind the card. */
export function Nebula() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0;
    let rows = 0;
    let img: ImageData;
    const rgb = [0, 0, 0];

    const size = () => {
      cols = Math.ceil(canvas.clientWidth / CELL);
      rows = Math.ceil(canvas.clientHeight / CELL);
      canvas.width = cols;
      canvas.height = rows;
      img = ctx.createImageData(cols, rows);
    };

    const draw = (time: number) => {
      const d = img.data;
      let p = 0;
      for (let j = 0; j < rows; j++) {
        const yn = j / rows;
        for (let i = 0; i < cols; i++) {
          const sc = i * 0.9 + j * 0.45;
          const al = i * 0.45 - j * 0.9;
          const u = sc * 0.1 + time * 0.2;
          const v = al * 0.012;
          const n =
            (noise(u, v, 256) +
              noise(u * 2, v * 2, 256) * 0.5 +
              noise(u * 4, v * 4, 256) * 0.25) /
            1.75;
          const t = n * 0.9 + yn * 0.5 - 0.3;
          const lit = Math.min(
            1,
            Math.max(0, (yn - 0.12) * 2.1 + n * 0.3 - 0.35),
          );
          ramp(t, rgb);
          d[p++] = rgb[0] * lit + 7 * (1 - lit);
          d[p++] = rgb[1] * lit + 4 * (1 - lit);
          d[p++] = rgb[2] * lit + 15 * (1 - lit);
          d[p++] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    size();
    let raf = 0;
    let last = 0;
    let visible = true;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || now - last < 66) return;
      last = now;
      draw((now - t0) / 1000);
    };
    draw(0);
    if (!reduce) raf = requestAnimationFrame(loop);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      size();
      draw((performance.now() - t0) / 1000);
    });
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <canvas className="size-full [image-rendering:pixelated]" ref={ref} />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.2) 1px, transparent 1px)`,
          backgroundSize: `${CELL}px ${CELL}px`,
        }}
      />
    </div>
  );
}
