import Link from "next/link";
import { HeroExperience, ScrollProgress } from "@/components/experience";
import { Icon } from "@/components/icon";
import { SectorArt } from "@/components/sector-art";
import { TelecomFeature } from "@/components/telecom-feature";
import { sectors } from "@/lib/sectors";

export default function Home() {
  return <main id="main">
    <ScrollProgress />
    <section className="hero section-shell" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <span className="eyebrow"><span className="yellow-dot" />ONE WORLD. LIMITLESS POSSIBILITIES.</span>
        <h1 id="hero-heading">A world of<br />possibilities.<br /><span className="connected-word">Connected.<svg viewBox="0 0 460 20" aria-hidden="true"><path d="M5 13Q180 -3 452 9" /></svg></span></h1>
        <p>Bringing together technology, people and opportunity.<br className="desktop-break" /> Four powerful sectors. One partner for what&apos;s next.</p>
        <div className="hero-actions"><a href="#sectors" className="button">Explore our world <Icon name="arrow" /></a><a href="#about" className="text-link">The Dynamic story <span className="round-arrow"><Icon name="arrow" /></span></a></div>
        <div className="hero-signoff"><span className="mini-orbits"><i /><i /><i /></span><span>Rooted in telecom.<br /><strong>Connected to so much more.</strong></span></div>
      </div>
      <HeroExperience />
      <div className="hero-bottom"><a href="#sectors"><span className="scroll-mouse"><i /></span>SCROLL TO DISCOVER</a><span>TECHNOLOGY. PEOPLE. POSSIBILITY.<i />IK DYNAMIC CONNECT</span></div>
    </section>
    <div className="capability-strip" aria-label="Our capabilities"><span>BUILT AROUND YOUR WORLD</span><div><span>Telecom & connectivity</span><Icon name="spark" /><span>Cloud & collaboration</span><Icon name="spark" /><span>People & opportunity</span><Icon name="spark" /><span>Banking & fintech</span></div></div>

    <section id="sectors" className="sectors-section section-shell" aria-labelledby="sectors-heading">
      <div className="section-heading"><div><span className="eyebrow"><span className="section-number">01 /</span> OUR CONNECTED WORLD</span><h2 id="sectors-heading">Four sectors.<br /><span className="muted-heading">One connected vision.</span></h2></div><p>Different expertise. A shared purpose.<br />Find the right connection for your business,<br className="desktop-break" /> your people and your next chapter.</p></div>
      <div className="sector-grid">{sectors.map((sector) => <Link className={`sector-card theme-${sector.id}`} href={`/sectors/${sector.id}`} key={sector.id}>
        <div className="sector-card-top"><span className="sector-icon"><Icon name={sector.id} /></span><span>SECTOR / {sector.number}</span><span className="card-arrow"><Icon name="arrow" /></span></div>
        <SectorArt sector={sector.id} />
        <div className="sector-card-copy"><h3>{sector.name}</h3><p>{sector.summary}</p><div className="card-tags">{sector.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div>
      </Link>)}</div>
      <div className="sector-footnote"><Icon name="globe" /><p>Not sure where to start? That&apos;s what we&apos;re here for.</p><Link href="/contact">Let&apos;s find your connection <Icon name="arrow" /></Link></div>
    </section>

    <section id="about" className="about-section" aria-labelledby="about-heading">
      <div className="section-shell about-grid">
        <div className="about-sticky"><span className="eyebrow"><span className="section-number">02 /</span> THE DYNAMIC STORY</span><h2 id="about-heading">Connection is<br />just the<br /><em>beginning.</em></h2><p>Our world started with telecom.<br />Our purpose reaches much further.</p><div className="connection-art" aria-hidden="true"><div className="connection-orbit co-one" /><div className="connection-orbit co-two" /><div className="connection-orbit co-three" /><span className="connection-core">ik<span>connect</span></span><i className="connection-node cn-one"><Icon name="telecom" /></i><i className="connection-node cn-two"><Icon name="cloud" /></i><i className="connection-node cn-three"><Icon name="consultancy" /></i><i className="connection-node cn-four"><Icon name="fintech" /></i></div></div>
        <div className="story-stack">
          <article className="story-card story-one"><span>01 — OUR FOUNDATION</span><Icon name="telecom" /><h3>It starts with<br />a connection.</h3><p>A call. A device coming online. A team finding its rhythm. Telecom is our core expertise, connecting the people and systems that keep business moving.</p><Link href="/sectors/telecom">Discover our foundation <Icon name="arrow" /></Link></article>
          <article className="story-card story-two"><span>02 — OUR EVOLUTION</span><Icon name="spark" /><h3>It grows into<br />possibility.</h3><p>Business doesn&apos;t stand still. Neither do we. Cloud services, talent consultancy and financial-service enquiries bring more of your next steps into one connected conversation.</p><Link href="/sectors/cloud">Make room for what&apos;s next <Icon name="arrow" /></Link></article>
          <article className="story-card story-three"><span>03 — OUR PURPOSE</span><Icon name="globe" /><h3>A bigger picture.<br />A personal approach.</h3><p>Behind every requirement is a person with an ambition. We start by understanding yours, then bring the right services into focus. One conversation. A clearer way forward.</p><Link href="/contact">Tell us your ambition <Icon name="arrow" /></Link></article>
        </div>
      </div>
    </section>

    <TelecomFeature />

    <section id="approach" className="approach-section section-shell" aria-labelledby="approach-heading">
      <div className="section-heading"><div><span className="eyebrow"><span className="section-number">03 /</span> THE WAY WE CONNECT</span><h2 id="approach-heading">Big ambition.<br /><span className="muted-heading">Simple next steps.</span></h2></div><p>No maze of services. No one-size-fits-all.<br />Just a conversation that moves you forward.</p></div>
      <div className="steps-grid">{[
        ["01", "We listen.", "Tell us where you are and where you want to go. We start with your needs, not a product list.", "consultancy"],
        ["02", "We connect the dots.", "Together, we identify the right sector, service and scope for your requirements.", "globe"],
        ["03", "You move forward.", "Get a clear next step, with availability, commercial terms and responsibilities discussed upfront.", "arrow"]
      ].map(([number, title, text, icon]) => <article className="step" key={number}><div className="step-top"><span>{number}</span><Icon name={icon as "consultancy" | "globe" | "arrow"} /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>

    <section className="contact-banner section-shell"><div><span className="eyebrow"><span className="yellow-dot" />YOUR NEXT CHAPTER STARTS HERE</span><h2>What&apos;s your next<br /><em>connection?</em></h2><p>A growing team. A connected business. A new possibility.<br />Let&apos;s make the first connection.</p><Link className="button button-yellow" href="/contact">Let&apos;s talk possibilities <Icon name="arrow" /></Link></div><div className="cta-art" aria-hidden="true"><div /><div /><div /><span><Icon name="arrow" /></span></div></section>
  </main>;
}
