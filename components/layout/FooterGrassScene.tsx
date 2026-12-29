"use client";

import { useEffect, useRef } from "react";
import {
  BufferAttribute,
  Color,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";

const SEGMENTS = 6;
const LAYERS = [
  { density: 0.8, minH: 0.55, maxH: 1, shade: 0.62, seed: 3 },
  { density: 1, minH: 0.4, maxH: 0.85, shade: 0.82, seed: 7 },
  { density: 1.2, minH: 0.25, maxH: 0.6, shade: 1, seed: 11 },
];
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VERTEX = /* glsl */ `
  attribute vec4 aBlade;   // x offset, height, width, lean
  attribute vec3 aStyle;   // phase, shade, tint
  uniform float uTime;
  uniform vec3 uPointer;   // x, y, strength
  uniform float uReach;
  varying float vT;
  varying vec3 vStyle;

  void main() {
    float t = position.y;
    float height = aBlade.y;
    float dx = aBlade.x - uPointer.x;
    float influence = exp(-(dx * dx) / (2.0 * uReach * uReach)) * uPointer.z;
    float side = dx == 0.0 ? 1.0 : sign(dx);

    float wind = sin(uTime * 1.4 + aStyle.x + aBlade.x * 0.012) * 0.045 * height;
    float gust = sin(uTime * 0.6 + aBlade.x * 0.004) * 0.03 * height;
    float bend = side * influence * height * 0.95;
    float x = aBlade.x
      + position.x * aBlade.z * (1.0 - t * 0.92)
      + aBlade.w * t * t
      + (wind + gust) * t * t
      + bend * pow(t, 1.4);
    float y = t * height * (1.0 - influence * 0.28 * t);

    vT = t;
    vStyle = aStyle;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, 0.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uTip;
  varying float vT;
  varying vec3 vStyle;

  void main() {
    vec3 c = mix(uBase, uTip, pow(vT, 0.8));
    c = mix(c, c * vec3(1.15, 1.05, 0.7), vStyle.z * 0.5);
    c *= vStyle.y;
    gl_FragColor = vec4(c, 1.0);
  }
`;

function buildGrass(width: number, grassHeight: number) {
  const geometry = new InstancedBufferGeometry();
  const positions: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    const y = i / SEGMENTS;
    positions.push(-0.5, y, 0, 0.5, y, 0);
    if (i < SEGMENTS) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(positions), 3),
  );
  geometry.setIndex(index);

  const blades: number[] = [];
  const styles: number[] = [];
  for (const layer of LAYERS) {
    const rand = rng(layer.seed);
    const count = Math.round(width * layer.density);
    for (let i = 0; i < count; i++) {
      const x = (i / count) * (width + 60) - 30 + rand() * 6;
      const h = grassHeight * (layer.minH + rand() * (layer.maxH - layer.minH));
      const w = 5 + rand() * 6;
      const lean = (rand() - 0.5) * h * 0.35;
      blades.push(x, h, w, lean);
      styles.push(rand() * 6.28, layer.shade * (0.88 + rand() * 0.24), rand());
    }
  }
  geometry.setAttribute(
    "aBlade",
    new InstancedBufferAttribute(new Float32Array(blades), 4),
  );
  geometry.setAttribute(
    "aStyle",
    new InstancedBufferAttribute(new Float32Array(styles), 3),
  );
  geometry.instanceCount = blades.length / 4;

  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new Vector3(-9999, 0, 0) },
      uReach: { value: Math.max(70, grassHeight * 0.55) },
      uBase: { value: new Color("#2c7a1f") },
      uTip: { value: new Color("#8fd957") },
    },
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  return mesh;
}

export default function FooterGrassScene() {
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
    const camera = new OrthographicCamera(0, 1, 1, 0, -10, 10);

    let width = 0;
    let height = 0;
    let grassHeight = 0;
    let grass: Mesh | null = null;

    const client = { x: 0, y: 0, active: false };
    const pointer = { x: -9999, y: -9999, strength: 0 };

    const clearScene = () => {
      if (!grass) return;
      scene.remove(grass);
      grass.geometry.dispose();
      (grass.material as ShaderMaterial).dispose();
      grass = null;
    };

    const draw = (time: number) => {
      if (!grass) return;
      const u = (grass.material as ShaderMaterial).uniforms;
      u.uTime.value = time;
      u.uPointer.value.set(pointer.x, pointer.y, pointer.strength);
      renderer.render(scene, camera);
    };

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h || (w === width && h === height)) return;
      width = w;
      height = h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.right = w;
      camera.top = h;
      camera.updateProjectionMatrix();
      clearScene();
      grassHeight = Math.min(130, Math.max(80, w * 0.075));
      grass = buildGrass(w, grassHeight);
      scene.add(grass);
      draw(0);
    };

    const onMove = (e: PointerEvent) => {
      client.x = e.clientX;
      client.y = e.clientY;
      client.active = true;
    };
    const onLeave = () => {
      client.active = false;
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) client.active = false;
    };

    let raf = 0;
    let last = performance.now();
    let clock = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;

      // Recomputed every frame so scrolling past a resting cursor releases the grass.
      const r = host.getBoundingClientRect();
      const x = client.x - r.left;
      const y = r.bottom - client.y;
      const near =
        client.active &&
        x >= 0 &&
        x <= r.width &&
        y >= -10 &&
        y < grassHeight + 40;
      pointer.x = x;
      pointer.y = y;
      pointer.strength +=
        ((near ? 1 : 0) - pointer.strength) * Math.min(1, dt * 7);
      draw(clock);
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

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    });
    const ro = new ResizeObserver(resize);

    resize();
    io.observe(host);
    ro.observe(host);
    if (!reduceMotion) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
      document.addEventListener("mouseout", onOut);
    }

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("mouseout", onOut);
      clearScene();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[clamp(6rem,10vw,10rem)]"
      aria-hidden="true"
    />
  );
}
