import type { CSSProperties } from "react";
import type { ParallaxLayer } from "@/components/parallax/PaperParallax";
import { Mound, Owl, OwlEyes } from "./primitives/jungleShapes";
import {
  type Anchor,
  closedPath,
  cubic,
  pines,
  ridge,
  riverPath,
  rng,
  skylinePath,
} from "./primitives/ridge";
import { Billow, Layer } from "./primitives/shapes";

// Night palette (after the reference): deep indigo sky falling to a purple
// horizon glow, with the land in ever-darker cut-paper silhouettes.
const SKY_TOP = "#171034";
const SKY_MID = "#241A50";
const GLOW_HI = "#45307E";
const GLOW = "#7A55B4";
const MTN_FAR = "#1A1240";
const MTN_FAR_LIT = "#352C7C";
const MTN_LIT = "#1D1550";
const MTN = "#120C2E";
const JUNGLE_FAR = "#0D081F";
const JUNGLE_DK = "#0A0619";
const INK = "#070412";
const STAR = "#EDEAF7";
const SMOKE_NIGHT = "#1E1546";
const LAVA = "#F26419";
const LAVA_LT = "#FBB13C";
const EMBER = "#C1300A";
const AMBER = "#FBB13C";

// Deterministic star field (integer math → identical on server & client).
const STARS: Array<[number, number, number]> = (() => {
  const rand = rng(7);
  return Array.from({ length: 230 }, (): [number, number, number] => [
    20 + rand() * 1560,
    14 + rand() * 500,
    0.9 + rand() ** 3 * 1.8,
  ]).filter(
    ([x, y]) =>
      !(x > 850 && x < 1370 && y > 220) && !(x > 560 && x < 960 && y < 90),
  );
})();

// Skylines are generated (midpoint displacement) so slopes break into rock
// facets; the volcano's cone stays a clean concave curve.
const FAR_ANCHORS: Anchor[] = [
  [0, 590],
  [48, 560],
  [96, 545],
  [132, 515],
  [168, 536],
  [214, 530],
  [262, 570],
  [330, 510],
  [372, 526],
  [412, 508],
  [452, 545],
  [520, 535],
  [566, 570],
  [640, 522],
  [686, 535],
  [724, 506],
  [770, 545],
  [830, 580],
  [900, 648],
  [1000, 654],
  [1110, 662],
  [1230, 656],
  [1310, 652],
  [1360, 590],
  [1412, 545],
  [1452, 506],
  [1486, 530],
  [1524, 475],
  [1562, 510],
  [1600, 490],
];
const FAR_SKY = ridge(FAR_ANCHORS, 7, 0.16, 4);
const FAR_LINE = skylinePath(FAR_SKY);
const FAR_FILL = closedPath(FAR_SKY);

const FOOT_ANCHORS: Anchor[] = [
  [0, 766],
  [64, 736],
  [130, 696],
  [202, 668],
  [290, 700],
  [356, 740],
  [424, 762],
  [520, 728],
  [602, 676],
  [692, 646],
  [780, 676],
  [850, 722],
  [942, 756],
  [1040, 726],
  [1122, 690],
  [1212, 668],
  [1292, 698],
  [1362, 734],
  [1442, 754],
  [1520, 728],
  [1600, 704],
];
const RIVER = riverPath(
  [
    [742, 684],
    [790, 742],
    [776, 812],
    [700, 874],
    [650, 940],
    [690, 1010],
  ],
  [4, 34, 78, 130, 210, 300],
);

const VOLCANO_CREST = `M900 648
  C 986 640 1044 540 1082 438
  L 1140 438
  C 1176 540 1238 632 1310 652`;

const FOOT_SKY = ridge(FOOT_ANCHORS, 19, 0.14, 4);
const FOOT_LINE = skylinePath(FOOT_SKY);
const FOOT_FILL = closedPath(FOOT_SKY);
const FOOT_PINES = pines(FOOT_SKY, 5, 8, 1600);

const FIREFLIES: Array<[number, number, string, string]> = (() => {
  const rand = rng(21);
  return Array.from(
    { length: 16 },
    (_, i): [number, number, string, string] => [
      50 + rand() * 1500,
      880 + rand() * 130,
      `${(rand() * 4).toFixed(1)}s`,
      `${(3.2 + rand() * 2).toFixed(1)}s`,
    ],
  );
})();

function Fireflies() {
  return (
    <svg
      className="pp-overlay pointer-events-none absolute inset-0"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      width="100%"
      height="100%"
    >
      {FIREFLIES.map(([x, y, d, t]) => (
        <circle
          className="animate-[firefly_var(--t)_ease-in-out_infinite]"
          cx={x}
          cy={y}
          fill={AMBER}
          key={`${x}-${y}`}
          r="2.6"
          style={{ animationDelay: d, "--t": t } as CSSProperties}
        />
      ))}
    </svg>
  );
}

