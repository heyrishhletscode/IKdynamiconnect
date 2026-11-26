import Link from "next/link";
import { sectors } from "@/lib/sectors";
import { isPublicPreview, siteVersion } from "@/lib/site";
import { Brand } from "./brand";
import { Icon } from "./icon";

export function Footer() {
  return <footer className="footer">
    <div className="footer-top"><div><Brand light /><p>Connecting people, technology<br />and the possibilities ahead.</p></div><div className="footer-links"><span>EXPLORE OUR WORLD</span>{sectors.map((sector) => <Link href={`/sectors/${sector.id}`} key={sector.id}>{sector.name}<Icon name="arrow" /></Link>)}</div><div className="footer-links"><span>MAKE A CONNECTION</span><Link href="/#about">Our story</Link><Link href="/#approach">Our approach</Link><Link href="/contact">Start a conversation</Link><Link href="/privacy">Privacy & enquiries</Link></div></div>
    <div className="footer-bottom"><span>&copy; {new Date().getFullYear()} IK Dynamic Connect.</span><span>{isPublicPreview ? `Public design preview · v${siteVersion}` : "Made for a more connected world."}</span><a href="#top">Back to top <span aria-hidden="true">↑</span></a></div>
  </footer>;
}
