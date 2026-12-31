import { EYEBROW } from "@/lib/styles";

const TAG_CORNERS = [
  "top-0 left-0 border-r-0 border-b-0",
  "top-0 right-0 border-b-0 border-l-0",
  "bottom-0 left-0 border-t-0 border-r-0",
  "right-0 bottom-0 border-t-0 border-l-0",
];

const HUD_TAG =
  "absolute bottom-[clamp(1.6rem,6vh,3.4rem)] left-gutter z-[5] m-0 max-w-[calc(100%-2*var(--spacing-gutter))] px-[1.1rem] py-[0.9rem] pointer-events-none";
const HUD_TAG_LIGHT = `${HUD_TAG} bg-[rgba(247,245,240,0.9)] text-ink backdrop-blur-[6px]`;
const HUD_TAG_DARK = `${HUD_TAG} border border-[rgba(247,245,240,0.16)] bg-[rgba(23,16,52,0.55)] text-paper backdrop-blur-[8px]`;

export function HudTag({
  dark,
  plate,
  title,
  meta,
}: {
  dark?: boolean;
  plate: string;
  title: string;
  meta: string;
}) {
  return (
    <figure className={dark ? HUD_TAG_DARK : HUD_TAG_LIGHT} data-hud-tag>
      {TAG_CORNERS.map((pos) => (
        <i
          key={pos}
          className={`absolute size-3 border-[1.5px] ${dark ? "border-[rgba(247,245,240,0.85)]" : "border-ink"} ${pos}`}
        />
      ))}
      <p className={`${EYEBROW} mb-[0.4rem]`}>{plate}</p>
      <h2 className="mt-0 mb-[0.45rem] font-display text-[clamp(1.5rem,3.4vw,2.4rem)] leading-none font-extrabold">
        {title}
      </h2>
      <p className="m-0 font-mono text-[0.66rem] tracking-[0.2em]">{meta}</p>
    </figure>
  );
}
