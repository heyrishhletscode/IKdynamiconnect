"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { homepageSchema, prepareDraftImage, publishedHomepage, type HomepageContent } from "@/lib/homepage-content";
import { assetUrl, siteVersion } from "@/lib/site";
import { sectors } from "@/lib/sectors";
import { Icon } from "./icon";
import { IntroductionMotionControl } from "./experience";

const changeEvent = "ik-homepage-draft-change";
const storageKey = `ik-homepage-draft:${siteVersion || "local"}`;
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changeEvent, listener);
  };
}
function snapshot() {
  try { return localStorage.getItem(storageKey); }
  catch { return "storage-unavailable"; }
}
function downloadContent(content: HomepageContent) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: "application/json" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "homepage-content.json";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const imageUrl = (source: string) => source.startsWith("/") ? assetUrl(source) : source;

export function CompanyIntroduction() {
  const stored = useSyncExternalStore(subscribe, snapshot, () => null);
  const saved = useMemo(() => {
    if (!stored) return { content: null, error: "" };
    if (stored === "storage-unavailable") return { content: null, error: "Browser storage is unavailable. You can still edit and download a draft." };
    try {
      const parsed = homepageSchema.safeParse(JSON.parse(stored));
      if (parsed.success) return { content: parsed.data, error: "" };
    } catch { /* The preserved draft is reported below, not silently discarded. */ }
    return { content: null, error: "Your stored draft could not be loaded. It has not been deleted; published content is shown instead." };
  }, [stored]);
  const [working, setWorking] = useState<HomepageContent | null>(null);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busyImage, setBusyImage] = useState<string | null>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const content = working ?? saved.content ?? publishedHomepage;

  function update(patch: Partial<HomepageContent>) {
    setWorking((previous) => ({ ...(previous ?? content), ...patch }));
    setMessage("");
  }
  function updatePartner(id: string, patch: Partial<HomepageContent["partners"][number]>) {
    setWorking((previous) => {
      const base = previous ?? content;
      return { ...base, partners: base.partners.map((partner) => partner.id === id ? { ...partner, ...patch } : partner) };
    });
    setMessage("");
  }
  function validatedContent() {
    const result = homepageSchema.safeParse(content);
    if (!result.success) {
      setError("Add an introduction title and at least 20 characters of company information. Keep names and biographies within the field limits.");
      return null;
    }
    setError("");
    return result.data;
  }
  function save() {
    const value = validatedContent();
    if (!value) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
      window.dispatchEvent(new Event(changeEvent));
      setMessage("Draft saved on this browser only. Download it to request a published update.");
    } catch {
      setError("The draft could not be saved in this browser. Download a copy before leaving the page.");
    }
  }
  async function importDraft(file: File) {
    try {
      if (file.size > 2_500_000) throw new Error("Choose a draft smaller than 2.5 MB.");
      const parsed = homepageSchema.safeParse(JSON.parse(await file.text()));
      if (!parsed.success) throw new Error("This is not a valid homepage-content.json draft. Your current content was not changed.");
      setWorking(parsed.data);
      setError("");
      setMessage("Draft imported for review. Save it on this browser or download a copy; it is not published.");
    } catch (cause) {
      setError(cause instanceof SyntaxError ? "The file is not valid JSON. Your current content was not changed." : cause instanceof Error ? cause.message : "The draft could not be imported.");
    }
  }
  async function upload(file: File, partnerId?: string) {
    setBusyImage(partnerId ?? "founder");
    setError("");
    try {
      const image = await prepareDraftImage(file, !partnerId);
      if (partnerId) updatePartner(partnerId, { image });
      else update({ founderPhoto: image });
      setMessage("Image added to this draft. Nothing has been uploaded.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The image could not be read. Please try another file.");
    } finally {
      setBusyImage(null);
    }
  }
  function reset() {
    if (!window.confirm("Discard this browser draft and restore the published introduction?")) return;
    try {
      localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event(changeEvent));
      setWorking(null);
      setError("");
      setMessage("Published content restored.");
    } catch {
      setError("The saved draft could not be removed. Your current content has been preserved.");
    }
  }

  return <section id="about" className={`company-introduction ${editing ? "is-editing" : ""}`} aria-labelledby="introduction-title">
    <div className="reading-watermark-layer" aria-hidden="true"><div className="reading-watermark-sticky"><Image src={assetUrl("/brand-seal.png")} alt="" width={900} height={900} unoptimized className="reading-watermark" /></div></div>
    <div className="connection-ribbon">
      <div className="connection-ribbon-track">
        {[0, 1].map((repeat) => <div className="connection-ribbon-group" key={repeat} aria-hidden={repeat === 1}>{sectors.map((sector) => <span key={sector.id}><Icon name={sector.id} />{sector.name}<i /></span>)}</div>)}
      </div>
    </div>
    <div className="section-shell">
      <div className="intro-topline">
        <span className="eyebrow"><span className="section-number">01 /</span> INTRODUCING IK DYNAMIC CONNECT</span>
        <div className="intro-topline-actions"><IntroductionMotionControl /><button className="intro-edit-toggle" onClick={() => setEditing(!editing)} aria-expanded={editing} aria-controls="introduction-editor"><Icon name={editing ? "check" : "spark"} />{editing ? "Finish editing" : "Edit this introduction"}</button></div>
      </div>
      {(saved.content || working) && <p className="local-draft-label">Local draft preview — only visible in this browser. The published website is unchanged.</p>}
      {editing && <div id="introduction-editor" className="intro-editor">
        <div><strong>Your page. Your story.</strong><p>Edit the text and approved images below. Save on this browser, then download your draft for a versioned publication. No changes are sent to GitHub automatically.</p></div>
        <div className="editor-actions">
          <button className="button button-small" onClick={save} disabled={!!busyImage}>Save draft</button>
          <button className="editor-secondary" disabled={!!busyImage} onClick={() => { const value = validatedContent(); if (value) { downloadContent(value); setMessage("Draft download prepared. Keep a copy for publication."); } }}>Download draft</button>
          <button className="editor-secondary" disabled={!!busyImage} onClick={() => importInput.current?.click()}>Import draft</button>
          <button className="editor-secondary" disabled={!!busyImage} onClick={reset}>Reset to published</button>
          <input ref={importInput} className="visually-hidden" type="file" accept=".json,application/json" aria-label="Import homepage draft" onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (file) void importDraft(file); }} />
        </div>
      </div>}
      {(error || saved.error) && <p className="intro-error" role="alert">{error || saved.error}</p>}
      {message && <p className="intro-status" role="status">{message}</p>}

      <div id="approach" className="introduction-story">
        <div className="intro-heading-column">
          {editing ? <label className="intro-field"><span>Introduction heading</span><textarea value={content.introTitle} maxLength={140} rows={3} onChange={(event) => update({ introTitle: event.target.value })} /></label> : <div className="intro-heading-sticky"><span className="intro-chapter-number" aria-hidden="true">01/</span><h2 id="introduction-title">{content.introTitle.split("\n").map((line, index) => <span className="intro-title-line" key={index}>{line}{"\n"}</span>)}</h2><span className="intro-reading-progress" aria-hidden="true" /></div>}
          {editing && <h2 id="introduction-title" className="visually-hidden">Edit the company introduction</h2>}
          {editing && <span className="intro-rule" />}
        </div>
        <div className="intro-narrative">
          {editing ? <label className="intro-field"><span>Company introduction</span><textarea value={content.introBody} maxLength={2500} rows={9} onChange={(event) => update({ introBody: event.target.value })} /></label> : <div className="intro-reading-chapters">{content.introBody.split(/\n\s*\n/).filter((paragraph) => paragraph.trim()).map((paragraph, index) => <div className="intro-reading-chapter" key={index}><span className="intro-paragraph-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><p className="introduction-body">{paragraph}</p></div>)}</div>}
          <div className="intro-sector-links">{sectors.map((sector) => <Link href={`/sectors/${sector.id}`} key={sector.id}><Icon name={sector.id} />{sector.shortName}<Icon name="arrow" /></Link>)}</div>
        </div>
      </div>

      <div className="founder-section">
        <div className="founder-photo">
          {content.founderPhoto ? <Image src={imageUrl(content.founderPhoto)} fill unoptimized sizes="(max-width: 650px) 90vw, 40vw" alt={content.founderName ? `Portrait of ${content.founderName}` : "Founder portrait"} onError={() => setError("The founder photo could not be displayed. Please choose a new approved image.")} /> : <div className="portrait-placeholder"><div className="portrait-outline"><Icon name="consultancy" /></div><span>FOUNDER PORTRAIT</span><p>A space for the person<br />behind the vision.</p></div>}
          {editing && <div className="photo-controls"><label className="photo-upload">{busyImage === "founder" ? "Preparing photo..." : content.founderPhoto ? "Replace founder photo" : "Add founder photo"}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={!!busyImage} onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (file) void upload(file); }} /></label>{content.founderPhoto && <button className="editor-secondary" disabled={!!busyImage} onClick={() => update({ founderPhoto: "" })}>Remove photo</button>}</div>}
        </div>
        <div className="founder-story">
          <span className="eyebrow"><span className="section-number">02 /</span> THE PERSON BEHIND THE PURPOSE</span>
          <h2>Every connection<br />starts with a vision.</h2>
          {editing ? <div className="founder-fields">
            <label className="intro-field"><span>Founder name</span><input value={content.founderName} maxLength={100} placeholder="Add the approved founder name" onChange={(event) => update({ founderName: event.target.value })} /></label>
            <label className="intro-field"><span>Founder role</span><input value={content.founderRole} maxLength={120} placeholder="Add the official title" onChange={(event) => update({ founderRole: event.target.value })} /></label>
            <label className="intro-field"><span>Founder introduction</span><textarea value={content.founderBio} maxLength={2000} rows={6} placeholder="Add the founder's approved story, experience and message." onChange={(event) => update({ founderBio: event.target.value })} /></label>
          </div> : <><p className={`founder-biography ${content.founderBio ? "" : "placeholder-copy"}`}>{content.founderBio || "The founder's official introduction and message will appear here, alongside an approved portrait."}</p><div className="founder-signature"><strong>{content.founderName || "Founder name to be added"}</strong><span>{content.founderRole || "Official title to be added"}</span></div></>}
        </div>
      </div>

      <div className="partners-section">
        <div className="partners-heading"><div><span className="eyebrow"><span className="section-number">03 /</span> PARTNERS & AFFILIATIONS</span><h2>Connected by purpose.</h2></div><p>Space for approved partner identities.<br />No affiliation is claimed until confirmed.</p></div>
        <div className="partner-grid">{content.partners.map((partner, index) => <article className="partner-card" key={partner.id}>
          <div className="partner-logo">{partner.image ? <Image src={imageUrl(partner.image)} width={220} height={100} unoptimized alt={partner.name ? `${partner.name} logo` : "Partner logo draft"} onError={() => setError("A partner logo could not be displayed. Please choose a new approved image.")} /> : <><Icon name="globe" /><span>APPROVED LOGO SPACE</span></>}</div>
          {editing ? <><label className="intro-field"><span>Partner {index + 1} name</span><input value={partner.name} maxLength={100} placeholder="Official partner name" onChange={(event) => updatePartner(partner.id, { name: event.target.value })} /></label><label className="photo-upload">{busyImage === partner.id ? "Preparing logo..." : "Choose partner logo"}<input aria-label={`Partner ${index + 1} logo`} type="file" accept="image/png,image/jpeg,image/webp" disabled={!!busyImage} onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (file) void upload(file, partner.id); }} /></label><div className="partner-edit-actions">{partner.image && <button disabled={!!busyImage} onClick={() => updatePartner(partner.id, { image: "" })}>Remove logo</button>}<button disabled={content.partners.length === 1 || !!busyImage} onClick={() => update({ partners: content.partners.filter((item) => item.id !== partner.id) })}>Remove partner</button></div></> : <h3>{partner.name || "Partner to be announced"}</h3>}
        </article>)}</div>
        {editing && <div className="partner-editor-footer"><button className="editor-secondary" disabled={content.partners.length >= 6 || !!busyImage} onClick={() => update({ partners: [...content.partners, { id: `partner-${crypto.randomUUID()}`, name: "", image: "" }] })}>Add partner slot</button><p>Up to six partners. Upload only images you have permission to publish. Photos and logos stay in your browser draft.</p></div>}
      </div>
      <div className="introduction-close"><p>A new conversation. A new possibility.</p><Link className="button" href="/contact">Let&apos;s make a connection <Icon name="arrow" /></Link></div>
    </div>
  </section>;
}
