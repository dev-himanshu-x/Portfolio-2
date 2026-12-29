"use client";

import { useEffect, useRef } from "react";
import {
  AmbientLight,
  BufferAttribute,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";

const PALETTE = [
  { base: "#cf8a2a", edge: "#6b3d12", spot: "#f8e8c0" },
  { base: "#93903c", edge: "#3f4a1c", spot: "#f3f0cb" },
  { base: "#3f82d6", edge: "#17316f", spot: "#c4e5ff" },
  { base: "#c9591f", edge: "#5a1f0c", spot: "#ffe2bb" },
  { base: "#e8d9b8", edge: "#7a5a2f", spot: "#fffaf0" },
  { base: "#2fa58a", edge: "#0f4d44", spot: "#e6fff4" },
];
const COUNT = 6;
const CAM_Z = 1000;

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wingShapes() {
  const upper = new Shape();
  upper.moveTo(0, 0.06);
  upper.bezierCurveTo(0.2, 0.62, 0.7, 1.0, 1.05, 0.84);
  upper.bezierCurveTo(1.16, 0.56, 0.96, 0.16, 0.6, 0.0);
  upper.lineTo(0, 0.06);
  const lower = new Shape();
  lower.moveTo(0, 0.02);
  lower.bezierCurveTo(0.35, 0.06, 0.86, -0.04, 0.86, -0.45);
  lower.bezierCurveTo(0.8, -0.86, 0.3, -0.8, 0, -0.14);
  lower.lineTo(0, 0.02);
  return [upper, lower];
}

function wingGeometry(scale: number) {
  const g = new ShapeGeometry(wingShapes(), 24);
  g.scale(scale, scale, 1);
  const p = g.getAttribute("position");
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i) / scale / 1.16;
    uv[i * 2 + 1] = (p.getY(i) / scale + 0.86) / 1.86;
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  return g;
}

