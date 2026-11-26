import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { enquiryHref, financialNotice, getSector, sectors } from "@/lib/sectors";

type Params = Promise<{ sector: string; service: string }>;
export const dynamicParams = false;
export function generateStaticParams() {
  return sectors.flatMap((sector) => sector.services.map((service) => ({ sector: sector.id, service: service.slug })));
}
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const route = await params;
  const service = getSector(route.sector)?.services.find((item) => item.slug === route.service);
  return { title: service?.title ?? "Service not found", description: service?.description };
}
export default async function ServicePage({ params }: { params: Params }) {
  const route = await params;
  const sector = getSector(route.sector);
  const service = sector?.services.find((item) => item.slug === route.service);
  if (!sector || !service) notFound();
  const related = sector.services.filter((item) => item.slug !== service.slug).slice(0, 3);
  return <main id="main" className={`theme-${sector.id}`}>
    <div className="section-shell">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><Icon name="arrow" /><Link href={`/sectors/${sector.id}`}>{sector.name}</Link><Icon name="arrow" /><span aria-current="page">{service.title}</span></nav>
      <section className="service-hero">
        <div><span className="eyebrow"><Icon name={sector.id} />{service.group.toUpperCase()}</span><h1>{service.title}</h1><p>{service.description}</p><Link className="button" href={enquiryHref(sector.id, service.slug)}>Enquire about this service <Icon name="arrow" /></Link></div>
        <div className="service-scope"><span>LET&apos;S BUILD YOUR BRIEF</span><h2>What we&apos;ll explore.</h2><ul>{service.features.map((feature) => <li key={feature}><Icon name="check" />{feature}</li>)}</ul><p>Scope, availability, pricing and provider terms are confirmed before you proceed. This page is an introduction, not a contractual offer.</p></div>
      </section>
      {sector.id === "fintech" && <div className="info-notice"><Icon name="shield" /><p>{financialNotice} Do not share PAN, Aadhaar, account details or other sensitive financial documents in the enquiry form.</p></div>}
      {sector.id === "cloud" && <div className="info-notice"><Icon name="cloud" /><p>Platform names belong to their respective owners. No provider partnership or certification is claimed. Current licensing, terms and charges need to be confirmed for your requirements.</p></div>}
      {sector.id === "consultancy" && <div className="info-notice"><Icon name="consultancy" /><p>Employment, interview selection and outcomes are not guaranteed. Training scope, fees and placement support should be agreed before any engagement.</p></div>}
      <section className="related-services"><h2>Keep exploring.</h2><div className="service-grid">{related.map((item) => <Link className="service-card" href={`/sectors/${sector.id}/${item.slug}`} key={item.slug}><Icon name={sector.id} /><h3>{item.title}</h3><p>{item.description}</p><span>Explore service <Icon name="arrow" /></span></Link>)}</div></section>
    </div>
  </main>;
}
