import Image from "next/image";
import Link from "next/link";
import { assetUrl } from "@/lib/site";

export function Brand({ light = false }: { light?: boolean }) {
  return <Link href="/" className={`brand ${light ? "brand-light" : ""}`} aria-label="IK Dynamic Connect home">
    <Image src={assetUrl("/brand-logo.png")} width={46} height={46} alt="" priority />
    <span><strong>IK DYNAMIC <span>CONNECT</span></strong><small>THE WORLD OF NEXT GEN SOLUTIONS</small></span>
  </Link>;
}
