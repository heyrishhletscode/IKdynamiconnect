"use client";

import Link from "next/link";
import { useState } from "react";
import { getSector, sectors, type SectorId } from "@/lib/sectors";
import { Icon } from "./icon";

export function EnquiryForm({ initialSector, initialService }: { initialSector: SectorId; initialService: string }) {
  const [sector, setSector] = useState<SectorId>(initialSector);
  const [service, setService] = useState(initialService);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const services = getSector(sector)?.services ?? [];

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError("");
    setPending(true);
    const values = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"), email: values.get("email"), phone: values.get("phone"),
          company: values.get("company"), sector, service, message: values.get("message"),
          consent: values.get("consent") === "on"
        })
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = result && typeof result === "object" && "error" in result && typeof result.error === "string" ? result.error : "The enquiry could not be saved. Please try again.";
        setError(message);
        return;
      }
      if (!result || typeof result !== "object" || !("id" in result) || typeof result.id !== "string" || !("delivery" in result) || result.delivery !== "local-preview-only") {
        setError("The server returned an unexpected confirmation. Please check before submitting again.");
        return;
      }
      setReference(result.id);
    } catch (cause) {
      console.error("Enquiry submission failed.", cause instanceof Error ? cause.name : "UnknownError");
      setError("We couldn't confirm that your enquiry was saved. Check your connection before trying again.");
    } finally {
      setPending(false);
    }
  }

  if (reference) return <div className="form-success" role="status"><span className="success-icon"><Icon name="check" /></span><h2>Your enquiry is saved locally.</h2><p>This preview has stored your enquiry on this computer. It has not been emailed, sent to a provider or submitted as a financial application.</p><div className="reference">Reference: <strong>{reference.slice(0, 8).toUpperCase()}</strong></div><small>Live delivery will be connected once the company&apos;s approved contact details and production setup are supplied.</small><Link href="/#sectors" className="button">Explore our world <Icon name="arrow" /></Link></div>;
  return <form className="enquiry-form" action="/api/enquiries" method="post" onSubmit={submit}>
    <h2>Let&apos;s connect the dots.</h2><p>Share a little about what you have in mind. * Required fields.</p>
    <noscript><p className="form-error">Enable JavaScript to save a preview enquiry. The form will not accept submissions without it.</p></noscript>
    <div className="form-grid">
      <label className="form-field"><span>Your name *</span><input name="name" autoComplete="name" placeholder="Your full name" required minLength={2} maxLength={100} /></label>
      <label className="form-field"><span>Email address *</span><input name="email" type="email" autoComplete="email" placeholder="you@company.com" required maxLength={254} /></label>
      <label className="form-field"><span>Phone number <small>Optional</small></span><input name="phone" type="tel" autoComplete="tel" placeholder="+91" maxLength={24} pattern="[+\(\)0-9\s\-]{7,24}" /></label>
      <label className="form-field"><span>Company <small>Optional</small></span><input name="company" autoComplete="organization" placeholder="Company name" maxLength={120} /></label>
      <label className="form-field"><span id="sector-label">I&apos;m interested in *</span><select aria-labelledby="sector-label" name="sector" value={sector} onChange={(event) => {
        const selected = getSector(event.target.value);
        if (selected) { setSector(selected.id); setService(""); }
      }}>{sectors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label className="form-field"><span id="service-label">Service</span><select aria-labelledby="service-label" name="service" value={service} onChange={(event) => setService(event.target.value)}><option value="">Help me choose</option>{services.map((item) => <option key={item.slug} value={item.slug}>{item.title}</option>)}</select></label>
      <label className="form-field full"><span>What would you like to explore? *</span><textarea name="message" rows={4} minLength={15} maxLength={3000} required placeholder="Tell us about your requirements, location or next big idea. Please don't include sensitive documents or account details." /></label>
    </div>
    <label className="consent-label"><input type="checkbox" name="consent" required /><span>I agree to save these details locally for this website preview. I understand that nothing will be emailed or sent to a provider. <Link href="/privacy">Privacy & enquiries</Link></span></label>
    {error && <div className="form-error" role="alert">{error}</div>}
    <button className="button" type="submit" disabled={pending}>{pending ? "Saving your enquiry..." : "Save preview enquiry"}<Icon name="arrow" /></button>
  </form>;
}
