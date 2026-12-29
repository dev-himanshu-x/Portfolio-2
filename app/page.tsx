import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteNav } from "@/components/layout/SiteNav";
import { ActivitySection } from "@/components/sections/ActivitySection";
import { IslandJourney } from "@/components/sections/IslandJourney";

export default function Home() {
  return (
    <main className="[.booting_&]:invisible">
      <SiteNav />

      {/* Act I–II: volcano hero → scroll-blended grove (one pinned world) */}
      <IslandJourney />

      {/* Act III: contribution dial */}
      <ActivitySection />

      {/* Act IV: correspondence */}
      <SiteFooter />
    </main>
  );
}
