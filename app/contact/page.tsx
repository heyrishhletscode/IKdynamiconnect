import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/enquiry-form";
import { Icon } from "@/components/icon";
import { getSector } from "@/lib/sectors";

export const metadata: Metadata = { title: "Let's connect", description: "Start a conversation about telecom, cloud, consultancy, banking or fintech services." };

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const sector = getSector(typeof query.sector === "string" ? query.sector : "") ?? getSector("telecom")!;
  const service = sector.services.find((item) => item.slug === query.service)?.slug ?? "";
  return <main id="main" className="section-shell">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><Icon name="arrow" /><span aria-current="page">Let&apos;s connect</span></nav>
    <div className="contact-layout">
      <section className="contact-intro"><span className="eyebrow"><span className="yellow-dot" />EVERY POSSIBILITY STARTS SOMEWHERE</span><h1>It starts with<br /><span>a conversation.</span></h1><p>Tell us what you&apos;re building, exploring or looking for. Let&apos;s find the right connection for your next chapter.</p><div className="contact-points"><div><Icon name="consultancy" />Your needs, before our solutions.</div><div><Icon name="globe" />Four sectors. One starting point.</div><div><Icon name="shield" />Clear scope. No assumed commitments.</div></div><div className="contact-preview-note"><Icon name="shield" /><p><strong>You&apos;re exploring a local website preview.</strong><br />Enquiries are saved on this computer only. Company email, phone, office address and live delivery are awaiting confirmation. Please use sample details while reviewing.</p></div></section>
      <EnquiryForm key={`${sector.id}-${service}`} initialSector={sector.id} initialService={service} />
    </div>
  </main>;
}
