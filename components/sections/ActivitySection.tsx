"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import activity from "@/content/generated/activity.json";
import { LINKS } from "@/content/site";
import { EYEBROW } from "@/lib/styles";
import { AssembleParticles, type ParticleRun } from "./AssembleParticles";
import { Nebula } from "./Nebula";

const WEEKS = 24;
const DAY_MS = 86_400_000;
const WEEKDAY = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const MONTH = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const MONTH_FULL = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const STOPS = [
  [58, 44, 130],
  [112, 94, 214],
  [170, 142, 250],
  [236, 120, 184],
  [252, 192, 112],
];

const GITHUB = LINKS.find((l) => l.label === "GITHUB")?.href ?? "#";

const C = 160;
const R_IN = 46;
const R_OUT = 140;
const GAP_DEG = 12;
const SPAN = (360 - GAP_DEG) / WEEKS;
const RING = (R_OUT - R_IN) / 7;

interface Day {
  date: string;
  count: number;
}

const heat = (t: number) => {
  const k = Math.min(0.9999, Math.max(0, t)) * (STOPS.length - 1);
  const i = k | 0;
  const f = k - i;
  const [a, b] = [STOPS[i], STOPS[i + 1]];
  return `rgb(${[0, 1, 2].map((n) => Math.round(a[n] + (b[n] - a[n]) * f)).join(",")})`;
};

const parts = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return { y, m: m - 1, d };
};
const short = (date: string) => `${parts(date).d} ${MONTH[parts(date).m]}`;
const long = (date: string) =>
  `${parts(date).d} ${MONTH_FULL[parts(date).m]} ${parts(date).y}`;
const rowOf = (date: string) => {
  const { y, m, d } = parts(date);
  return (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7;
};
const place = (n: number) => `${n}`;

const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
};
const wedge = (week: number, row: number) => {
  const a0 = GAP_DEG / 2 + week * SPAN + 0.5;
  const a1 = GAP_DEG / 2 + (week + 1) * SPAN - 0.5;
  const r0 = R_IN + row * RING + 0.8;
  const r1 = R_IN + (row + 1) * RING - 0.8;
  const [x0, y0] = pt(r1, a0);
  const [x1, y1] = pt(r1, a1);
  const [x2, y2] = pt(r0, a1);
  const [x3, y3] = pt(r0, a0);
  return `M${x0} ${y0}A${r1} ${r1} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`;
};

function build() {
  const all = activity.days as Day[];
  const last = all[all.length - 1].date;
  const { y, m, d } = parts(last);
  const end = Date.UTC(y, m, d);
  const monday = end - rowOf(last) * DAY_MS;
  const start = monday - (WEEKS - 1) * 7 * DAY_MS;
  const byDate = new Map(all.map((x) => [x.date, x.count]));
  const win: (Day | null)[][] = [];
  const days: Day[] = [];
  for (let w = 0; w < WEEKS; w++) {
    const col: (Day | null)[] = [];
    for (let r = 0; r < 7; r++) {
      const t = start + (w * 7 + r) * DAY_MS;
      const date = new Date(t).toISOString().slice(0, 10);
      const count = byDate.get(date);
      if (t > end || count === undefined) col.push(null);
      else {
        const day = { date, count };
        col.push(day);
        days.push(day);
      }
    }
    win.push(col);
  }
  const max = Math.max(1, ...days.map((x) => x.count));
  const mean = days.reduce((a, x) => a + x.count, 0) / days.length;
  const rowSum = Array(7).fill(0);
  const rowN = Array(7).fill(0);
  days.forEach((x) => {
    rowSum[rowOf(x.date)] += x.count;
    rowN[rowOf(x.date)]++;
  });
  const rowAvg = rowSum.map((s, i) => s / Math.max(1, rowN[i]));
  const weekTot = win.map((c) => c.reduce((a, x) => a + (x?.count ?? 0), 0));
  const sorted = [...days].sort((a, b) => b.count - a.count);
  const rank = (arr: number[], v: number) =>
    arr.filter((x) => x > v).length + 1;
  const monthAt = win.map((c, w) => {
    const first = c.find(Boolean);
    const mo = first ? parts(first.date).m : 0;
    const prev = w ? win[w - 1].find(Boolean) : null;
    return !prev || parts(prev.date).m !== mo ? MONTH[mo] : "";
  });
  return {
    win,
    days,
    max,
    mean,
    rowAvg,
    weekTot,
    sorted,
    best: sorted[0],
    top: sorted.slice(0, 3),
    bestRow: rowAvg.indexOf(Math.max(...rowAvg)),
    monthAt,
    rowRank: (r: number) => rank(rowAvg, rowAvg[r]),
    weekRank: (w: number) => rank(weekTot, weekTot[w]),
    dayRank: (v: number) =>
      rank(
        sorted.map((x) => x.count),
        v,
      ),
  };
}

