export type Pt = [number, number];
export type Anchor = [number, number, boolean?];

export function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sample a cubic Bézier into smooth anchors (end point included). */
export function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, steps: number): Anchor[] {
  const out: Anchor[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] +
        3 * u * u * t * p1[0] +
        3 * u * t * t * p2[0] +
        t * t * t * p3[0],
      u * u * u * p0[1] +
        3 * u * u * t * p1[1] +
        3 * u * t * t * p2[1] +
        t * t * t * p3[1],
      true,
    ]);
  }
  return out;
}

/**
 * Jagged skyline through the anchors: each segment is split by midpoint
 * displacement so slopes break into rock-like facets. A segment ending in an
 * anchor flagged `true` is left untouched (used for the volcano's clean cone).
 */
export function ridge(
  anchors: Anchor[],
  seed: number,
  rough = 0.2,
  depth = 4,
): Pt[] {
  const rand = rng(seed);
  const pts: Pt[] = [[anchors[0][0], anchors[0][1]]];
  const split = (a: Pt, b: Pt, amp: number, d: number) => {
    if (d === 0) {
      pts.push(b);
      return;
    }
    const mid: Pt = [
      (a[0] + b[0]) / 2 + (rand() - 0.5) * amp * 0.5,
      (a[1] + b[1]) / 2 + (rand() - 0.5) * amp,
    ];
    split(a, mid, amp * 0.55, d - 1);
    split(mid, b, amp * 0.55, d - 1);
  };
  for (let i = 1; i < anchors.length; i++) {
    const a: Pt = [anchors[i - 1][0], anchors[i - 1][1]];
    const b: Pt = [anchors[i][0], anchors[i][1]];
    if (anchors[i][2]) pts.push(b);
    else split(a, b, Math.hypot(b[0] - a[0], b[1] - a[1]) * rough, depth);
  }
  return pts;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function skylinePath(pts: Pt[]) {
  return `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}`;
}

export function closedPath(pts: Pt[]) {
  const last = pts[pts.length - 1];
  return `${skylinePath(pts)}L${r1(last[0])} 1000L${r1(pts[0][0])} 1000Z`;
}

export function yAt(pts: Pt[], x: number) {
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] >= x) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return y0 + (y1 - y0) * t;
    }
  }
  return pts[pts.length - 1][1];
}

/** Rows of small two-tier conifers standing on a skyline. */
export function pines(sky: Pt[], seed: number, from: number, to: number) {
  const rand = rng(seed);
  let d = "";
  for (let x = from; x < to; x += 14 + rand() * 16) {
    const h = 16 + rand() * 22;
    const w = h * 0.42;
    const y = yAt(sky, x) + 3;
    d +=
      `M${r1(x - w)} ${r1(y)}L${r1(x)} ${r1(y - h)}L${r1(x + w)} ${r1(y)}Z` +
      `M${r1(x - w * 0.7)} ${r1(y - h * 0.38)}L${r1(x)} ${r1(y - h * 1.12)}L${r1(x + w * 0.7)} ${r1(y - h * 0.38)}Z`;
  }
  return d;
}

/** Closed outline of a river: a Catmull-Rom centreline offset by per-point widths. */
export function riverPath(center: Pt[], widths: number[], steps = 14) {
  const at = (i: number) => center[Math.max(0, Math.min(center.length - 1, i))];
  const wAt = (i: number) =>
    widths[Math.max(0, Math.min(widths.length - 1, i))];
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < center.length - 1; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * t2 +
          (-a + 3 * b - 3 * c + d) * t3);
      const x = f(p0[0], p1[0], p2[0], p3[0]);
      const y = f(p0[1], p1[1], p2[1], p3[1]);
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const len = Math.hypot(dx, dy) || 1;
      const w = (wAt(i) + (wAt(i + 1) - wAt(i)) * t) / 2;
      left.push([x - (dy / len) * w, y + (dx / len) * w]);
      right.push([x + (dy / len) * w, y - (dx / len) * w]);
    }
  }
  const pts = [...left, ...right.reverse()];
  return `${skylinePath(pts)}Z`;
}
