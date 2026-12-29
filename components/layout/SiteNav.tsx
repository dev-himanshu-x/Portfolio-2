"use client";

import { useEffect, useState } from "react";
import { scrollToY } from "@/components/providers/SmoothScroll";
import { SITE } from "@/content/site";

const NAV_BASE =
  "fixed inset-x-0 top-0 z-[60] flex items-center justify-between gap-6 px-[clamp(1.25rem,3vw,2.2rem)] py-[1.1rem] font-mono text-[0.72rem] tracking-[0.16em] transition-[background-color] duration-300 ease-[ease]";
const NAV_OVER_ART = "pointer-events-none text-white mix-blend-difference";
const NAV_LAVA = "pointer-events-none text-ink";
const NAV_HIDDEN = "invisible opacity-0";
const NAV_ITEM = "pointer-events-auto m-0 text-inherit no-underline";
const NAV_LINK = `${NAV_ITEM} relative cursor-pointer border-0 bg-transparent p-0 tracking-[inherit] [font:inherit] after:absolute after:-bottom-[5px] after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-[350ms] after:ease-[cubic-bezier(0.65,0,0.35,1)] after:content-[''] hover:after:origin-left hover:after:scale-x-100`;
const FRAME_CORNERS = [
  "top-3 left-3 border-r-0 border-b-0",
  "top-3 right-3 border-b-0 border-l-0",
  "bottom-3 left-3 border-t-0 border-r-0",
  "right-3 bottom-3 border-t-0 border-l-0",
];

/**
 * Fixed HUD chrome: top nav + corner frame brackets. Rendered in
 * mix-blend-mode: difference so it reads over cream sky and black smoke alike
 * without ever boxing out the artwork beneath. It only belongs to the two
 * hero plates, so it hides once they have scrolled away. While
 * the lava pours over the screen the text turns plain ink black.
 */
export function SiteNav() {
  const [solid, setSolid] = useState(false);
  const [lava, setLava] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const sync = () => setLava(html.dataset.lava === "on");
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ["data-lava"] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    const hero = document.getElementById("top");
    if (!hero) return;
    const io = new IntersectionObserver(
      ([entry]) => setSolid(!entry.isIntersecting),
      { rootMargin: "-2px 0px 0px 0px" },
    );
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <header
        className={`${NAV_BASE} ${solid ? NAV_HIDDEN : lava ? NAV_LAVA : NAV_OVER_ART}`}
      >
        <a
          className={`${NAV_ITEM} font-display text-[0.95rem] font-extrabold tracking-[0.08em]`}
          href="#top"
        >
          PORTFOLIO
          <span className="ml-[0.2em] align-super font-mono text-[0.62rem] font-normal opacity-75">
            ©{SITE.year}
          </span>
        </a>
        <nav className="flex gap-8">
          <button
            type="button"
            className={NAV_LINK}
            onClick={() => {
              const track = document.getElementById("top");
              if (!track) return;
              const run = track.offsetHeight - window.innerHeight;
              scrollToY(track.offsetTop + run * 0.95);
            }}
          >
            WORK
          </button>
          <a className={NAV_LINK} href="#contact">
            CONTACT
          </a>
        </nav>
        <p className={`${NAV_ITEM} flex items-center gap-2`}>
          CREATIVE DEVELOPER
        </p>
      </header>

      <div className="contents" aria-hidden="true">
        {FRAME_CORNERS.map((pos) => (
          <i
            key={pos}
            className={`pointer-events-none fixed z-[55] size-[18px] border-[1.5px] ${lava ? "border-ink" : "border-[rgba(255,255,255,0.85)] mix-blend-difference"} ${pos}`}
          />
        ))}
      </div>
    </>
  );
}
