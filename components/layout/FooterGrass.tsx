"use client";

import dynamic from "next/dynamic";

const FooterGrassScene = dynamic(() => import("./FooterGrassScene"), {
  ssr: false,
});

/** Cursor-reactive 3D grass with drifting butterflies along the footer's bottom edge. */
export function FooterGrass() {
  return <FooterGrassScene />;
}
