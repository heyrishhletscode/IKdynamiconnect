# IK Dynamic Connect — Scroller edition

An independent website in `dynamic-connect`. The existing cricket academy and other editions are preserved.

## Saved versions

The first design baseline is `v1.0.0`. The latest edition, `v1.0.8`, lightens the office, replaces the wireframe figure with a textured human character and adds a soft-orange introduction background. Each delivered correction receives its own commit and version tag. See [the version history](CHANGELOG.md), [retrieval and publishing instructions](VERSIONING.md), and the screenshots in `previews`.

The source and saved versions are available in the public repository [heyrishhletscode/IKdynamiconnect](https://github.com/heyrishhletscode/IKdynamiconnect).

## Public website - GitHub Pages only

- Latest website: https://heyrishhletscode.github.io/IKdynamiconnect/
- Preserved v1.0.2 website: https://heyrishhletscode.github.io/IKdynamiconnect/versions/v1.0.2/
- Globe introduction edition: https://heyrishhletscode.github.io/IKdynamiconnect/versions/v1.0.3/
- Branded motion edition: https://heyrishhletscode.github.io/IKdynamiconnect/versions/v1.0.4/
- Engraved India journey: https://heyrishhletscode.github.io/IKdynamiconnect/versions/v1.0.5/
- Telecom-office entrance: https://heyrishhletscode.github.io/IKdynamiconnect/versions/v1.0.6/
- Low-angle sector-ring edition: https://heyrishhletscode.github.io/IKdynamiconnect/versions/v1.0.7/
- Light office and human-character edition: https://heyrishhletscode.github.io/IKdynamiconnect/versions/v1.0.8/
- Published website versions: https://heyrishhletscode.github.io/IKdynamiconnect/versions/

GitHub Pages serves the `gh-pages` branch. The root redirects to the latest published version; version folders are never overwritten. Earlier v1.0.0/v1.0.1 snapshots remain available as source releases rather than hosted sites. No third-party hosting account is used.

This is a public **design-review preview**, not a live sales/application service. The public form creates a downloadable text brief in the visitor's browser. It does not upload contact information, email the company or send anything to providers. The original local Node edition still supports local-only enquiry storage.

### The office and globe journey

The entrance is an original light-blue and ivory telecom office, not a replica of Razorpay's scene. Low rear-angle tracking crops a textured, rigged human figure at the frame edge instead of showing a complete character. Four in-scene displays introduce Telecom, Cloud Services, Consultancy and Banking & Fintech; hover highlights their physical frames and clicking opens the corresponding sector. A central **IK World** globe portal replaces a conventional screen.

Hover or tap the globe, or focus it with the keyboard, to reveal four curved sector quarters. Each quarter lifts and grows independently on hover or keyboard focus. These replace the previous floating rectangular cards. The ring follows the globe's screen position, remains accessible on touch devices and disappears during portal travel. Escape closes it.

The camera travels through the office, the office fades away, and the globe takes over the frame before the particle reveal. A scroll cue also provides a direct link to the homepage introduction. The former capsule-and-wireframe character is removed. Its replacement uses the CC0 "Brisk walk - Sam" model from Innerscene, with authored skeletal animation scrubbed by scroll distance. It is a synthetic human illustration, not real footage, an employee, a founder or Razorpay's character. Model-loading failures show the existing labelled static fallback; the old cartoon is not substituted.

The globe combines royal-blue oceans, filled light-blue continents and a pale grid inspired by the supplied logo, not a flat seal pasted over the planet. `brand-engraving.png` extracts the original IK monogram for the surface's color/relief maps, with bold gold **IK DYNAMIC CONNECT** lettering. The geographical atlas is Natural Earth data, not an exact reconstruction of the photographed logo's map. The globe turns to the India hub at 22 N / 78 E, the camera moves closer, and a GPU particle wave expands outward from that hub as the introduction appears. Native scroll position controls the sequence in both directions.

The existing faint seal watermark remains behind the soft-orange reading background. Reduced-motion preferences and unavailable WebGL bypass the long animated entrance. Motion controls remain available, and all introductions/photos/partners are editable as browser-local drafts.

### Edit the company introduction

Scroll below the globe and choose **Edit this introduction**. Change the company text, founder name/title/message, founder portrait and up to six partner names/logos. Only use approved content and images you have permission to publish.

**Save draft** stores a version-specific draft in that browser's local storage. Other visitors and the published version do not change. The page explicitly labels local drafts. **Download draft** exports `homepage-content.json` (including locally resized images); **Import draft** restores a validated file. **Reset to published** asks before discarding the browser draft. Storage and file errors are shown rather than silently losing edits.

To publish an approved draft, replace `public\homepage-content.json` with the approved export, validate/build it and release a new version following `VERSIONING.md`. There are no GitHub credentials or live publishing controls in the public editor. Founder and partner fields start empty, with clearly labelled slots, rather than fabricated identities or affiliations.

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
- A real Three.js Earth with filled geography, Indian network hub, drag rotation, four-quarter sector navigation and touch-accessible links. A labelled static globe remains usable if WebGL is unavailable.
- An original telecom-office entrance with native scrolling into the editable introduction, founder and partner areas, four sector pages, nested service navigation, service detail pages and FAQs.
- Four top-level sectors: **Telecom**, **Cloud Services**, **Consultancy**, and **Banking & Fintech**. Banking and fintech are grouped to preserve the requested four-sector structure. Cloud offerings are also linked from Telecom.
- Mobile layout, reduced-motion handling, a page-motion pause control, skip navigation, local fonts and page-specific metadata.
- Local enquiry persistence with explicit consent, server validation, same-origin enforcement and bounded request bodies. Service selection follows the originating detail page.

## Enquiries and launch boundaries

In the **local Node edition**, submitting the form writes one JSON record into `.local-data\enquiries` on the local server. In the **public GitHub Pages edition**, the API is omitted and the form prepares a downloadable brief entirely on the visitor's device. Neither edition emails enquiries or sends them to providers. Each edition's form, confirmation and privacy page explain its behavior.

Before a commercial launch, supply the approved email, phone and office address; connect secure delivery and production storage; agree retention and privacy requirements; verify financial permissions and provider relationships; add approved tariffs and product terms; and update the preview disclosures and `robots` metadata. If deploying the Node API, set `SITE_ORIGIN` to the exact allowed origin; the default allows only loopback origins on port 3010. The public design preview intentionally uses `noindex`. No customer counts, operator partnerships, guaranteed outcomes, licensed financial status or live prices have been invented.

## Build the GitHub Pages edition

```powershell
npm.cmd run build:pages
```

This creates an isolated `.pages-build` with only application/configuration/public assets, explicitly omitting the local API and all private/runtime data. It builds the current package version at `/IKdynamiconnect/versions/vVERSION/`, uses unoptimized local images, prefixes static assets and normalizes the Windows segment-prefetch filenames emitted by this Next.js version. Output is in `.pages-build\out`, with a ready-to-serve copy under `.pages-preview`.

For a local static check, run `python -m http.server 3011 --bind 127.0.0.1 --directory .pages-preview` in one terminal. In another:

```powershell
$env:PUBLIC_TEST_URL = 'http://127.0.0.1:3011/IKdynamiconnect/versions/v1.0.8'
npx.cmd playwright test pages.spec.ts
```

See `VERSIONING.md` for publishing the verified output while preserving previous versions.

## Design research

The following references informed interaction and information architecture, not copied code, artwork or brand claims:

- [Vi Business](https://www.myvi.in/business) and its [service sitemap](https://www.myvi.in/business/sitemap): mobility, connected-device, internet and business-voice grouping.
- [AWS](https://aws.amazon.com/): product discovery organised around requirements and clear next steps.
- [Stripe](https://stripe.com/in): layered technical visuals and distinct product stories.
- [Accenture](https://www.accenture.com/en): editorial scale and people-first consultancy storytelling.
- [Razorpay Sprint 2026](https://razorpay.com/sprint/26): chapter-based discovery and distinct product groupings.
- [Mercury Command](https://mercury.com/command): focused entry, staged interaction and clear control over actions.
- [Lando Norris](https://landonorris.com/): an immersive object-led entrance and a separate personal-story section.
- [Shopify Spring 2026](https://www.shopify.com/editions/spring2026): paced scrolling and navigable topic chapters.

The new homepage uses only these presentation patterns; IK Dynamic Connect remains focused on Telecom, Cloud, Consultancy and Banking & Fintech. No reference-site imagery, signatures, financial products or AI capabilities are presented as the company's own.

## Asset provenance

- `public\brand-logo.png`: locally cropped/resized from the logo supplied by the client. The source is a photographed sign, not a clean master. Replace with the approved vector logo when available.
- `public\brand-seal.png`: a higher-resolution derivative of that same supplied sign photo for the faint reading watermark. The header logo is unchanged.
- `public\brand-engraving.png`: the central gold IK monogram extracted from that seal, without its circular badge/background. It is used as a stencil for the globe's material and dot pattern, not as a separate decal. `scripts\prepare-assets.mjs` reproduces these assets.
- Globe geography: [Natural Earth 1:110m land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson), [public domain](https://www.naturalearthdata.com/about/terms-of-use/). `scripts\prepare-assets.mjs` derives `globe-surface.png` and the local land-point asset; neither uses a runtime external service.
- Manrope variable font: [Google Fonts](https://github.com/google/fonts/tree/main/ofl/manrope), SIL Open Font License, retained in `public\fonts\OFL.txt`.
- SIM, cloud, people, card and orbital graphics are original CSS/SVG/Three.js compositions. The illustrative card is not a financial product issued by the company.
- `lib\telecom-office.ts` creates the room, service-display textures and portal furniture procedurally. It uses no reference-site artwork.
- `public\people\office-walker.glb`: [Brisk walk - Sam, Innerscene](https://www.innerscene.com/tools/library/3d-parts/brisk-walk-sam-3d-person-animated-bed03fa4), dedicated to [CC0](https://creativecommons.org/publicdomain/zero/1.0/), based on MakeHuman/MPFB CC0 assets. `public\people\NOTICE.txt` records the source and changes. `scripts\prepare-person.mjs <downloaded-source.glb>` reduces embedded texture payloads; the original geometry, skin and authored walk are preserved. `lib\walking-person.ts` applies the navy top, framing and scroll-synchronized playback. The model and textures are served locally with the website, with no external runtime asset requests.

The local edition's CSP allows `blob:` connections for GLTFLoader's embedded-image decoding. No external asset hosts are added.

## Checks

With the preview running:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test:e2e
```

Browser coverage includes the globe and motion controls, all sector/service routes, nested navigation, service-prefilled enquiry, persistent local records, validation failures, retryable server errors, mobile overflow, reduced motion and accessibility. Synthetic saved enquiries are removed by the test that creates them.

`tests\pages.spec.ts` additionally checks version-prefixed assets and deep links, reloads, mobile layout and downloaded enquiry content without a POST request. Set `PUBLIC_TEST_URL` to run it against either a local static server or the real GitHub Pages version URL.
