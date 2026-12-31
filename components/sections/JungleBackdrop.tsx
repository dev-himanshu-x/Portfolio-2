import { BigLeaf, Clump, FanLeaf } from "@/scenes/primitives/jungleShapes";

const CANOPY_BACK = ["#1c5a34", "#246b3c", "#1a5030"];
const CANOPY_FRONT = ["#0e3220", "#124027", "#0f3622"];

const VINES: Array<[number, number, number]> = [
  [90, 300, 0],
  [210, 190, 1.4],
  [330, 360, 0.6],
  [470, 230, 2.1],
  [620, 330, 0.9],
  [790, 200, 1.8],
  [930, 380, 0.3],
  [1070, 250, 2.4],
  [1210, 320, 1.1],
  [1350, 210, 0.5],
  [1480, 350, 1.9],
];

const BEAMS: Array<[string, string, string]> = [
  ["left-[8%] w-[9vw] rotate-[14deg]", "0s", "0.5"],
  ["left-[30%] w-[6vw] rotate-[16deg]", "-3s", "0.4"],
  ["left-[52%] w-[11vw] rotate-[13deg]", "-6s", "0.55"],
  ["left-[74%] w-[7vw] rotate-[15deg]", "-9s", "0.42"],
];

const FLIES = Array.from({ length: 16 }, (_, i) => ({
  x: ((i * 53 + 17) % 94) + 3,
  y: 14 + ((i * 37 + 9) % 74),
  d: `${(i % 7) * 0.45}s`,
}));

const FERNS: Array<[number, number, number, number]> = [
  [60, 330, 1.5, -110],
  [260, 350, 1.2, -100],
  [520, 340, 1.4, -115],
  [820, 350, 1.3, -95],
  [1100, 335, 1.5, -105],
  [1360, 350, 1.3, -112],
  [1560, 340, 1.4, -98],
];

function Vine({ x, len, delay }: { x: number; len: number; delay: number }) {
  const steps = Math.floor(len / 60);
  return (
    <g
      className="motion-safe:animate-[vine-sway_7s_ease-in-out_infinite]"
      style={{
        transformOrigin: `${x}px 0px`,
        animationDelay: `${-delay * 2}s`,
      }}
    >
      <path
        d={`M${x} 0 C${x + 16} ${len * 0.3} ${x - 16} ${len * 0.62} ${x + 4} ${len}`}
        fill="none"
        stroke="#4c9a52"
        strokeLinecap="round"
        strokeWidth="3"
      />
      {Array.from({ length: steps }, (_, j) => {
        const y = 50 + j * 58;
        const side = j % 2 === 0 ? 1 : -1;
        return (
          <ellipse
            cx={x + side * 11}
            cy={y}
            fill={j % 3 === 0 ? "#3f8a4a" : "#2c6b36"}
            key={y}
            rx="13"
            ry="5.5"
            transform={`rotate(${side * 32} ${x + side * 11} ${y})`}
          />
        );
      })}
      <circle cx={x + 4} cy={len + 4} fill="#f08a2d" r="5" />
    </g>
  );
}

