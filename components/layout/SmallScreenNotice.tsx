import { SITE } from "@/content/site";
import { EYEBROW } from "@/lib/styles";

export function SmallScreenNotice() {
  return (
    <aside
      aria-live="polite"
      className="fixed inset-0 z-[10000] hidden flex-col items-center justify-center gap-5 bg-[#07040f] px-8 text-center text-paper max-md:flex"
      data-small-screen
    >
      <p className={`${EYEBROW} m-0 text-lava`}>PORTFOLIO ©{SITE.year}</p>
      <h1 className="m-0 font-display text-[1.9rem] leading-tight font-extrabold">
        Best viewed on a larger screen
      </h1>
      <p className="m-0 max-w-[22rem] text-[0.95rem] leading-relaxed text-[rgba(247,245,240,0.72)]">
        This portfolio is built for tablets, laptops and desktops. Please open
        it on a screen at least 768 px wide to see it properly.
      </p>
      <p className="m-0 font-mono text-[0.66rem] tracking-[0.2em] text-[rgba(247,245,240,0.5)]">
        {SITE.name.toUpperCase()}
      </p>
    </aside>
  );
}
