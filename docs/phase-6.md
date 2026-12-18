# Phase 6 · Storefront testing and optimization

The local production build passed TypeScript and nine Playwright tests. It remains a preview with indexing disabled and sample inventory. No deployment or payment processing took place.

## Design and interaction review

Compared the homepage with the Phase 3 desktop and phone layouts and checked the shop and product views against the Phase 1 audit. NAVA retains Persian RTL navigation, Shabnam, ivory and olive surfaces, product type and collection browsing, large photos and a sizing guide. The desktop hero stacks on phones and the four-column catalog becomes two columns. The carousel advances manually so visitors can read each slide at their own pace. The site uses its own sample brand and imagery. Customer registration remains disabled.

- Chromium checked 31 storefront routes at 320, 390, 690, 768, 1000 and 1440 CSS pixels for page content and horizontal overflow, plus a missing URL for HTTP 404.
- Shopping tests covered slide navigation, variant selection, cart persistence, quantity changes, search, price sorting, sizing help, gallery keys, mobile navigation and contact submission. Admin tests covered editing, publishing, private media, logout, order validation, duplicate requests and stock restoration on cancellation.
- Firefox ESR 153 checked nine routes at 390 and 1440 pixels, including cart persistence and gallery opening and dismissal.
- Automated axe scans covered 12 templates at 390 and 1440 pixels. After fixes, zero violations were reported. Added missing main headings, corrected heading order, kept text opaque during scroll effects and checked focus return after Escape. The regression suite also runs axe with reduced motion.

## Initial resource transfer

| View | Before, KiB | After, KiB | Reduction |
| --- | ---: | ---: | ---: |
| Home, 390 px | 539 | 338 | 37% |
| Home, 1440 px | 544 | 485 | 11% |
| Shop, 390 px | 896 | 302 | 66% |
| Shop, 1440 px | 902 | 404 | 55% |

Cold local Chromium contexts at 900 px height, summing Resource Timing transferSize 650 ms after load, excluding the HTML document. These are sample measurements, not field speed scores. Responsive WebP files reduce image bytes. Disabling automatic link prefetching removed 14 mobile and 21 desktop background route requests on the shop. Subsequent navigation now fetches routes on demand. An intermediate desktop homepage loaded 771 KiB. Correcting category image sizing and adding 416 px variants brought it down to 485 KiB.

## Search and security

Verified preview noindex, crawler exclusion and empty sitemap. With indexing enabled on an isolated test database and a test origin, the sitemap listed 29 public pages. Search, cart, admin and API routes were excluded. Verified product canonical and structured offer data. Added restrictions on framing, object embedding, base URLs, form destinations, browser permissions and MIME sniffing. The production dependency audit reported zero known vulnerabilities at test time.

## Before launch

Follow frontend/README.md to configure the public origin, storage, backups and indexing. Confirm sample content, stock, price conversion and privacy terms. Check Safari, physical phones, screen readers and real network performance on the intended host. Automated checks cannot establish full accessibility or security. Orders are unpaid requests with manual follow-up.