type Hover = {
  week: number;
  row: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

const TAG_CORNERS = [
  "top-0 left-0 border-r-0 border-b-0",
  "top-0 right-0 border-b-0 border-l-0",
  "bottom-0 left-0 border-t-0 border-r-0",
  "right-0 bottom-0 border-t-0 border-l-0",
];

export function ActivitySection() {
  const s = useMemo(build, []);
  const section = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const userOver = useRef(false);
  const onFree = useRef<(() => void) | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [run, setRun] = useState<ParticleRun>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [readout, setReadout] = useState<Day | null>(null);
  const [variant, setVariant] = useState(0);

  useEffect(() => {
    const root = card.current;
    if (!root) return;
    const over = (e: Event) => {
      const el = (e.target as Element).closest<SVGElement>("[data-cell]");
      if (!el) {
        setHover(null);
        return;
      }
      const b = el.getBoundingClientRect();
      const p = root.getBoundingClientRect();
      setHover({
        week: Number(el.dataset.w),
        row: Number(el.dataset.r),
        x: b.left - p.left,
        y: b.top - p.top,
        w: b.width,
        h: b.height,
      });
    };
    let pt: { x: number; y: number } | null = null;
    const enter = () => {
      userOver.current = true;
      setCursor(null);
    };
    const exit = () => {
      userOver.current = false;
      setHover(null);
      const next = onFree.current;
      onFree.current = null;
      next?.();
    };
    const sync = () => {
      const r = root.getBoundingClientRect();
      const inside =
        !!pt &&
        pt.x >= r.left &&
        pt.x <= r.right &&
        pt.y >= r.top &&
        pt.y <= r.bottom;
      if (inside && !userOver.current) enter();
      else if (!inside && userOver.current) exit();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pt = { x: e.clientX, y: e.clientY };
      sync();
    };
    const gone = () => {
      pt = null;
      sync();
    };
    root.addEventListener("mouseover", over);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("wheel", sync, { passive: true });
    document.documentElement.addEventListener("mouseleave", gone);
    return () => {
      root.removeEventListener("mouseover", over);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("wheel", sync);
      document.documentElement.removeEventListener("mouseleave", gone);
    };
  }, []);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(true);
      return;
    }
    let timers: number[] = [];
    let ids = 0;
    let count = 0;
    let visible = false;
    const at = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };
    const clear = () => {
      for (const t of timers) clearTimeout(t);
      timers = [];
      onFree.current = null;
    };
    const whenFree = (fn: () => void) => {
      if (!userOver.current) fn();
      else onFree.current = () => at(1200, fn);
    };
    const find = (w: number, r: number) =>
      card.current?.querySelector<SVGElement>(`[data-w="${w}"][data-r="${r}"]`);
    const live = s.days.filter((x) => x.count > 1 && x !== s.best);
    const spot = (d: Day): [number, number] => [
      s.win.findIndex((c) => c.includes(d)),
      rowOf(d.date),
    ];
    const tour: Array<[number, number]> = [
      ...[0.1, 0.3, 0.5, 0.7, 0.9].map((f) =>
        spot(live[Math.floor(f * live.length)]),
      ),
      spot(s.best),
    ];

    const cycle = (keep = false) => {
      if (!visible) return;
      clear();
      setHover(null);
      setCursor(null);
      setRevealed(false);
      if (!keep || count === 0) count++;
      setVariant((count - 1 + 3) % 3);
      at(80, () => {
        setRevealed(true);
        setRun({ id: ++ids, mode: "in" });
      });
      for (let i = 0; i < 12; i++)
        at(80 + i * 230, () =>
          setReadout(s.days[(i * 37 + 11) % s.days.length]),
        );
      at(3000, () => setReadout(null));
      for (const [i, [w, r]] of tour.entries())
        at(4600 + i * 1150, () => {
          const c = find(w, r);
          if (!c || userOver.current) return;
          const b = c.getBoundingClientRect();
          const p = card.current?.getBoundingClientRect();
          if (!p) return;
          setCursor({
            x: b.left - p.left + b.width * 0.5,
            y: b.top - p.top + b.height * 0.5,
          });
          at(420, () => {
            if (userOver.current) return;
            setHover({
              week: w,
              row: r,
              x: b.left - p.left,
              y: b.top - p.top,
              w: b.width,
              h: b.height,
            });
          });
        });
      at(11600, () => {
        if (userOver.current) return;
        setHover(null);
        setCursor(null);
      });
      const leave = () => {
        setRevealed(false);
        setRun({ id: ++ids, mode: "out" });
        at(3000, () => cycle());
      };
      at(12000, () => whenFree(leave));
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) cycle(userOver.current);
        else {
          clear();
          setRevealed(false);
          setHover(null);
          setCursor(null);
          setRun(null);
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      clear();
      io.disconnect();
    };
  }, [s]);

  const hovered = hover ? s.win[hover.week][hover.row] : null;
  const shown = hovered ?? readout ?? s.best;
  const shownDate = shown.date;
  const cardW = card.current?.clientWidth ?? 980;
  const tipLeft = hover
    ? hover.x + hover.w + 12 + 210 > cardW
      ? hover.x - 222
      : hover.x + hover.w + 12
    : 0;
  const mult = hovered && s.mean ? hovered.count / s.mean : 0;

  const dim = (w: number, r: number, by: "cross" | "row") =>
    hover &&
    (by === "row" ? hover.row !== r : hover.week !== w && hover.row !== r);

  const renderGrid = () => {
    const x0 = 50;
    const step = (900 - x0) / WEEKS;
    return (
      <svg
        aria-label="Contribution grid: one row per weekday, one column per week"
        className="h-[270px] w-full"
        role="img"
        viewBox="0 0 900 270"
      >
        {s.win.map((col, w) =>
          col.map((d, r) =>
            d ? (
              <rect
                data-cell
                data-heat={Math.sqrt(d.count / s.max).toFixed(2)}
                data-r={r}
                data-w={w}
                fill={
                  d.count === 0
                    ? "rgba(255,255,255,0.06)"
                    : heat(Math.sqrt(d.count / s.max))
                }
                height="28"
                key={d.date}
                rx="4"
                stroke={
                  hover?.week === w && hover.row === r
                    ? "rgba(255,255,255,0.95)"
                    : "none"
                }
                strokeWidth="1.4"
                style={{
                  opacity: !revealed ? 0 : dim(w, r, "cross") ? 0.28 : 1,
                  transitionProperty: "opacity",
                  transitionDuration: hover ? "180ms" : "500ms",
                  transitionDelay:
                    revealed && !hover ? `${300 + w * 45 + r * 12}ms` : "0ms",
                }}
                width={step - 3}
                x={x0 + w * step}
                y={6 + r * 33}
              />
            ) : null,
          ),
        )}
        {WEEKDAY.map((n, r) => (
          <text fill="#8f88ad" fontSize="11" key={n} x="0" y={25 + r * 33}>
            {n.slice(0, 3)}
          </text>
        ))}
        {s.monthAt.map((m, w) =>
          m ? (
            <text
              fill="#8f88ad"
              fontSize="11"
              key={`${m}-${w}`}
              x={x0 + w * step}
              y="262"
            >
              {m}
            </text>
          ) : null,
        )}
      </svg>
    );
  };

  const renderRidge = () => {
    const x0 = 56;
    const step = 820 / (WEEKS - 1);
    const base = (r: number) => 64 + r * 30;
    const px = (w: number) => x0 + w * step;
    const py = (w: number, r: number) =>
      base(r) - 56 * ((s.win[w][r]?.count ?? 0) / s.max) ** 0.8;
    const onCurve = (w: number, r: number) =>
      w <= 0 || w >= WEEKS - 1
        ? py(w, r)
        : 0.25 * py(w - 1, r) + 0.5 * py(w, r) + 0.25 * py(w + 1, r);
    return (
      <svg
        aria-label="Contribution ridgeline: one wave per weekday across the weeks"
        className="h-[270px] w-full overflow-visible"
        role="img"
        viewBox="0 0 900 270"
      >
        <defs>
          <linearGradient id="ridge-fill" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#3a2c82" stopOpacity="0.5" />
            <stop offset="0.6" stopColor="#aa8efa" stopOpacity="0.55" />
            <stop offset="1" stopColor="#f472b6" stopOpacity="0.6" />
          </linearGradient>
        </defs>
        <g
          style={{
            clipPath: revealed ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
            transition: revealed ? "clip-path 1800ms ease 300ms" : "none",
          }}
        >
          {WEEKDAY.map((n, r) => {
            const pts = s.win.map((_, w) => [px(w), py(w, r)]);
            let d = `M${pts[0][0]} ${pts[0][1]}`;
            for (let i = 1; i < pts.length - 1; i++) {
              const mx = (pts[i][0] + pts[i + 1][0]) / 2;
              const my = (pts[i][1] + pts[i + 1][1]) / 2;
              d += `Q${pts[i][0]} ${pts[i][1]} ${mx} ${my}`;
            }
            const end = pts[pts.length - 1];
            d += `L${end[0]} ${end[1]}`;
            const fill = `${d}L${end[0]} ${base(r)}L${pts[0][0]} ${base(r)}Z`;
            const faded = hover && hover.row !== r;
            return (
              <g
                key={n}
                style={{
                  opacity: faded ? 0.35 : 1,
                  transition: "opacity 180ms",
                }}
              >
                <path d={fill} fill="#0e0b1a" />
                <path d={fill} fill="url(#ridge-fill)" />
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(228,222,255,0.9)"
                  strokeWidth="1.1"
                />
              </g>
            );
          })}
          {hover && (
            <circle
              cx={px(hover.week)}
              cy={onCurve(hover.week, hover.row)}
              fill="#fff"
              r="3.4"
              stroke="rgba(167,139,250,0.9)"
              strokeWidth="3"
            />
          )}
        </g>
        {s.win.map((col, w) =>
          col.map((d, r) =>
            d ? (
              <rect
                data-cell
                data-heat={Math.sqrt(d.count / s.max).toFixed(2)}
                data-r={r}
                data-w={w}
                fill="transparent"
                height="34"
                key={d.date}
                width={step}
                x={px(w) - step / 2}
                y={base(r) - 28}
              />
            ) : null,
          ),
        )}
        {WEEKDAY.map((n, r) => (
          <text fill="#8f88ad" fontSize="11" key={n} x="0" y={base(r) + 4}>
            {n.slice(0, 3)}
          </text>
        ))}
        {s.monthAt.map((m, w) =>
          m ? (
            <text
              fill="#8f88ad"
              fontSize="11"
              key={`${m}-${w}`}
              x={px(w) - 8}
              y="262"
            >
              {m}
            </text>
          ) : null,
        )}
      </svg>
    );
  };

  return (
    <section
      className="relative isolate min-h-screen overflow-hidden bg-[#07040f] px-6 pt-[12vh] pb-[12vh]"
      id="activity"
      ref={section}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-[20vh] bg-[linear-gradient(to_bottom,rgba(247,245,240,0),var(--color-paper))]"
      />
      <Nebula />
      <figure
        className="pointer-events-none absolute bottom-[clamp(1.6rem,6vh,3.4rem)] left-gutter z-[5] m-0 max-w-[calc(100%-2*var(--spacing-gutter))] border border-[rgba(247,245,240,0.16)] bg-[rgba(23,16,52,0.55)] px-[1.1rem] py-[0.9rem] text-paper backdrop-blur-[8px]"
        data-hud-tag
      >
        {TAG_CORNERS.map((pos) => (
          <i
            className={`absolute size-3 border-[1.5px] border-[rgba(247,245,240,0.85)] ${pos}`}
            key={pos}
          />
        ))}
        <p className={`${EYEBROW} mb-[0.4rem]`}>PLATE 04 — ACTIVITY</p>
        <h2 className="mt-0 mb-[0.45rem] font-display text-[clamp(1.5rem,3.4vw,2.4rem)] leading-none font-extrabold">
          Ship Rhythm
        </h2>
        <p className="m-0 font-mono text-[0.66rem] tracking-[0.2em]">
          GRID · DIAL · RIDGELINE
        </p>
      </figure>
      <div className="mx-auto max-w-[min(980px,82vw)]">
        <div
          className="relative rounded-2xl border border-white/10 bg-[rgba(12,10,20,0.86)] p-5 text-[#d8d3ee] shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop-blur-sm"
          ref={card}
        >
          <div className="mb-2 flex items-start justify-between gap-4">
            <div data-p>
              <h2 className="font-semibold text-[1.05rem] text-white">
                Best day to ship
              </h2>
              <p className="text-[0.78rem] text-[#8f88ad]">
                Daily GitHub contributions, last {WEEKS} weeks
              </p>
            </div>
            <div className="text-right" data-p>
              <p className="text-[0.7rem] text-[#8f88ad]">Best day</p>
              <p className="text-[0.95rem] text-white tabular-nums">
                {revealed ? short(shownDate) : "-- ---"}{" "}
                <span className="text-[#fcc878]">
                  {revealed ? shown.count : "-"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex h-[270px] items-center">
            <div className="w-full">
              {variant === 1 && (
                <div className="grid items-center gap-6 md:grid-cols-[minmax(0,270px)_1fr]">
                  <svg
                    aria-label="Contribution dial: one ring per weekday, one wedge per week"
                    className="mx-auto h-[270px] w-full max-w-[270px]"
                    role="img"
                    viewBox="0 0 320 320"
                  >
                    {s.win.map((col, w) =>
                      col.map((d, r) =>
                        d ? (
                          <path
                            d={wedge(w, r)}
                            data-cell
                            data-heat={Math.sqrt(d.count / s.max).toFixed(2)}
                            data-r={r}
                            data-w={w}
                            fill={
                              d.count === 0
                                ? "rgba(255,255,255,0.06)"
                                : heat(Math.sqrt(d.count / s.max))
                            }
                            key={d.date}
                            stroke={
                              hover?.week === w && hover.row === r
                                ? "rgba(255,255,255,0.95)"
                                : "none"
                            }
                            strokeWidth="1.4"
                            style={{
                              opacity: !revealed
                                ? 0
                                : hover && hover.week !== w && hover.row !== r
                                  ? 0.28
                                  : 1,
                              transitionProperty: "opacity",
                              transitionDuration: hover ? "180ms" : "600ms",
                              transitionDelay:
                                revealed && !hover
                                  ? `${400 + w * 55 + r * 10}ms`
                                  : "0ms",
                            }}
                          />
                        ) : null,
                      ),
                    )}
                    {["M", "T", "W", "T", "F", "S", "S"].map((l, r) => (
                      <text
                        fill="#8f88ad"
                        fontSize="6"
                        key={WEEKDAY[r]}
                        textAnchor="middle"
                        x={C}
                        y={C - R_IN - r * RING - RING * 0.5 + 2}
                      >
                        {l}
                      </text>
                    ))}
                    {s.monthAt.map((m, w) => {
                      if (!m) return null;
                      const [x, y] = pt(
                        R_OUT + 9,
                        GAP_DEG / 2 + (w + 0.5) * SPAN,
                      );
                      return (
                        <text
                          fill="#8f88ad"
                          fontSize="7"
                          key={`${m}-${w}`}
                          textAnchor="middle"
                          x={x}
                          y={y + 2}
                        >
                          {m}
                        </text>
                      );
                    })}
                    <g data-p>
                      <text
                        fill="#fff"
                        fontSize="17"
                        fontWeight="600"
                        textAnchor="middle"
                        x={C}
                        y={C - 1}
                      >
                        {revealed ? short(shownDate) : "-- ---"}
                      </text>
                      <text
                        fill="#fcc878"
                        fontSize="11"
                        textAnchor="middle"
                        x={C}
                        y={C + 14}
                      >
                        {revealed ? `${shown.count} contributions` : "-"}
                      </text>
                    </g>
                  </svg>

                  <div className="min-w-0">
                    <div
                      className="mb-2 flex justify-between text-[0.7rem] text-[#8f88ad]"
                      data-p
                    >
                      <span>Top days</span>
                      <span>Contributions</span>
                    </div>
                    <ol className="m-0 list-none space-y-2.5 p-0">
                      {s.top.map((d, i) => (
                        <li
                          className="grid grid-cols-[1.4rem_7.5rem_1fr_2rem] items-center gap-2 text-[0.82rem]"
                          data-p
                          key={d.date}
                        >
                          <span className="text-[#6d668c]">0{i + 1}</span>
                          <span className="text-white">
                            {WEEKDAY[rowOf(d.date)].slice(0, 3)} {short(d.date)}
                          </span>
                          <span className="h-1.5 overflow-hidden rounded-full bg-white/10">
                            <span
                              className="block h-full rounded-full bg-gradient-to-r from-[#f472b6] to-[#fcc878] transition-[width] duration-1000"
                              style={{
                                width: revealed
                                  ? `${(d.count / s.max) * 100}%`
                                  : "0%",
                                transitionDelay: `${900 + i * 150}ms`,
                              }}
                            />
                          </span>
                          <span className="text-right tabular-nums text-white">
                            {d.count}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}
              {variant === 0 && renderGrid()}
              {variant === 2 && renderRidge()}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
            <p
              className="basis-full text-[0.8rem] leading-relaxed text-[#8f88ad]"
              data-p
            >
              <span className="text-white">{WEEKDAY[s.bestRow]}s</span> are your
              strongest day, averaging{" "}
              <span className="text-white">
                {s.rowAvg[s.bestRow].toFixed(1)}
              </span>{" "}
              contributions, {(s.rowAvg[s.bestRow] / s.mean).toFixed(1)}× the{" "}
              {WEEKS}-week daily average. The biggest day was{" "}
              <span className="text-white">{long(s.best.date)}</span>.
            </p>
            <div
              className="flex items-center gap-3 text-[0.7rem] text-[#8f88ad]"
              data-p
            >
              <span>0</span>
              <span className="h-1.5 w-40 rounded-full bg-gradient-to-r from-[#3a2c82] via-[#aa8efa] to-[#fcc078]" />
              <span>{s.max}</span>
            </div>
            <a
              className="ml-auto text-[0.72rem] text-[#b6aee0] no-underline transition-colors hover:text-white"
              data-p
              href={GITHUB}
              rel="noreferrer"
              target="_blank"
            >
              github.com/dev-himanshu-x ↗
            </a>
          </div>

          {hovered && hover && (
            <div
              className="pointer-events-none absolute z-30 w-[210px] rounded-xl border border-white/15 bg-[rgba(10,8,18,0.96)] p-3 text-[0.72rem] shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
              style={{
                left: tipLeft,
                top: Math.max(8, hover.y - 24),
              }}
            >
              <div className="flex items-center justify-between text-[#8f88ad]">
                <span className="text-white">{WEEKDAY[hover.row]}</span>
                <span>{short(hovered.date)}</span>
              </div>
              <p className="mt-1.5 flex items-baseline gap-2">
                <span className="font-semibold text-[1.3rem] text-white">
                  {hovered.count}
                </span>
                {mult >= 1 && (
                  <span className="rounded-full bg-[#f472b6]/20 px-1.5 text-[0.65rem] text-[#f9a8d4]">
                    ↗ {mult.toFixed(1)}×
                  </span>
                )}
              </p>
              <p className="text-[#8f88ad]">
                contributions · vs {s.mean.toFixed(1)} daily average
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 border-white/10 border-t pt-2 text-[#8f88ad]">
                <p>
                  Day avg
                  <br />
                  <span className="text-white">
                    {s.rowAvg[hover.row].toFixed(1)}
                  </span>{" "}
                  #{place(s.rowRank(hover.row))} of 7
                </p>
                <p>
                  Week total
                  <br />
                  <span className="text-white">{s.weekTot[hover.week]}</span> #
                  {place(s.weekRank(hover.week))} of {WEEKS}
                </p>
              </div>
              <p className="mt-2 border-white/10 border-t pt-2 text-[#8f88ad]">
                Rank of all days{" "}
                <span className="text-white">
                  #{place(s.dayRank(hovered.count))} of {s.days.length}
                </span>
              </p>
            </div>
          )}

          {cursor && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute z-40 size-5 -translate-x-[3px] -translate-y-[2px] drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)] transition-[left,top] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
              style={{ left: cursor.x, top: cursor.y }}
              viewBox="0 0 24 24"
            >
              <path
                d="M4 2l15 9-6.5 1.5L9 19z"
                fill="#fff"
                stroke="#111"
                strokeLinejoin="round"
                strokeWidth="1.4"
              />
            </svg>
          )}
          <AssembleParticles card={card} run={run} />
        </div>
      </div>
    </section>
  );
}
