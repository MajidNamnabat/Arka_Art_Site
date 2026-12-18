# NAVA · Phase 2 design handoff

Open index.html with the adjacent files intact. No build or external services are needed. The footer control نمای وایرفریم switches between design and wireframe modes across the prototype. The two boards show desktop and phone crops in pairs, with Home and Shop above Product and Cart.

## Review paths

- Home → انگشتر → sizing guide → choose a size → add → change quantity → review → remove. The inline sizing dialog preserves the product context.
- کالکشن‌ها → هندسی → شمسه → select a material. The add button requires an option. گوشواره supports a second image and direct addition.
- Search for انگشتر or try a nonsense query and retry. Compare price orders and switch categories. Use the mobile menu to reach تماس and try the form with fictitious details.
- Visit the studio, journal, sizing article, privacy notice and an unknown hash for the error view. Account is an informational placeholder.

## Visual system and components

Shabnam regular and bold, distributed under the included license. NAVA is a temporary wordmark. Persian titles scale from 28 to 42 px, hero titles from 34 to 64 px. Body text is 16 px. Use ivory #FAF7EF, ink #282D23, olive #505B3E and dark teal #236E71 for hover and focus. Section gaps are 32–56 px, card gutters 14–26 px. Primary buttons have 6 px corners and at least 48 px height. Chips show active filters and product options. Reuse the same image card, header, dialog, catalog, product and article components across routes.

## Comparison with Phase 1

Retain the Persian navigation order, warm palette, typeface, image-led discovery, toman amounts and right-side product media. The split hero keeps text outside imagery and relies on manual movement. Search and cart remain visible at every width. Below 1000 px the navigation collapses. Below 690 px the hero and product stack, while the catalog uses two columns. Three sample products fill a three-column desktop grid. Test four columns with a larger catalog before committing. The reference uses four on desktop and one on phones. Square crops allow the entire ring to remain visible. Original generated images and example copy replace reference assets.

## Verification and limits

Screen checks in Chromium at 320, 390, 690, 768, 1000 and 1440 px covered 15 route states. Interaction checks at 390 and 1440 covered carousel navigation, options, shopping bag, search, guide dialog, mock inquiry and wireframe switching. This is a structural comparison against the measured Phase 1 audit. Physical device testing, user research and production accessibility review remain open.

Brand, images, inventory, material options, ring sizes and prices are illustrative. Cart state resets on reload. No submissions, persistent accounts, payment or uploads. Define shipping, returns, final pricing and payment policy before checkout implementation.
