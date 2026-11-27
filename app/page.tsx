import { CyberDashboard } from "@/components/cyber/cyber-dashboard";
import { LandingHero } from "@/components/cyber/landing-hero";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <LandingHero />
      <CyberDashboard />
    </div>
  );
}