export function JungleBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[linear-gradient(to_bottom,#06130b_0%,#0f2b1a_22%,#14391f_52%,#0e2c19_80%,#06130b_100%)]"
    >
      <div className="absolute inset-x-0 top-0 h-[38%] bg-[radial-gradient(ellipse_70%_100%_at_50%_0%,rgba(252,232,160,0.2),transparent_72%)]" />

      {BEAMS.map(([pos, delay, peak]) => (
        <div
          className={`absolute -top-[6%] h-[70%] origin-top bg-[linear-gradient(to_bottom,rgba(255,236,170,0.55),rgba(255,236,170,0))] blur-[14px] mix-blend-screen motion-safe:animate-[shaft-pulse_11s_ease-in-out_infinite] ${pos}`}
          key={pos}
          style={{ animationDelay: delay, opacity: Number(peak) * 1.1 }}
        />
      ))}

      <div className="absolute top-0 -left-[1.2vw] h-full w-[5.5vw] bg-[repeating-linear-gradient(90deg,rgba(0,0,0,0.28)_0_2px,transparent_2px_9px),linear-gradient(90deg,#1f130a,#4a3220_45%,#1a0f07)] [clip-path:polygon(8%_0,100%_0,92%_100%,0_100%)]" />
      <div className="absolute top-0 -right-[1.6vw] h-full w-[4.6vw] bg-[repeating-linear-gradient(90deg,rgba(0,0,0,0.28)_0_2px,transparent_2px_9px),linear-gradient(90deg,#1a0f07,#43301e_55%,#1f130a)] [clip-path:polygon(0_0,92%_0,100%_100%,8%_100%)]" />
      <div className="absolute top-0 left-[13%] h-full w-[1.6vw] bg-[linear-gradient(90deg,#10261a,#1d4128,#0d2015)] opacity-50 blur-[2px]" />
      <div className="absolute top-0 right-[11%] h-full w-[1.3vw] bg-[linear-gradient(90deg,#10261a,#1d4128,#0d2015)] opacity-40 blur-[2px]" />

      <svg
        className="absolute inset-x-0 top-0 h-[min(46%,560px)] w-full"
        preserveAspectRatio="xMidYMin slice"
        viewBox="0 0 1600 420"
      >
        {CANOPY_BACK.map((fill, row) =>
          Array.from({ length: 14 }, (_, i) => (
            <Clump
              fill={fill}
              key={`b${row}-${i}`}
              scale={1.1 + ((i + row) % 3) * 0.28}
              x={-90 + i * 130 + row * 44}
              y={16 + row * 22}
            />
          )),
        )}
        {VINES.map(([x, len, d]) => (
          <Vine delay={d} key={x} len={len} x={x} />
        ))}
        {CANOPY_FRONT.map((fill, row) =>
          Array.from({ length: 12 }, (_, i) => (
            <Clump
              fill={fill}
              key={`f${row}-${i}`}
              scale={1.3 + ((i * 2 + row) % 3) * 0.3}
              x={-60 + i * 150 + row * 60}
              y={-34 + row * 14}
            />
          )),
        )}
      </svg>

      <div className="absolute inset-x-0 top-[42%] h-[22%] bg-[linear-gradient(to_bottom,transparent,rgba(170,214,170,0.1),transparent)]" />

      <svg
        className="absolute inset-x-0 bottom-0 h-[min(26%,380px)] w-full"
        preserveAspectRatio="xMidYMax slice"
        viewBox="0 0 1600 380"
      >
        <Clump fill="#0a1f12" scale={2.6} x={-120} y={380} />
        <Clump fill="#0c2415" scale={2.4} x={520} y={400} />
        <Clump fill="#0a1f12" scale={2.8} x={1140} y={390} />
        {FERNS.map(([x, y, sc, ang]) => (
          <FanLeaf
            a0={ang - 55}
            a1={ang + 55}
            blades={9}
            fill={sc > 1.4 ? "#1f5a2c" : "#2a6e35"}
            key={x}
            scale={sc}
            x={x}
            y={y}
          />
        ))}
        <BigLeaf
          fill="#173f22"
          rot={-24}
          scale={1.5}
          vein="#0d2616"
          x={380}
          y={372}
        />
        <BigLeaf
          fill="#173f22"
          rot={204}
          scale={1.6}
          vein="#0d2616"
          x={1240}
          y={376}
        />
      </svg>

      {FLIES.map((f) => (
        <span
          className="absolute size-[4px] rounded-full bg-[#ffe08a] shadow-[0_0_8px_2px_rgba(255,214,110,0.8)] motion-safe:animate-[twinkle_3.2s_ease-in-out_infinite] motion-reduce:opacity-70"
          key={`${f.x}-${f.y}`}
          style={{ left: `${f.x}%`, top: `${f.y}%`, animationDelay: f.d }}
        />
      ))}
    </div>
  );
}