function wingTexture(c: (typeof PALETTE)[number], seed: number) {
  const rand = rng(seed);
  const size = 256;
  const cv = document.createElement("canvas");
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext("2d");
  if (!ctx) return new CanvasTexture(cv);
  const g = ctx.createRadialGradient(
    40,
    size * 0.58,
    8,
    40,
    size * 0.58,
    size * 0.95,
  );
  g.addColorStop(0, c.spot);
  g.addColorStop(0.18, c.base);
  g.addColorStop(1, c.edge);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(30,12,40,0.32)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(6, size * 0.46);
    const a = -0.9 + i * 0.3;
    ctx.quadraticCurveTo(
      130 + Math.cos(a) * 50,
      size * 0.46 + Math.sin(a) * 90,
      size - 8 + rand() * 6,
      size * 0.46 + Math.sin(a) * 120,
    );
    ctx.stroke();
  }
  ctx.fillStyle = c.spot;
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < 7; i++) {
    const a = -1 + (i / 6) * 2.1;
    const x = size * 0.8 - Math.abs(Math.sin(a)) * 46 + rand() * 6;
    const y = size * 0.46 + Math.sin(a) * 100;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a * 0.8);
    ctx.beginPath();
    ctx.ellipse(0, 0, 16 + rand() * 6, 7 + rand() * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  const tex = new CanvasTexture(cv);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

type Fly = {
  group: Group;
  left: Group;
  right: Group;
  cx: number;
  cy: number;
  ax: number;
  ay: number;
  fx: number;
  fy: number;
  px: number;
  py: number;
  flap: number;
  depth: number;
  rot: number;
};

export default function FooterButterfliesScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%";

    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 10, 4000);
    camera.position.z = CAM_Z;
    scene.add(new AmbientLight(0xffffff, 1.5));
    const sun = new DirectionalLight(0xffffff, 1.9);
    sun.position.set(-300, 500, 700);
    scene.add(sun);

    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(o: T) => {
      disposables.push(o);
      return o;
    };

    const rand = rng(11);
    const wingGeo = keep(wingGeometry(30));
    const outlineGeo = keep(wingGeometry(32.5));
    const outlineMat = keep(
      new MeshBasicMaterial({ color: 0x24102c, side: DoubleSide }),
    );
    const bodyGeo = keep(new CapsuleGeometry(1.9, 17, 4, 10));
    const headGeo = keep(new SphereGeometry(2.5, 10, 8));
    const antGeo = keep(new CylinderGeometry(0.28, 0.28, 17, 5));
    const bodyMat = keep(
      new MeshStandardMaterial({ color: new Color("#2a1830"), roughness: 0.5 }),
    );

    const flies: Fly[] = Array.from({ length: COUNT }, (_, i) => {
      const pal = PALETTE[i % PALETTE.length];
      const map = keep(wingTexture(pal, 100 + i));
      const wingMat = keep(
        new MeshStandardMaterial({
          map,
          side: DoubleSide,
          roughness: 0.32,
          metalness: 0.05,
        }),
      );

      const group = new Group();
      const body = new Mesh(bodyGeo, bodyMat);
      group.add(body);
      const head = new Mesh(headGeo, bodyMat);
      head.position.y = 12.5;
      group.add(head);
      for (const s of [-1, 1]) {
        const ant = new Mesh(antGeo, bodyMat);
        ant.position.set(s * 4.2, 20, 0);
        ant.rotation.z = -s * 0.5;
        group.add(ant);
      }

      const makeWing = (side: 1 | -1) => {
        const pivot = new Group();
        pivot.position.set(0, 3, 0);
        pivot.scale.x = side;
        const outline = new Mesh(outlineGeo, outlineMat);
        outline.position.set(0, 0, -0.4);
        const wing = new Mesh(wingGeo, wingMat);
        wing.position.z = 0.2;
        pivot.add(outline, wing);
        group.add(pivot);
        return pivot;
      };
      const left = makeWing(-1);
      const right = makeWing(1);

      const scale = 0.32 + rand() * 0.24;
      group.scale.setScalar(scale);
      scene.add(group);
      return {
        group,
        left,
        right,
        cx: (rand() - 0.5) * 0.2,
        cy: (rand() - 0.5) * 0.12,
        ax: 0.22 + rand() * 0.12,
        ay: 0.16 + rand() * 0.12,
        fx: 0.16 + rand() * 0.14,
        fy: 0.2 + rand() * 0.16,
        px: rand() * 6.28,
        py: rand() * 6.28,
        flap: 9 + rand() * 4,
        depth: (rand() - 0.5) * 220,
        rot: 0,
      };
    });

    const quadGeo = keep(new PlaneGeometry(1, 1));
    const bits = flies.flatMap((f, fi) =>
      Array.from({ length: 12 }, () => {
        const mat = keep(
          new MeshBasicMaterial({
            color: new Color(PALETTE[fi % PALETTE.length].base),
            transparent: true,
            opacity: 0,
          }),
        );
        const mesh = new Mesh(quadGeo, mat);
        mesh.visible = false;
        scene.add(mesh);
        return { mesh, mat, fly: f, age: 99, vx: 0, vy: 0, size: 4 };
      }),
    );
    let spawnAt = 0;

    let width = 0;
    let height = 0;
    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h || (w === width && h === height)) return;
      width = w;
      height = h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = 2 * Math.atan(h / 2 / CAM_Z) * (180 / Math.PI);
      camera.updateProjectionMatrix();
      draw(0, 0);
    };

    const pos = (f: Fly, t: number) => ({
      x:
        (f.cx +
          f.ax * Math.sin(t * f.fx + f.px) +
          0.05 * Math.sin(t * f.fx * 3.1)) *
        width,
      y:
        (f.cy +
          f.ay * Math.sin(t * f.fy + f.py) +
          0.04 * Math.sin(t * f.fy * 2.7)) *
        height,
    });

    const draw = (t: number, dt: number) => {
      for (const f of flies) {
        const a = pos(f, t);
        const b = pos(f, t + 0.05);
        f.group.position.set(a.x, a.y, f.depth + Math.sin(t * 0.7 + f.px) * 60);
        const target = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
        let d = target - f.rot;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        f.rot += d * Math.min(1, dt * 4);
        f.group.rotation.set(-0.55, 0, f.rot);
        const glide = 0.5 + 0.5 * Math.sin(t * 0.9 + f.px * 2);
        const amp = 0.55 + 0.6 * glide;
        const open = 0.65 + Math.sin(t * f.flap + f.px) * amp;
        f.right.rotation.y = open;
        f.left.rotation.y = -open;
      }
      if (t - spawnAt > 0.07 && !reduceMotion) {
        spawnAt = t;
        const dead = bits.find((q) => q.age > 1.5);
        if (dead) {
          const f = flies[Math.floor(Math.random() * flies.length)];
          const owner = bits.find((q) => q.fly === f && q.age > 1.5);
          const q = owner ?? dead;
          q.age = 0;
          q.size = 2 + Math.random() * 3;
          q.vx = (Math.random() - 0.5) * 14;
          q.vy = -8 - Math.random() * 14;
          q.mesh.position.set(
            f.group.position.x + (Math.random() - 0.5) * 30,
            f.group.position.y + (Math.random() - 0.5) * 20,
            f.group.position.z,
          );
          q.mat.color.set(PALETTE[flies.indexOf(f) % PALETTE.length].base);
          q.mesh.visible = true;
        }
      }
      for (const q of bits) {
        if (q.age > 1.5) {
          q.mesh.visible = false;
          continue;
        }
        q.age += dt;
        q.mesh.position.x += q.vx * dt;
        q.mesh.position.y += q.vy * dt;
        q.mesh.scale.setScalar(q.size * (1 - q.age / 1.6));
        q.mat.opacity = 0.75 * (1 - q.age / 1.5);
      }
      renderer.render(scene, camera);
    };

    let raf = 0;
    let last = performance.now();
    let clock = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      draw(clock, dt);
    };
    const start = () => {
      if (raf || reduceMotion) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) start();
      else stop();
    });
    const ro = new ResizeObserver(resize);
    resize();
    io.observe(host);
    ro.observe(host);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none absolute -inset-x-[40%] -inset-y-[110%] z-[2]"
      aria-hidden="true"
    />
  );
}
