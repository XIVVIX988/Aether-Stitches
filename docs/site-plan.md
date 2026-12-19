# Æther Stitches Website — Discovery Brief

**Status:** Draft for review  
**Prepared:** 17 November 2026  
**Brand:** Æther Stitches — “You dream it, we stitch it!”

**Primary audience:** Everyday consumers buying for personal use.  
**Prototype stack:** Static HTML/CSS/JS, code-first.  
**Visual choice:** Familiar storefront/category standard, judged against the craft of the three supplied references.

## 1. Project goal

Create a bilingual online storefront and custom-order channel for Æther Stitches, a bag brand serving Kenya, Uganda, and Tanzania. The website should let customers buy ready-made bags, understand customization possibilities, submit a custom brief, request a quote, and continue the conversation on WhatsApp. It should communicate thoughtful craftsmanship, honest product representation, dependable service, repair support, and opportunities to collaborate with like-minded creators and brands.

## 2. Confirmed requirements

| Area | Confirmed direction |
| --- | --- |
| Sales model | All seven initial products are available ready-made and may receive customization requests; custom requests require discussion and quotation and are separate from ready-made sales. |
| Markets | Kenya, Uganda, Tanzania |
| Languages | English and Swahili |
| Display currencies | KSh as primary; UGX and TSh also available |
| Delivery | Charged separately in Kenya, Uganda and Tanzania according to destination and arrangements. Doorstep delivery and in-person collection are available; collection does not automatically incur delivery charges. |
| Payments | No provider or integration is selected. Ready-made requires 100% before processing; custom requires 50% before production and the remaining 50% before fulfilment unless explicitly agreed otherwise. |
| Product families | Backpacks, travel duffels, sling bags, tote bags, wallets, caps, crossbody bags, purses, handbags |
| Materials | PU leather, genuine leather, canvas, kitenge |
| Product pricing | Show product price ranges and customization options |
| Custom sales channels | Product-page enquiry, quotation, and customer-selected follow-up by WhatsApp, phone, or email |
| Ready-made timing | 3 working days from full payment confirmation and official processing start; excludes transit |
| Custom timing | 7 working days from receipt of the 50% deposit and official production start; remaining 50% due before fulfilment unless explicitly agreed otherwise; excludes transit |
| Returns | Request period: 7 calendar days |
| Repairs | Lifetime repair promise, excluding intentionally inflicted damage |
| Admin operations | Admin can edit product prices and stock quantities without code; live stock management |
| Order operations | Separate ready-made/custom flows; separate payment milestone records; separately quoted delivery in all markets; returns submission/management; limited customer status lookup; staff enquiry/order status management and notifications (all future service/manual operations) |
| Brand palette | Gold from the logo, off-white, black |
| Brand assets | Logo and product photos for the seven initial product groups are present in `Assets/` and mapped in the catalogue handover; workshop photos remain to be supplied |
| Collaboration | Dedicated collaboration page for like-minded creators and brands |

## 3. Brand and messaging direction

Use the supplied “Why Choose Æther Stitches?” copy as the source of truth for the brand story. Core themes:

- More than a purchase: lasting value and a dependable promise.
- Thoughtful craftsmanship and functional, distinctive design.
- Honest product descriptions and transparent prices.
- Customer-centred communication and a straightforward buying experience.
- Personal expression through customization.
- Trust earned through fulfilled promises and customer service.

The site should retain the tagline **“ÆTHER STITCHES — YOU DREAM IT, WE STITCH IT!”** A concise homepage version can lead with the custom-made proposition, with the full commitment statement on the About page.

## 4. Reference-site recon

This is a clean-room pattern audit for Aether’s own site. It records public information architecture and commerce patterns, not copy or assets to reproduce. Notes below are based on accessible page text/navigation; exact visual styling has not been verified from screenshots.

