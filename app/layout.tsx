import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { assetUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "IK Dynamic Connect | A world of possibilities. Connected.", template: "%s | IK Dynamic Connect" },
  description: "Explore a connected world of telecom, cloud services, consultancy, banking and fintech with IK Dynamic Connect.",
  robots: { index: false, follow: false },
  icons: { icon: assetUrl("/brand-logo.png") }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body id="top"><a className="skip-link" href="#main">Skip to content</a><Header />{children}<Footer /></body></html>;
}
