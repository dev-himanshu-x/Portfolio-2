import type { Metadata, Viewport } from "next";
import {
  Anton,
  Bricolage_Grotesque,
  DM_Sans,
  Space_Mono,
} from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { DesktopOnly } from "@/components/layout/DesktopOnly";
import { Loader } from "@/components/layout/Loader";
import { SmallScreenNotice } from "@/components/layout/SmallScreenNotice";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { SITE } from "@/content/site";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--nf-display",
});

const outline = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--nf-outline",
});

const body = DM_Sans({
  subsets: ["latin"],
  weight: "400",
  variable: "--nf-body",
});

const mono = Space_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--nf-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#171034",
};

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static inline script must run before first paint
          dangerouslySetInnerHTML={{
            __html:
              'history.scrollRestoration="manual";var h=document.documentElement;h.classList.add("loading");setTimeout(function(){h.classList.remove("loading")},8000);try{var n=performance.getEntriesByType("navigation")[0];if(n&&n.type!=="navigate"&&+sessionStorage.getItem("scrollY")>0)h.classList.add("booting");}catch(e){}',
          }}
        />
      </head>
      <body
        className={`${display.variable} ${outline.variable} ${body.variable} ${mono.variable}`}
      >
        <SmallScreenNotice />
        <DesktopOnly>
          <Loader />
          <SmoothScroll />
          {children}
        </DesktopOnly>
        {/* Cloudflare Web Analytics */}
        <script
          type="module"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "5cf1c3bbb61143508703cde50a40fcd0"}'
          defer
        />
        {/* End Cloudflare Web Analytics */}
      </body>
    </html>
  );
}
