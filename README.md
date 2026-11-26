# IK Dynamic Connect — Scroller edition

An independent website in `dynamic-connect`. The existing cricket academy and other editions are preserved.

## Saved versions

The first design baseline is `v1.0.0`. Version `v1.0.1` records the public GitHub archive setup; the website design is unchanged. Each delivered correction receives its own commit and version tag. See [the version history](CHANGELOG.md), [retrieval and publishing instructions](VERSIONING.md), and the desktop/mobile snapshots in `previews`.

The source and saved versions are available in the public repository [heyrishhletscode/IKdynamiconnect](https://github.com/heyrishhletscode/IKdynamiconnect). GitHub provides a source-code archive, not a running website. The localhost preview below is not a public website link; public website hosting is not configured.

## Preview

From this workspace root, using its existing portable Node and installed dependencies:

```powershell
$env:PATH = "$PWD\.tools\node-v22.23.3-win-x64;$env:PATH"
Set-Location dynamic-connect
npm.cmd run dev
```

Open **http://127.0.0.1:3010**. The server binds only to this computer. `npm.cmd run build` and `npm.cmd start` produce and serve the production build. The isolated app resolves the workspace's existing dependencies; no extra install is required here. On a fresh clone, use Node.js 22 and `npm.cmd ci` to restore the locked dependencies, then `npm.cmd run dev`. Browser checks also require `npx.cmd playwright install chromium`.

## Experience

- Original blue, yellow and warm-white visual direction based on the supplied IK Dynamic Connect logo.
- A real Three.js Earth with geographical land points, Indian network hub, drag rotation, hover/focus sector labels and touch-accessible links. A labelled static globe remains usable if WebGL is unavailable.
- Native scrolling, subtle hero depth, sticky layered story cards, four sector pages, nested service navigation, service detail pages, keyboard-accessible telecom tabs and FAQs.
- Four top-level sectors: **Telecom**, **Cloud Services**, **Consultancy**, and **Banking & Fintech**. Banking and fintech are grouped to preserve the requested four-sector structure. Cloud offerings are also linked from Telecom.
- Mobile layout, reduced-motion handling, a page-motion pause control, skip navigation, local fonts and page-specific metadata.
- Local enquiry persistence with explicit consent, server validation, same-origin enforcement and bounded request bodies. Service selection follows the originating detail page.

## Enquiries and launch boundaries

This is a **local preview**, not a live sales or financial application service. Submitting the form writes one JSON record into `.local-data\enquiries` on the server. Records are not publicly served and nothing is emailed or sent to providers. The form, confirmation and privacy page explain this. Use sample details during review; delete preview records after review.

Before a public launch, supply the approved email, phone and office address; connect secure delivery and production storage; agree retention and privacy requirements; verify financial permissions and provider relationships; add approved tariffs and product terms; and update the preview disclosures and `robots` metadata. Set `SITE_ORIGIN` to the exact public origin for enquiry CSRF checks; the default allows only loopback origins on port 3010 (Next.js normalises loopback URLs internally). The preview intentionally uses `noindex`. No customer counts, operator partnerships, guaranteed outcomes, licensed financial status or live prices have been invented.

## Design research

The following references informed interaction and information architecture, not copied code, artwork or brand claims:

- [Vi Business](https://www.myvi.in/business) and its [service sitemap](https://www.myvi.in/business/sitemap): mobility, connected-device, internet and business-voice grouping.
- [AWS](https://aws.amazon.com/): product discovery organised around requirements and clear next steps.
- [Stripe](https://stripe.com/in): layered technical visuals and distinct product stories.
- [Accenture](https://www.accenture.com/en): editorial scale and people-first consultancy storytelling.

## Asset provenance

- `public\brand-logo.png`: locally cropped/resized from the logo supplied by the client. The source is a photographed sign, not a clean master. Replace with the approved vector logo when available.
- Globe geography: [Natural Earth 1:110m land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson), [public domain](https://www.naturalearthdata.com/about/terms-of-use/). `scripts\prepare-assets.mjs` derives the local land-point asset; it is not a runtime external service.
- Manrope variable font: [Google Fonts](https://github.com/google/fonts/tree/main/ofl/manrope), SIL Open Font License, retained in `public\fonts\OFL.txt`.
- SIM, cloud, people, card and orbital graphics are original CSS/SVG/Three.js compositions. The illustrative card is not a financial product issued by the company.

## Checks

With the preview running:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test:e2e
```

Browser coverage includes the globe and motion controls, all sector/service routes, nested navigation, service-prefilled enquiry, persistent local records, validation failures, retryable server errors, mobile overflow, reduced motion and accessibility. Synthetic saved enquiries are removed by the test that creates them.