/**
 * Starfall Canopy — the island after dark. Indigo sky with a purple horizon
 * glow, silhouette ridges, the volcano still glowing far off, and near-black
 * jungle framing the view. No water — the night sky is the spectacle; the
 * live comet/twinkle/firefly layer is added by <NightSky/> on top.
 */
export const waterfallScene: ParallaxLayer[] = [
  // 1 — night sky, horizon glow, star field
  {
    depth: 0.05,
    content: (
      <Layer>
        <defs>
          <linearGradient id="n-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SKY_TOP} />
            <stop offset="52%" stopColor={SKY_MID} />
            <stop offset="78%" stopColor={GLOW_HI} />
            <stop offset="100%" stopColor={GLOW} />
          </linearGradient>
          <radialGradient id="n-glow" cx="50%" cy="100%" r="70%">
            <stop offset="0%" stopColor={GLOW} stopOpacity="0.9" />
            <stop offset="100%" stopColor={GLOW} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#n-sky)" />
        <ellipse cx="800" cy="760" rx="900" ry="330" fill="url(#n-glow)" />
        <g fill={STAR}>
          {STARS.map(([x, y, r], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={r}
              opacity={0.45 + ((i * 37) % 10) / 20}
            />
          ))}
        </g>
        {/* paper moon with a soft halo */}
        <radialGradient id="n-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EDE9F7" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#EDE9F7" stopOpacity="0" />
        </radialGradient>
        <circle cx="330" cy="204" r="150" fill="url(#n-moon)" />
        <circle cx="330" cy="204" r="52" fill="#EDE9F2" />
        <circle cx="312" cy="190" r="10" fill="#D9D2EA" />
        <circle cx="348" cy="218" r="7" fill="#D9D2EA" />
        <circle cx="330" cy="232" r="5" fill="#D9D2EA" />
      </Layer>
    ),
  },

  // 2 — far mountain range; the volcano is one of its peaks, aglow in the dark
  {
    depth: 0.14,
    content: (
      <Layer>
        <defs>
          <linearGradient
            id="n-snow"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="330"
            x2="0"
            y2="500"
          >
            <stop offset="0%" stopColor="#EEEBFF" stopOpacity="0.96" />
            <stop offset="50%" stopColor="#C9C2F5" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#8D84D6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="n-mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={GLOW_HI} stopOpacity="0" />
            <stop offset="55%" stopColor={GLOW_HI} stopOpacity="0.34" />
            <stop offset="100%" stopColor={GLOW_HI} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="n-ember" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={LAVA} stopOpacity="0.45" />
            <stop offset="100%" stopColor={LAVA} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* crater halo + smoke sit behind the range so the glow rims the rock */}
        <ellipse cx="1111" cy="474" rx="210" ry="140" fill="url(#n-ember)" />
        <Billow x={1083} y={388} scale={0.3} fill={SMOKE_NIGHT} />
        <Billow x={1020} y={338} scale={0.26} fill={SMOKE_NIGHT} />
        <Billow x={1150} y={312} scale={0.28} fill={SMOKE_NIGHT} />
        {/* one continuous, naturally rolling range — irregular curved peaks,
            with the volcano's concave cone rising to a crater notch mid-path.
            A blurred crest stroke rims the skyline so the range separates
            from the sky glow behind it. */}
        <path
          d={FAR_LINE}
          fill="none"
          stroke={GLOW}
          strokeWidth="14"
          strokeLinecap="round"
          opacity="0.5"
          filter="url(#pp-soft)"
        />
        <path d={FAR_FILL} fill={MTN_FAR_LIT} />
        <path d={FAR_FILL} fill="url(#n-snow)" />
        <clipPath id="n-far-clip">
          <path d={FAR_FILL} />
        </clipPath>
        <path
          d={FAR_FILL}
          fill={MTN_FAR}
          clipPath="url(#n-far-clip)"
          transform="translate(26 10)"
        />
        <linearGradient
          id="n-cone"
          gradientUnits="userSpaceOnUse"
          x1="900"
          y1="0"
          x2="1310"
          y2="0"
        >
          <stop offset="0" stopColor={MTN_FAR} stopOpacity="0" />
          <stop offset="0.14" stopColor={MTN_FAR} />
          <stop offset="0.86" stopColor={MTN_FAR} />
          <stop offset="1" stopColor={MTN_FAR} stopOpacity="0" />
        </linearGradient>
        <path
          d={VOLCANO_CREST}
          fill="none"
          stroke={GLOW}
          strokeWidth="14"
          strokeLinecap="round"
          opacity="0.5"
          filter="url(#pp-soft)"
        />
        <path
          d={`${VOLCANO_CREST} L 1310 760 L 900 760 Z`}
          fill="url(#n-cone)"
        />
        <rect x="0" y="600" width="1600" height="150" fill="url(#n-mist)" />
        {/* lava veining the cone's own face */}
        <g stroke={LAVA} strokeWidth="5" fill="none" strokeLinecap="round">
          <path d="M1090 446 C 1078 520 1048 620 1000 830" />
          <path d="M1134 446 C 1146 520 1172 620 1226 830" />
        </g>
        <path
          d="M1112 446 C 1112 510 1115 620 1124 830"
          stroke={LAVA_LT}
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
          opacity="0.9"
        />
        <ellipse cx="1111" cy="439" rx="32" ry="10" fill={EMBER} />
        <ellipse cx="1111" cy="437" rx="18" ry="5.5" fill={AMBER} />
      </Layer>
    ),
  },

  // 3 — nearer foothill ridge, softer and darker
  {
    depth: 0.24,
    content: (
      <Layer>
        <path
          d={FOOT_LINE}
          fill="none"
          stroke={GLOW}
          strokeWidth="13"
          strokeLinecap="round"
          opacity="0.4"
          filter="url(#pp-soft)"
        />
        <path d={FOOT_FILL} fill={MTN_LIT} />
        <clipPath id="n-foot-clip">
          <path d={FOOT_FILL} />
        </clipPath>
        <path
          d={FOOT_FILL}
          fill={MTN}
          clipPath="url(#n-foot-clip)"
          transform="translate(34 16)"
        />
        <path d={FOOT_PINES} fill={MTN} />
      </Layer>
    ),
  },

  // 3b — a river winding out of the valley toward the viewer
  {
    depth: 0.3,
    content: (
      <Layer>
        <defs>
          <linearGradient id="n-river" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7E70D8" stopOpacity="0" />
            <stop offset="14%" stopColor="#6C5FC4" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#3A3094" />
            <stop offset="100%" stopColor="#14103C" />
          </linearGradient>
          <linearGradient id="n-sheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EDE9F7" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#EDE9F7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={RIVER} fill="url(#n-river)" />
        <g
          stroke="#EDE9F7"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.3"
        >
          <path d="M 772 770 C 786 776 796 774 806 780" />
          <path d="M 730 836 C 756 842 786 840 808 848" />
          <path d="M 660 900 C 700 908 740 906 780 916" />
          <path d="M 592 966 C 650 976 720 974 790 986" />
        </g>
      </Layer>
    ),
  },

  // 4 — far jungle silhouette
  {
    depth: 0.38,
    content: (
      <Layer>
        <Mound
          x={150}
          y={780}
          rx={360}
          ry={170}
          fill={JUNGLE_FAR}
          glow={GLOW}
          glowOpacity={0.32}
        />
        <Mound
          x={1340}
          y={770}
          rx={420}
          ry={180}
          fill={JUNGLE_FAR}
          glow={GLOW}
          glowOpacity={0.32}
        />
      </Layer>
    ),
  },

  // 5 — left jungle bank
  {
    depth: 0.52,
    content: (
      <Layer>
        <Mound
          x={60}
          y={860}
          rx={330}
          ry={230}
          fill={JUNGLE_DK}
          glow={GLOW}
          glowOpacity={0.26}
        />
      </Layer>
    ),
  },

  // 6 — right jungle mass
  {
    depth: 0.66,
    content: (
      <Layer>
        <Mound
          x={1360}
          y={900}
          rx={440}
          ry={230}
          fill={JUNGLE_DK}
          glow={GLOW}
          glowOpacity={0.26}
        />
        <Mound
          x={1520}
          y={820}
          rx={330}
          ry={270}
          fill={JUNGLE_DK}
          glow={GLOW}
          glowOpacity={0.26}
        />
      </Layer>
    ),
  },

  // 7 — near mass with the owl on a branch + resting fireflies
  {
    depth: 0.82,
    sway: 0.9,
    content: (
      <Layer>
        <Mound
          x={1580}
          y={940}
          rx={400}
          ry={300}
          fill={INK}
          glow={GLOW}
          glowOpacity={0.2}
        />
        <path
          d="M1290 700 C 1352 686 1424 688 1486 706"
          stroke={INK}
          strokeWidth="13"
          fill="none"
          strokeLinecap="round"
        />
        <Owl x={1388} y={664} scale={0.85} fill={INK} eye={AMBER} />
      </Layer>
    ),
    overlay: (
      <>
        <OwlEyes x={1388} y={664} scale={0.85} fill={INK} eye={AMBER} />
        <Fireflies />
      </>
    ),
  },

  // 8 — foreground ink mounds framing the view
  {
    depth: 1,
    sway: 1.2,
    content: (
      <Layer>
        <Mound
          x={190}
          y={1110}
          rx={500}
          ry={230}
          fill={INK}
          glow={GLOW}
          glowOpacity={0.18}
        />
        <Mound
          x={1400}
          y={1130}
          rx={560}
          ry={250}
          fill={INK}
          glow={GLOW}
          glowOpacity={0.18}
        />
      </Layer>
    ),
  },
];
