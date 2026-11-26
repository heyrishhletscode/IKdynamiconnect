"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "./icon";
import { SectorArt } from "./sector-art";

const tabs = [
  { label: "IoT & M2M", title: "Small SIM.\nEndless possibilities.", description: "From a single device to a connected fleet. Give your machines a voice with IoT and M2M connectivity designed around your world.", href: "/sectors/telecom/iot-m2m", tags: ["Connected devices", "Fleet & telemetry", "Scalable deployments"] },
  { label: "Business mobility", title: "Your team.\nAlways in the loop.", description: "Connect your people wherever work takes them. Explore enterprise postpaid mobility, business billing and a simpler path to onboarding.", href: "/sectors/telecom/enterprise-mobility", tags: ["Postpaid connections", "Team onboarding", "Business billing"] },
  { label: "Cloud telephony", title: "Every call.\nA better connection.", description: "Turn a ringing phone into a better customer experience with cloud telephony, IVR and call routing built around your team.", href: "/sectors/telecom/cloud-telephony", tags: ["IVR & routing", "Toll-free numbers", "SIP & PRI"] }
];

export function TelecomFeature() {
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = tabs[active];
  return <section className="telecom-feature section-shell" aria-labelledby="telecom-heading">
    <div className="feature-topline"><span className="eyebrow"><span className="yellow-dot" />OUR CORE. YOUR ADVANTAGE.</span><Link href="/sectors/telecom">Discover telecom <Icon name="arrow" /></Link></div>
    <div className="feature-tabs" role="tablist" aria-label="Featured telecom solutions">{tabs.map((item, index) => <button key={item.label} ref={(element) => { buttons.current[index] = element; }} id={`feature-tab-${index}`} role="tab" aria-selected={active === index} aria-controls="feature-panel" tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={(event) => {
      let next = active;
      if (event.key === "ArrowRight") next = (active + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (active + tabs.length - 1) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      setActive(next);
      buttons.current[next]?.focus();
    }}>{item.label}</button>)}</div>
    <div className="feature-content" id="feature-panel" role="tabpanel" aria-labelledby={`feature-tab-${active}`}>
      <div><h2 id="telecom-heading">{tab.title}</h2><p>{tab.description}</p><div className="feature-tags">{tab.tags.map((tag) => <span key={tag}><Icon name="check" />{tag}</span>)}</div><Link className="button button-yellow" href={tab.href}>Explore the possibilities <Icon name="arrow" /></Link></div>
      <SectorArt sector="telecom" large />
    </div>
  </section>;
}
