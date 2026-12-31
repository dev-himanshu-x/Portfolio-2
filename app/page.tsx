import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteNav } from "@/components/layout/SiteNav";
import { ActivitySection } from "@/components/sections/ActivitySection";
import { IslandJourney } from "@/components/sections/IslandJourney";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { PROJECTS } from "@/content/projects";

export default function Home() {
  return (
    <main className="[.booting_&]:invisible">
      <SiteNav />

      {/* Act I–II: volcano hero → scroll-blended grove (one pinned world) */}
      <IslandJourney />

      {/* Act III: selected work over dark jungle ink */}
      <ProjectsSection projects={PROJECTS} />

      {/* Act IV: contribution dial */}
      <ActivitySection />

      {/* Act V: correspondence */}
      <SiteFooter />
    </main>
  );
}
