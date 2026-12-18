# Phase 1 · Arka Art website audit

**Design decision.** Build the experience around two ways of choosing jewelry. Visitors who know the item they want can start with rings, pendants or earrings. Visitors who care about a particular style can start with a collection. Both paths should lead to the same product record, price and availability. Keep a separate route for a custom design inquiry.

The reference is a Persian, right-to-left jewelry shop. Its studio story and buying guide support product discovery. This replaces the earlier working assumption of a service portfolio. The new site's proposed commercial scope still requires a business decision.

## 01 · Coverage and page inventory

[Reference homepage](https://arka-art.com/) · [XML index](https://arka-art.com/sitemap.xml) · [Page inventory with titles, prices and HTTP status](phase-1-inventory.csv)

Firecrawl retrieved all six child sitemaps. All **28 unique listed pages** returned HTTP 200. Three additional links brought the inventory to 31 destinations. The empty cart and author archive loaded, while the registration privacy link returned HTTP 404. Sort and search queries are treated as states. XML files, external destinations, fragments and cart action URLs are excluded from the count. Product counts and prices describe the observed catalog.

| Page family | Count in XML | Content and purpose |
| --- | ---: | --- |
| [Home](https://arka-art.com/) | 1 | Three-slide jewelry presentation, product-type heading and three square image cards with separate category buttons |
| [Collections](https://arka-art.com/collections/) | 1 | Three vertically arranged, thin-bordered features. Each has a title, 4∶3 image and link to a collection archive. |
| [Shop](https://arka-art.com/shop/) | 1 | Breadcrumb, title, result count, sorting, nine product cards with linked categories, Persian prices in toman and purchase actions |
| Product archives | 11 | Two parent indexes, three product types and six collections. Each parent currently lists all nine products. |
| Product details | 9 | Gallery, price, quantity, optional variation, category links, information tabs, reviews and related products |
| [Studio](https://arka-art.com/about/) | 1 | Text-led story about engineering, geometry, material and Iranian design |
| [Notes](https://arka-art.com/مجله/), [buying advice](https://arka-art.com/category/راهنمای-خرید/), [ring sizing](https://arka-art.com/ring-size-guide/) | 3 | Journal, category archive and one illustrated article. The article has a contents list, two measurement methods, conversion table, shopping link and comments. |
| [Contact](https://arka-art.com/contact/) | 1 | Studio details, consultation and custom order form with optional image attachment, verification widget and social links |

### How the catalog is organized

| Axis | Labels and product counts | Where visitors find them |
| --- | --- | --- |
| Product type | Pendants and necklaces 6, rings 2, earrings 1 | Home tiles labeled آویز, انگشتر and گوشواره. The first links to گردنبند. |
| Featured collections | Geometry 2, Minimal 4, Fusion 4 | Collections page, in this order |
| Other collections | Special 4, Heritage 1, Patina 1 | Linked category labels on products and cards |

Collections overlap. The Greek men's ring belongs to rings and appears in Geometry, Special and Patina. Summing collection counts would overstate stock. The product price range was 600,000–4,870,000 toman. Eight shop cards offered direct add and one offered option selection.

## 02 · Navigation and journeys

The desktop header reads right to left from the logo through **کالکشن → فروشگاه → درباره استودیو → یادداشت ها → تماس**, followed by account, cart and search controls. The desktop header scrolled out of view. The mobile menu opened a right-side drawer with those same five links. The footer repeats the navigation except Notes and includes a brand mark, an e-trust badge, Instagram, Telegram, mobile number and copyright.

| Visitor goal | Observed path | Design implication |
| --- | --- | --- |
| Choose a ring | [Rings](https://arka-art.com/product-category/نوع-محصول/انگشتر/) → [size guide](https://arka-art.com/ring-size-guide/) → rings | Let the shopper return to the selected item as well as the category. |
| Browse by style | Collections → [Geometry](https://arka-art.com/product-category/کالکشن-ها/geometry/) → [geometric pendant](https://arka-art.com/product/آویز-هندسی/) → material selection | Keep style and item type visible together. |
| Compare prices | Shop → [ascending price](https://arka-art.com/shop/?orderby=price) → product | Preserve the sort order and scroll position on return. |
| Find an item | Desktop search → [results for آویز](https://arka-art.com/?s=آویز) → item | Show price and availability in shopping results. Reference results resembled editorial cards with author and date. |
| Request custom work | Contact → idea or message → optional reference image | Keep this independent of cart and checkout. |
| Recover from an empty cart | [Empty cart](https://arka-art.com/cart/) → Shop | Provide an obvious return path on all screens. |

## 03 · Visual system

Computed browser styles and rendered dimensions provide the measurements below. Use these as reference values when developing an original identity.

| Element | Measured treatment |
| --- | --- |
| Canvas and type | Warm ivory `#F7F4ED`, charcoal `#2E3133`, pale footer `#F2F5F7` |
| Font | Shabnam, sans-serif fallback. Shop body 16 px, weight 400, line height 26.4 px. Navigation 17 px, weight 700. |
| Hierarchy | Home category heading 40 px, collection headings 35 px, shop and product titles 30 px, home tile titles 20 px, listing titles 17 px at weight 600 |
| Prices and actions | Listing price 15 px at weight 600, product price 20 px. Button text 15 px at weight 500. |
| Buttons | Olive `#6A7457`, white lettering, 10 px home button radius. Home category button measured 135 × 49 px. Hover and active navigation use teal `#3C9FA3`. |
| Images and spacing | 16∶9 hero, square home tiles, 4∶3 collection images, 3∶4 product frames. Home column gap 24 px, shop grid gap 30 px, desktop product column gap 40 px. |

The most recognizable pattern is the change in image proportions between browsing modes. Keep wide compositions for storytelling and a consistent portrait crop for comparison. Prepare separate focal points so a pendant chain or ring edge is never lost. Use original photography, copy, logo and applicable trust credentials.

## 04 · Interaction evidence

**Tested in the browser**

- Hero autoplay cycled through three slides at about three seconds per slide. Next advanced the slide and the track reported a 0.6-second transition. Numbered controls and arrows are present. Category button hover changed olive to teal in 0.12 seconds.
- Mobile menu opened. Desktop search focused its input. Submitting آویز returned relevant results. The live suggestion area showed no results in the sampled wait, so instant suggestions remain unconfirmed.
- Login opened a dialog with registration and password recovery options. No credentials were used.
- Price ascending sorted all nine amounts correctly. Other available choices were default, popularity, rating, newest and price descending.
- On the geometric pendant, choosing استیل (steel) enabled Add to cart. Clearing it disabled the action again. The Additional information tab changed the visible panel. On the [three-image pendant](https://arka-art.com/product/آویز-ترکیبی/), selecting the third thumbnail changed the active image at 390 px.

**Observed controls only.** Cookie acceptance and refusal, account recovery, product reviews, comments, file upload and purchase actions were inspected without submitting anything. No item was added, account created, message sent or payment attempted. Populated cart, checkout, shipping, payment, signed-in pages and post-order states are outside the verified evidence.

## 05 · Responsive measurements

CSS pixels, rounded. Measurements are from browser viewports, not physical devices. Home, Shop and product details were checked at all three widths and around layout changes. The other main templates were sampled at 1440 and 390 px.

| Element | 1440 px | 768 px | 390 px |
| --- | --- | --- | --- |
| Header | 120 high, inline menu | 70 high, drawer | 70 high, drawer |
| Content width | 1290 | 691 | 343 |
| Hero | 1290 × 726, captions | 691 × 389, captions | 343 × 193, captions hidden |
| Home categories | 3 × 414 wide | 1 × 691 wide | 1 × 343 wide |
| Shop grid | 4 × 300 wide | 3 × 210 wide | 1 × 343 wide |
| Sort control | 218 wide | 218 wide | 34 wide |
| Product detail | Gallery right and summary left, 625 each | Gallery above summary | Gallery above summary, stacked tab labels |

- **1000 → 999 px.** The header collapses, the shop moves from four columns to three, and product details stack.
- **782 → 781 px.** Home categories change from three columns to one. The shop still uses three.
- **690 → 689 px.** The shop jumps from three columns to one and sorting becomes compact.
- The collection images scale from 1024 × 768 to 341 × 256. The contact form shrinks from 1048 to 343 px. The journal card switches from a 20 px title to 18 px. The guide's table measured 303 px wide on phone.
- A 320 px spot check showed no document-level horizontal overflow on the home, shop or sampled product page. Physical touch gestures and browser compatibility still need testing on the new implementation.

## 06 · Proposed sitemap and feature specification

The paths below are proposed for the new store. They separate jewelry types from collections and avoid duplicating a product page when it appears in multiple lists.

~~~text
/                              Home
├── /collections/              Curated collections
│   └── /collections/{style}/  Filtered catalog
├── /shop/                     All products
│   └── /shop/{type}/          Filtered catalog
├── /product/{slug}/           Simple or configurable product
├── /about/                    Studio
├── /journal/                  Notes and topic lists
│   └── /journal/{slug}/       Article or size guide
├── /contact/                  Custom work and consultation
├── /search/                   Results and no results
├── /cart/                     Empty and populated states
└── /privacy/                  Data use and file retention
~~~

If online sales are confirmed, add checkout, order confirmation and payment failure recovery. Define payment provider, currency conversion, shipping zones, return policy and whether accounts are optional before estimating implementation. A custom administration panel, a separate portfolio and service pages have no established requirement from this review.

### Requirements for the next design phase

| Priority | Feature | Acceptance criteria |
| --- | --- | --- |
| First | RTL header and drawer | All five destinations, search and cart are reachable on mobile. Show item count. Escape closes overlays and returns focus. Keep phone and email values readable in mixed-direction text. |
| First | Home and collections | Each image and label opens the intended archive. Provide original imagery, alternative text and a pause control. Respect reduced motion. Essential content survives hidden captions. |
| First | Catalog and search | Share one listing template. Preserve sorting in the URL. Display prices consistently in toman, handle zero results, and send configurable items to option selection. |
| First | Product | Support one or many images, keyboard and touch navigation, material or size choices, lead time, dimensions and related products. Prevent incomplete selections. Put the sizing guide next to ring sizing. |
| First | Custom inquiries | Offer name, mobile, email, subject, message and optional image. State file rules and retention before upload. Validate on the server, preserve text after failure, and show confirmation only on success. |
| First | Studio and journal | Provide readable Persian text, article navigation, responsive sizing tables and a return path to appropriate jewelry. |
| Sales-dependent | Cart and checkout | Show line options, quantity, removal, totals and empty state. Recheck stock and amounts server-side. Handle failed or repeated payment callbacks without duplicate orders. |
| Later | Accounts, reviews and comments | Add recovery, moderation and consent controls only when these functions are in scope. |

**Content model.** One product owns its title, slug, media, description, dimensions, preparation time, type and collection memberships. A purchasable variant owns its material or size, SKU, price, stock and optional image. Collections own their cover and display order. Articles link directly to categories or products. Store the currency unit explicitly and convert only at a documented payment boundary.

### Issues to address before copying the interaction patterns

1. **Mobile access.** At 390 px the header account, cart and search controls had zero width. The open drawer exposed only five navigation links. Make the cart persistently reachable and include search in the drawer.
2. **Trust and contact.** The registration [privacy link](https://arka-art.com/?page_id=3) returned 404. The main contact phone link targeted a different number from its displayed text. The WhatsApp link targeted a local fragment. Use a single verified source for contact details and test every outbound action before launch.
3. **Contrast.** Calculated white-on-olive contrast is 4.94∶1. The hover teal drops to 3.14∶1 against white and 2.86∶1 against ivory. A darker teal such as `#236E71` achieves 5.93∶1 and 5.40∶1 respectively. Pair active color with a visible indicator.
4. **Phone browsing.** At 390 px the nine-item shop grid was about 5922 px tall and the geometric pendant's purchase button began around 1097 px from the page top. Compare the reference layout with a two-column phone grid and a more compact product gallery using real Persian titles before choosing.
5. **Headings and images.** The home hero is wrapped in an H1 and a second H1 introduces the categories. Some category images have empty alternative text. Use a single descriptive page title and meaningful labels for linked images.

**Recommended first prototype.** Connect Home → Rings → Sizing guide → Product → Cart and Collections → Geometry → Product → Material selection. Include a separate Contact path for custom work. Test these at 390 and 1440 px before expanding to all templates.
