"use client";

import dynamic from "next/dynamic";

const FooterButterfliesScene = dynamic(
  () => import("./FooterButterfliesScene"),
  { ssr: false },
);

/** A few 3D butterflies roaming around the heading they are placed over. */
export function FooterButterflies() {
  return <FooterButterfliesScene />;
}