| Reference | Observed structure and useful patterns | Aether application |
| --- | --- | --- |
| [Urban Ranch Kenya](https://urbanranchkenya.com/) | Homepage foregrounds Kenyan handmade production, featured/new products, customer reviews, collections, global delivery, pickup, gift cards, and a maker story. A separate shipping page explains processing/dispatch timing, delivery, pickup, and returns. | Use a clear craft-and-value story, an editorial featured-products area, real customer proof when available, and plainly written delivery/repair/returns information. Keep Aether’s actual 3-day and 7-day timelines distinct. |
| [Home 254](https://homeapparel254.com/) | Large category navigation, country/currency selector, customer-care links, FAQ, shipping/returns policy, and a dedicated “Wanna Collab?” page. The collaboration page invites a clear submission path. | Use a simple bag-first category menu, market/currency selector, visible support links, and a collaboration intake form. Do not copy its apparel taxonomy or wording. |
| [Denri](https://denriafricastores.com/) | Bag categories grouped by use, direct product add-to-cart and variant discovery, plus custom bags, corporate gifts, FAQ, tracking, and store information. Its custom-order page lays out a journey from enquiry/consultation and quote through approval, making, and delivery. | Organize Aether products by bag type and use; make product/material/variant details easy to scan; show a separate custom-order process with clear steps and a guided brief. Include tracking only if the fulfillment setup supports it. |

### Reference sources checked

- Urban Ranch homepage and [shipping policy](https://urbanranchkenya.com/policies/shipping-policy)
- Home 254 homepage, [collaboration page](https://homeapparel254.com/pages/collab), [shipping policy](https://homeapparel254.com/pages/shipping-policy), and [returns policy](https://homeapparel254.com/pages/return-policy)
- Denri homepage, [customization page](https://denriafricastores.com/pages/bag-customization), and [FAQ](https://denriafricastores.com/pages/pushdaddy-faq-1)

## 5. Proposed sitemap

### Primary navigation

1. **Home** — brand promise, ready-made and custom entry points, featured categories/products, material/craft story, trust signals, collaboration teaser.
2. **Shop** — all products with filters for category, material, price, availability, and ready-made/customizable status.
   - Backpacks
   - Travel Duffels
   - Sling Bags
   - Tote Bags
   - Crossbody Bags
   - Handbags & Purses
   - Wallets
   - Caps
3. **Custom Made** — explain that product customization requests require discussion and quotation; collect a request from the relevant product page and support the approved contact choices.
4. **Our Story** — Aether’s story, the full “Why Choose Æther Stitches?” commitment, workshop/maker photos when available.
5. **Collaborate** — creator/brand collaboration introduction and enquiry form.

### Supporting pages and utilities

- Product detail pages: photos, current price/range, variant, material, dimensions/capacity, availability, customization enquiry, processing/production timing, separate delivery charge, collection option and transit communication. Ready-made checkout is future work.
- Ready-made checkout (future): destination, delivery or collection, separately stated delivery charges, full payment before processing, order confirmation and processing updates. No provider is selected.
- Product customization enquiry (future): product name prefilled; requested customization; multiple reference/design image uploads; preferred channel and suitable contact details; contact time; country; town/city; doorstep delivery or in-person collection choice. WhatsApp requires a number; email requires an address; phone requires a number and email for acknowledgement.
- **Materials & Care** — explain PU leather, genuine leather, canvas, and kitenge; care guidance and repair request path.
- **Repairs** — lifetime repair promise, coverage boundary, assessment and shipping process.
- **Delivery, Returns & Exchanges** — country-specific delivery terms, time estimates, charges, eligibility, and how to get help.
- **FAQ** — ordering, custom quotes, materials, currency, separately charged delivery, returns, repairs, and collaborations; do not imply a payment provider is connected.
- **Contact / WhatsApp** — direct customer support.
- Privacy policy and terms.
- Optional later: journal/updates, customer gallery, gift cards, order tracking, wholesale/corporate orders.

## 6. Main customer journeys

### Ready-made order (future)

Home/category → product detail → select available variant → choose doorstep delivery or collection → delivery charge communicated separately → 100% payment → processing after payment confirmation and official start → standard 3 working days → dispatch/collection after processing and fulfilment arrangements are confirmed. Processing excludes transit; no fixed transit time is promised. Out-of-stock items cannot be purchased; the current seven are ready-made and may also receive separate customization enquiries.

### Customization enquiry and order (future)

Individual product page → submit customization request and references → review and discussion → quotation with delivery cost separate → customer accepts/declines → order/payment arrangement confirmed → 50% deposit received and production officially starts → standard 7 working days → remaining 50% before dispatch/delivery/collection unless explicitly agreed otherwise → individualized transit communication. Enquiry is not an immediate order and ready-made prices do not set custom prices. Communicate delays.

After successful submission the future service displays an on-site confirmation and unique reference and acknowledges via the preferred contact channel (email acknowledgement for phone preference). The customer may use the reference alone to check status; show only reference, submission date, current public status and brief progress updates. Never expose contact details, images, private discussion, staff notes or another customer's enquiry. Use the exact ten statuses in the catalogue specification. Reference-only lookup requires sufficiently unpredictable references and future abuse protections/rate limiting. Payment records remain separate from enquiry status. These functions are not present in the static site.

### Collaboration

Collaboration page → see the kinds of partnership welcomed → submit creator/brand details, idea, audience/links, and timing → Aether follows up by email or WhatsApp.

### Repair request

Repair page/FAQ → submit order/contact details and issue photos → Aether assesses whether it falls within the lifetime repair promise → confirm repair plan and any delivery costs → status update.

## 7. Content and design direction

- Use the existing gold logo with off-white and black as the base palette. The logo is visually detailed, so surrounding typography and layouts should stay clean and give it room.
- Build a mobile-first storefront with clear category browsing, product photography, visible prices, and strong WhatsApp access.
- Use product and workshop photography when supplied; until then, keep image slots replaceable and do not invent product photos or reviews.
- Give custom work its own visual pathway, separate from standard checkout, so customers understand that quotes and schedules are confirmed by the team.
- English is the initial content source; provide a complete Swahili version of all navigation, product, checkout, policy, and form text before launch.
- Preserve the brand’s honest, dependable tone. Avoid unsupported claims about leather origin, sustainability, durability testing, artisan employment, or production capacity.

## 8. Remaining decisions before production checkout

1. **Catalogue publication:** the seven products, market prices, bilingual descriptions, image mappings, and verified stock are recorded in the draft catalogue. Stage 3O confirmed PU leather for all Tote designs and selected `Æther Heritage Leather Sling Bag` as the English and Swahili name. Stage 3P-1 confirms that the Voyager Swahili description omits bag dimensions and Gray/Black is the Gravel's only configuration currently available. Publication is not authorized; explicit product-by-product authorization is still required.
2. **Payments:** select payment provider(s) and operational integration for the supported markets. No provider is selected or connected; do not imply M-Pesa or another method is available.
3. **Delivery detail:** define operational handling for separately charged delivery in all three markets. No fixed transit times are approved; communicate individually by destination and courier. Collection arrangements are agreed individually.
4. **Returns:** the request window is 7 calendar days; confirm condition requirements, exclusions, remedies, and return-shipping responsibility.
5. **Lifetime repairs:** assessment turnaround (up to 5 working days after receipt) and shipping (Kenya: Æther pays the return leg; Uganda/Tanzania: customer pays both ways) were confirmed on 17 December 2026 and are shown on the Delivery & Care page. Still clarify whether labor is covered and which parts/materials are excluded. Keep the intentional-damage exclusion explicit.
6. **Custom terms:** 50% deposit and remaining 50% balance milestones, with the seven-working-day start condition, are confirmed. Quote validity, revisions and cancellation rules remain unresolved.
7. **Enquiry operations and privacy:** define the manual/service process, access controls, upload validation/limits, privacy notice, and retention/deletion policy before implementing persistent enquiries or uploads. The confirmed retention principle is only as long as needed for enquiry handling, accepted orders and legitimate business records; no period is set.
8. **Contact details:** WhatsApp number, email, social accounts, collection arrangements, and support hours.
9. **Collaboration intake:** the Collaborate page now names the two confirmed partners (Ngima, Dera na Vitenge) and offers two WhatsApp routes: team/company bags and co-designed bags. Still decide whether to add creator features, wholesale or other partnership types.
10. **Production platform:** select an ecommerce platform or custom stack later for live checkout, payment integrations, enquiry handling, and no-code admin.

## 9. Historical refined build prompt

The following prompt records the earlier project brief. Statements that product/workshop photos and catalogue data will be provided later are superseded by the current product assets and populated draft records. Use the current MVP state and handover above as the source of truth for implementation status.

> Build a mobile-first, bilingual (English and Swahili) storefront for Æther Stitches, a bag brand serving Kenya, Uganda, and Tanzania. The site must support both ready-made bag sales and custom-order enquiries. Use the supplied logo and a gold, off-white, and black palette. Organize products into backpacks, travel duffels, sling bags, tote bags, wallets, caps, crossbody bags, purses, and handbags. Product pages should show clear prices or price ranges, materials (PU leather, genuine leather, canvas, kitenge), available options, lead time, and a purchase or enquiry action.
>
> Provide separate ready-made and customization enquiry journeys for the seven confirmed products. Ready-made requires 100% payment before processing; 3-working-day processing begins after payment confirmation and official processing start. A custom request requires discussion and quotation, then 50% deposit before production; the 7-working-day period starts after deposit receipt and official production start. The remaining 50% is due before dispatch, delivery, or collection unless explicitly agreed otherwise. Both durations exclude transit. Delivery is charged separately in Kenya, Uganda, and Tanzania; communicate charges according to destination and arrangements. Doorstep delivery and in-person collection are available; collection does not automatically incur delivery charges. No fixed transit times or payment providers are approved. Future acknowledgement, unique enquiry reference, reference-only limited status lookup, secure uploads, payment/order records, and staff workflows require appropriate service infrastructure or a defined manual process; they are not current site functionality.
>
> Include Home, Shop/category pages, product details, Custom Made, Our Story, Collaborate, Materials & Care, Repairs, Delivery/Returns, FAQ, Contact/WhatsApp, Privacy, and Terms. Explain the lifetime repair promise with the exclusion for intentionally inflicted damage, using final policy details supplied by Aether. Use the provided “Why Choose Æther Stitches?” message and tagline “You dream it, we stitch it!” Preserve its themes of thoughtful craftsmanship, honest representation, customer-centred service, dependability, and personal expression. Product and workshop photography will be provided later; use replaceable image placeholders and do not fabricate products, testimonials, or claims. Reference Urban Ranch for maker-story and trust presentation, Home 254 for currency and collaboration patterns, and Denri for bag taxonomy and a clear customization path. Do not copy their text, identity, images, or exact layouts.
>
> Before production checkout, resolve the remaining decisions in section 8 and define observable behavior for checkout, quote approval, regional delivery, repairs, and returns. The approved first stage is a static homepage and catalog prototype; checkout and admin systems follow.

## 9a. Site essentials added (18 December 2026)

- New pages: `404.html` (served by GitHub Pages for missing addresses; sets its own base path so links work from any depth), `thank-you.html` (shown after the checkout or custom-request WhatsApp message opens; `?request=order|custom` picks the next steps), and `privacy.html` (describes current data handling; review before adding analytics, accounts or payments).
- FAQ (10 questions, confirmed facts only) at `delivery-care.html#faq`, with FAQPage structured data.
- Every page: share image and Open Graph/Twitter tags, favicon and app icons (`Assets/icons/`), `site.webmanifest`, canonical address, footer links to FAQ and Privacy. Inner pages have breadcrumbs with BreadcrumbList data. Checkout, thank-you and 404 are `noindex`.
- Homepage carries Store structured data (Siaya, KE; phones; social profiles). Add streetAddress, geo and openingHours once the address is confirmed, and add a map and directions to Contact at the same time.
- `robots.txt` and `sitemap.xml` are in the project root. robots.txt only takes effect at a domain root, so it starts working with a custom domain.
- Copy follows plain-language rules: sentence-case headings, no all-caps labels, one name per action ("Request a custom bag").

## 10. Current next step

The homepage and static catalogue browsing MVP are built. Resolve the remaining product-specific decisions and obtain explicit publication authorization before any product status changes. Rendered desktop/mobile, keyboard, screen-reader, and contrast verification remains outstanding. Before operational commerce, select payment handling and the eventual platform; define separately charged delivery, custom quotation exceptions, enquiry data retention, and precise repair/returns terms. Checkout, payment processing, operational contact/enquiry, backend, admin, and automatic inventory controls are not implemented. Transit remains destination/courier-specific without a fixed public promise.
