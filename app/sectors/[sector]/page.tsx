import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { SectorArt } from "@/components/sector-art";
import { enquiryHref, financialNotice, getSector, sectors } from "@/lib/sectors";

export const dynamicParams = false;
export function generateStaticParams() {
  return sectors.map(({ id }) => ({ sector: id }));
}
export async function generateMetadata({ params }: { params: Promise<{ sector: string }> }): Promise<Metadata> {
  const sector = getSector((await params).sector);
  return { title: sector?.name ?? "Sector not found", description: sector?.description };
}

export default async function SectorPage({ params }: { params: Promise<{ sector: string }> }) {
  const sector = getSector((await params).sector);
  if (!sector) notFound();
  const groups = Array.from(new Set(sector.services.map((service) => service.group)));
  return <main id="main" className={`theme-${sector.id}`}>
    <div className="section-shell">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><Icon name="arrow" /><Link href="/#sectors">Our sectors</Link><Icon name="arrow" /><span aria-current="page">{sector.name}</span></nav>
      <section className="sector-hero">
        <div><span className="eyebrow"><span className="section-number">{sector.number} /</span>{sector.name.toUpperCase()}</span><h1>{sector.headline}</h1><p>{sector.description}</p><div className="hero-actions"><a href="#services" className="button">Explore services <Icon name="arrow" /></a><Link className="text-link" href={enquiryHref(sector.id)}>Talk to us <span className="round-arrow"><Icon name="arrow" /></span></Link></div></div>
        <SectorArt sector={sector.id} large />
      </section>
      <section id="services" className="services-section">
        <div className="section-heading"><div><span className="eyebrow">FIND YOUR CONNECTION</span><h2>The right solution.<br /><span className="muted-heading">For your next step.</span></h2></div><p>Explore the possibilities below.<br />We&apos;ll help you turn a requirement into a plan.</p></div>
        {groups.map((group) => <div className="service-group" key={group}><h3>{group}</h3><div className="service-grid">
          {sector.services.filter((service) => service.group === group).map((service) => <Link className="service-card" key={service.slug} href={`/sectors/${sector.id}/${service.slug}`}><Icon name={sector.id} /><h4>{service.title}</h4><p>{service.description}</p><span>Discover more <Icon name="arrow" /></span></Link>)}
        </div></div>)}
        {sector.id === "telecom" && <div className="sector-crosslink"><div><h3>Your network is just the beginning.</h3><p>Explore AWS, Google Cloud and Google Workspace in our cloud sector.</p></div><Link href="/sectors/cloud">Discover cloud <Icon name="arrow" /></Link></div>}
        {sector.id === "cloud" && <div className="info-notice"><Icon name="shield" /><p>AWS, Google Cloud and Google Workspace are third-party platforms. Service descriptions do not imply an authorised partnership or certification. Available plans, licensing, fees and provider terms are confirmed during consultation.</p></div>}
        {sector.id === "fintech" && <div className="info-notice"><Icon name="shield" /><p>{financialNotice}</p></div>}
      </section>
      <section className="sector-faq">
        <div><span className="eyebrow">A LITTLE MORE CLARITY</span><h2>Good questions.<br />Clearer next steps.</h2></div>
        <div className="faq-list">
          <details><summary>How do I find the right service?<Icon name="chevron" /></summary><p>Explore a service above, then share your requirements through our enquiry form. You can also choose &quot;Help me choose&quot; if you would like to start with a broader conversation.</p></details>
          <details><summary>Where can I see plans and pricing?<Icon name="chevron" /></summary><p>Pricing depends on your requirements, provider availability and the scope of service. No live tariff or financial offer is published in this preview. Final pricing and terms must be provided and agreed before proceeding.</p></details>
          <details><summary>{sector.id === "consultancy" ? "Is a placement guaranteed?" : sector.id === "fintech" ? "Is approval guaranteed?" : "Is every service available in my location?"}<Icon name="chevron" /></summary><p>{sector.id === "consultancy" ? "No. Training and placement support do not guarantee employment. Hiring decisions, role availability and selection criteria remain with the employer." : sector.id === "fintech" ? "No. Eligibility, approval and product terms are determined by the relevant lender, insurer or issuer. An enquiry is not an application or an approval." : "Availability depends on location, provider coverage, technical feasibility and your requirements. These details are checked before any commitment."}</p></details>
        </div>
      </section>
    </div>
    <section className="contact-banner section-shell"><div><span className="eyebrow">LET&apos;S CONNECT THE DOTS</span><h2>Your requirement.<br /><em>Our starting point.</em></h2><p>{sector.tagline}</p><Link href={enquiryHref(sector.id)} className="button">Start a conversation <Icon name="arrow" /></Link></div><div className="cta-art" aria-hidden="true"><div /><div /><div /><span><Icon name={sector.id} /></span></div></section>
  </main>;
}
