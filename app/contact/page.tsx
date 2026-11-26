import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ContactEnquiry } from "@/components/contact-enquiry";
import { Icon } from "@/components/icon";
import { isPublicPreview } from "@/lib/site";

export const metadata: Metadata = { title: "Let's connect", description: "Start a conversation about telecom, cloud, consultancy, banking or fintech services." };

export default function ContactPage() {
  return <main id="main" className="section-shell">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><Icon name="arrow" /><span aria-current="page">Let&apos;s connect</span></nav>
    <div className="contact-layout">
      <section className="contact-intro"><span className="eyebrow"><span className="yellow-dot" />EVERY POSSIBILITY STARTS SOMEWHERE</span><h1>It starts with<br /><span>a conversation.</span></h1><p>Tell us what you&apos;re building, exploring or looking for. Let&apos;s find the right connection for your next chapter.</p><div className="contact-points"><div><Icon name="consultancy" />Your needs, before our solutions.</div><div><Icon name="globe" />Four sectors. One starting point.</div><div><Icon name="shield" />Clear scope. No assumed commitments.</div></div><div className="contact-preview-note"><Icon name="shield" /><p><strong>{isPublicPreview ? "You're exploring a public design preview." : "You're exploring a local website preview."}</strong><br />{isPublicPreview ? "Create a downloadable enquiry brief on your own device. Nothing is uploaded or emailed. Business contact details and live delivery are awaiting confirmation." : "Enquiries are saved on this computer only. Company email, phone, office address and live delivery are awaiting confirmation. Please use sample details while reviewing."}</p></div></section>
      <Suspense fallback={<p role="status">Loading your enquiry form...</p>}><ContactEnquiry /></Suspense>
      <noscript><p>Enable JavaScript to use the enquiry form. Nothing can be submitted without it.</p></noscript>
    </div>
  </main>;
}
