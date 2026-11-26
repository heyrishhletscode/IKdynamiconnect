import { HeroExperience, ScrollProgress } from "@/components/experience";
import { CompanyIntroduction } from "@/components/company-introduction";
import "./home-introduction.css";

export default function Home() {
  return <main id="main">
    <ScrollProgress />
    <section id="sectors" className="globe-gateway" aria-labelledby="hero-heading">
      <h1 id="hero-heading" className="visually-hidden">IK Dynamic Connect</h1>
      <HeroExperience />
    </section>
    <CompanyIntroduction />
  </main>;
}
