import Link from "next/link";
import { Icon } from "@/components/icon";
export default function NotFound() {
  return <main id="main" className="not-found"><span className="eyebrow">404 / A MISSED CONNECTION</span><h1>Let&apos;s reconnect.</h1><p>That page isn&apos;t part of our connected world.</p><Link href="/" className="button">Back to our world <Icon name="arrow" /></Link></main>;
}
