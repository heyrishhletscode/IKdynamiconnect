"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSector, sectors, type SectorId } from "@/lib/sectors";
import { enquirySchema } from "@/lib/enquiry";
import { assetUrl, isPublicPreview } from "@/lib/site";
import { Icon } from "./icon";

export function EnquiryForm({ initialSector, initialService }: { initialSector: SectorId; initialService: string }) {
  const [sector, setSector] = useState<SectorId>(initialSector);
  const [service, setService] = useState(initialService);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const services = getSector(sector)?.services ?? [];

  useEffect(() => () => {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  }, [downloadUrl]);

  async function submit(form: HTMLFormElement) {
    if (pending) return;
    setError("");
    setPending(true);
    const values = new FormData(form);
    const payload = {
      name: values.get("name"), email: values.get("email"), phone: values.get("phone"),
      company: values.get("company"), sector, service, message: values.get("message"),
      consent: values.get("consent") === "on"
    };
    try {
      if (isPublicPreview) {
        const result = enquirySchema.safeParse(payload);
        if (!result.success) {
          setError(result.error.issues[0]?.message ?? "Please check your enquiry details.");
          return;
        }
        const data = result.data;
        const brief = [
          "IK Dynamic Connect - Enquiry brief",
          "Prepared on your device. Not emailed or submitted to any provider.",
          "",
          `Name: ${data.name}`,
          `Email: ${data.email}`,
          `Phone: ${data.phone || "Not provided"}`,
          `Company: ${data.company || "Not provided"}`,
          `Sector: ${getSector(data.sector)?.name}`,
          `Service: ${services.find((item) => item.slug === data.service)?.title ?? "Help me choose"}`,
          "",
          "Requirements:",
          data.message,
          "",
          "This is not an application, quote or service commitment."
        ].join("\r\n");
        setDownloadUrl(URL.createObjectURL(new Blob([brief], { type: "text/plain;charset=utf-8" })));
        return;
      }
      const response = await fetch(assetUrl("/api/enquiries"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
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
      setError(isPublicPreview ? "Your brief could not be prepared. Nothing was sent. Please try again." : "We couldn't confirm that your enquiry was saved. Check your connection before trying again.");
    } finally {
      setPending(false);
    }
  }

  if (downloadUrl) return <div className="form-success" role="status"><span className="success-icon"><Icon name="check" /></span><h2>Your enquiry brief is ready.</h2><p>Download a copy to your device. Nothing has been uploaded, emailed or sent to a provider.</p><a href={downloadUrl} download="ik-dynamic-connect-enquiry.txt" className="button">Download enquiry brief <Icon name="arrow" /></a><small>Keep the file for your conversation with the company. Approved business contact details will be added before live enquiries are enabled.</small><Link href="/#sectors" className="text-link">Explore our world <Icon name="arrow" /></Link></div>;
  if (reference) return <div className="form-success" role="status"><span className="success-icon"><Icon name="check" /></span><h2>Your enquiry is saved locally.</h2><p>This preview has stored your enquiry on this computer. It has not been emailed, sent to a provider or submitted as a financial application.</p><div className="reference">Reference: <strong>{reference.slice(0, 8).toUpperCase()}</strong></div><small>Live delivery will be connected once the company&apos;s approved contact details and production setup are supplied.</small><Link href="/#sectors" className="button">Explore our world <Icon name="arrow" /></Link></div>;
  return <form className="enquiry-form" action={assetUrl("/api/enquiries")} method="post" onSubmit={(event) => { event.preventDefault(); void submit(event.currentTarget); }}>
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
    <label className="consent-label"><input type="checkbox" name="consent" required /><span>{isPublicPreview ? "I understand this creates a downloadable brief on my device, without uploading or sending my details." : "I agree to save these details locally for this website preview. I understand that nothing will be emailed or sent to a provider."} <Link href="/privacy">Privacy & enquiries</Link></span></label>
    {error && <div className="form-error" role="alert">{error}</div>}
    <button className="button" type={isPublicPreview ? "button" : "submit"} disabled={pending} onClick={isPublicPreview ? (event) => {
      const form = event.currentTarget.form;
      if (form?.reportValidity()) void submit(form);
    } : undefined}>{pending ? "Preparing your enquiry..." : isPublicPreview ? "Create enquiry brief" : "Save preview enquiry"}<Icon name="arrow" /></button>
  </form>;
}
