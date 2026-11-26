import type { Metadata } from "next";
import Link from "next/link";
import { isPublicPreview } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy & preview enquiries" };

export default function PrivacyPage() {
  const editorPrivacy = <>
    <h2>Company introduction drafts</h2>
    <p>The homepage editor changes only your browser&apos;s preview. Saving a draft stores its text and resized founder/partner images in this browser&apos;s local storage, separately for each public website version. These details are not uploaded or published automatically. Downloaded JSON drafts include the text and images you supplied; keep them private until approved for publication. Use Reset to published to remove the saved browser draft, or clear this site&apos;s browser storage.</p>
  </>;
  if (isPublicPreview) return <main id="main" className="privacy-content">
    <span className="eyebrow">A CLEARER CONNECTION</span>
    <h1>Privacy & preview enquiries</h1>
    <p>This website is a publicly accessible design preview for IK Dynamic Connect, hosted on GitHub Pages. It is not a live financial application or enquiry-delivery service.</p>
    <h2>Your enquiry stays on your device</h2>
    <p>The form prepares a text file in your browser using the details you enter. You choose whether to download it. Enquiry fields are not uploaded to GitHub, stored by this website or emailed to the company. The in-memory enquiry disappears when you leave or reload the page.</p>
    {editorPrivacy}
    <h2>Downloads are your responsibility</h2>
    <p>A downloaded brief may contain the contact details you entered. Keep it private and delete it when no longer needed. Do not include identity documents, banking details, passwords, medical information or other sensitive data.</p>
    <h2>Hosting and third parties</h2>
    <p>This website adds no analytics or advertising cookies. GitHub Pages may process ordinary request information, including IP addresses, to operate its hosting service; see <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noreferrer">GitHub&apos;s privacy statement</a>. Provider names do not imply partnerships, regulatory authorisation or certification.</p>
    <h2>Before live services</h2>
    <p>Approved contact details, provider relationships, commercial terms and a production privacy policy must be supplied before enabling enquiry delivery or applications. No loan, placement or service availability is guaranteed.</p>
    <p><Link href="/contact">Back to the enquiry form</Link> or <Link href="/">explore our connected world</Link>.</p>
  </main>;
  return <main id="main" className="privacy-content">
    <span className="eyebrow">A CLEARER CONNECTION</span>
    <h1>Privacy & preview enquiries</h1>
    <p>This is a local design preview for IK Dynamic Connect, not a publicly launched service. Please use sample details when reviewing the enquiry form.</p>
    <h2>What this preview saves</h2>
    <p>With your explicit consent, the form stores the name, email, optional phone and company, selected sector and service, and message you enter. A random reference and timestamp are added. Records are saved as private local files on the computer running this website, outside its public assets.</p>
    {editorPrivacy}
    <h2>What it does not do</h2>
    <p>The preview does not email enquiries, send them to any provider, open financial applications or process payments. It does not use advertising cookies or analytics. Do not submit identity documents, bank details, passwords, medical information or other sensitive data.</p>
    <h2>Access and deletion</h2>
    <p>The person operating this local preview can access and delete the saved records. Test records should be deleted after review. Browser access to stored enquiry files is not provided. An approved privacy policy, retention schedule, business contact and secure production delivery must be configured before a public launch.</p>
    <h2>Third-party services</h2>
    <p>Provider names are used only to describe the proposed services. Their inclusion does not claim a partnership, regulatory authorisation or certification. Availability and the provider&apos;s terms must be verified before proceeding.</p>
    <h2>Return to the conversation</h2>
    <p><Link href="/contact">Back to the enquiry form</Link> or <Link href="/">explore our connected world</Link>.</p>
  </main>;
}
