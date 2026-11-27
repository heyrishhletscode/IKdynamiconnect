"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { sectors } from "@/lib/sectors";
import { Brand } from "./brand";
import { Icon } from "./icon";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const container = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) {
        setOpen(false);
        setMobile(false);
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && (open || mobile)) {
        setOpen(false);
        setMobile(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open, mobile]);

  const closeMenus = () => { setOpen(false); setMobile(false); };
  return <header className="site-header" ref={container} onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) closeMenus();
  }}>
    <div className="header-inner">
      <Brand />
      <button className="mobile-toggle icon-button" aria-expanded={mobile} aria-controls="main-navigation" aria-label={mobile ? "Close navigation" : "Open navigation"} onClick={() => setMobile(!mobile)}><Icon name={mobile ? "close" : "menu"} /></button>
      <nav id="main-navigation" className={`navigation ${mobile ? "is-open" : ""}`} aria-label="Main navigation">
        <Link className={pathname === "/" ? "active" : ""} href="/" onClick={closeMenus}>Home</Link>
        <button ref={trigger} className={`nav-sector ${open ? "active" : ""}`} aria-expanded={open} aria-controls="sector-menu" onClick={() => setOpen(!open)}>Our sectors <Icon name="chevron" /></button>
        <Link href="/#about" onClick={closeMenus}>About us</Link>
        <Link href="/#approach" onClick={closeMenus}>Our approach</Link>
        <Link href="/contact" className="button button-small header-cta" onClick={closeMenus}>Let&apos;s connect <Icon name="arrow" /></Link>
      </nav>
    </div>
    {open && <div id="sector-menu" className="mega-menu">
      <div className="mega-intro"><span className="eyebrow">ONE CONNECTED WORLD</span><h2>Find your next<br />possibility.</h2><Link href="/#sectors" onClick={closeMenus}>Explore all sectors <Icon name="arrow" /></Link></div>
      {sectors.map((sector) => <div className={`mega-sector theme-${sector.id}`} key={sector.id}>
        <Link className="mega-title" href={`/sectors/${sector.id}`} onClick={closeMenus}><Icon name={sector.id} />{sector.name}<Icon name="arrow" /></Link>
        {Array.from(new Set(sector.services.map((service) => service.group))).map((group) => <details key={group}>
          <summary>{group}<Icon name="chevron" /></summary>
          {sector.services.filter((service) => service.group === group).map((service) => <Link key={service.slug} href={`/sectors/${sector.id}/${service.slug}`} onClick={closeMenus}>{service.title}</Link>)}
        </details>)}
        {sector.id === "telecom" && <Link className="cross-link" href="/sectors/cloud" onClick={closeMenus}>AWS / Google Workspace <Icon name="arrow" /></Link>}
      </div>)}
    </div>}
  </header>;
}
