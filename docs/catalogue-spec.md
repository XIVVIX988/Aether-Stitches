# Æther Stitches — Catalogue Domain and Data Specification

**Status:** Specification reconciled with the implemented static catalogue MVP; future commerce/admin requirements remain proposals
**Prepared:** 20 November 2026
**Scope:** Catalogue domain, static MVP publication/display rules, proposed future data fields, and later commerce/admin roadmap. This document records the implementation; it does not itself change data or functionality.

## 1. Purpose and current state

The catalogue must let shoppers discover real Æther Stitches products, compare verified details and market prices, and understand whether an item can be purchased or needs an enquiry. It must also keep product and inventory data ready for later order, quote, and administration systems.

The current project is a static HTML/CSS/JavaScript catalogue MVP. It reads seven draft product records and supports catalogue browsing, product-detail modals, product and variant images, variant selection when multiple variants exist, selected-market prices, shared per-variant verified stock display, out-of-stock labels, English/Swahili content, and publication gating. The selected market determines the applicable approved price and currency as well as market delivery guidance. All seven records remain drafts and are hidden from public catalogue listings. There is no checkout, payment processing, operational contact/enquiry flow, backend, admin interface, automatic stock reservation or deduction, or transactional inventory guarantee. The future commerce/admin platform has not been selected.

This spec records the current static MVP contract and separates it from future commerce/admin proposals. Proposals remain proposals until approved; confirmed business rules remain distinct from unresolved details.

The current JavaScript publication gate checks published status and approval flags, unique product/variant IDs, bilingual names and descriptions, a supported category, product images with bilingual alt text, variant labels, and an approved effective price for the selected market. It is a display gate, not publication authorization or a substitute for resolving the remaining product-specific decisions in the handover. The code gate does not validate every business requirement, so do not treat a code-gate pass by itself as product readiness.

## 2. Evidence and decision labels

- **Confirmed** — supplied as a business requirement or visible in the current project.
- **Proposed** — a product or technical decision recommended here for owner approval.
- **Assumed for planning** — the simplest useful interpretation where a build sequence needs a working boundary.
- **Unresolved** — requires owner input before affected data or behavior can be finalized.

Seven populated draft records, approved market prices, approved English and Swahili descriptions, 15 unique variants, 42 physically verified units dated 24 November 2026, product/variant image mappings, and bilingual image alt text are recorded in `data/catalogue.json` and `docs/catalogue-handover.md`. Duffel Small/Large prices are approved variant-level overrides. All seven products remain unpublished; blanket approval of existing information is not publication authorization. The unresolved product decisions and any remaining image mapping uncertainty are recorded in the handover.

## 3. Catalogue domain

### 3.1 Concepts and ownership

| Concept | Meaning | Owner / boundary |
| --- | --- | --- |
| Product | A customer-facing bag or accessory model with verified descriptive information. | Catalogue content owner maintains approved facts. |
| Variant | A purchasable or selectable configuration of a product, such as a real size or color choice. | Create only where Æther confirms options and whether they affect SKU, price, or stock. |
| Category | Shopper-facing product grouping. | Use the confirmed categories below; do not silently create new taxonomy. |
| Market price | Explicit price for a product in one supported market/currency, optionally overridden by an explicitly approved variant price. | Product prices are the default; no automatic conversion. |
| Stock quantity | Physically verified count for a product variant. | One shared physical pool across the three markets; owner-maintained in the initial structured data file. |
| Availability | Customer-facing purchase or enquiry state derived from publication, product type, and stock/status. | Catalogue owns display eligibility; order system later revalidates before accepting an order. |
| Custom enquiry | Request for an individually scoped and quoted piece. | Separate from direct product checkout; quote and deposit process is later commerce scope. |
| Collection | A curated set for merchandising (for example, a seasonal edit). | Proposed future capability; no collection names or campaigns are approved. |

### 3.2 Confirmed product categories

Confirmed categories: Backpacks, Travel Duffel Bags, Sling Bags, Tote Bags, Wallets, Caps, Crossbody Bags, Purses, and Handbags.

The following taxonomy decisions are owner-controlled and unresolved; retain the supplied category information and do not merge, remove, or add taxonomy on the owner's behalf:

- Whether **Handbags** and **Purses** remain separate categories or become one browse group.
- Whether **Sling Bags** and **Crossbody Bags** are distinct categories.
- Whether a **Men/Women/Kids** taxonomy should be used.
- Whether **Chest Bags** should be added as a category.

A product's primary category and any secondary collection/tag relationships must follow the owner's approved taxonomy. Secondary grouping should not duplicate a product record.

### 3.3 Materials

Confirmed material vocabulary: PU leather, genuine leather, canvas, and kitenge. Record only materials actually verified for that specific product or variant. Do not imply source, grade, composition, care performance, or durability beyond facts supplied by the owner.

## 4. Product lifecycle and availability rules

Publication status and sellability are separate concerns. **Proposed lifecycle:** `draft` (not public), `published` (eligible for public listing), `coming_soon` (public teaser, no purchase), and `discontinued` (not offered; whether it remains publicly visible is an owner decision). A published product also has a fulfilment mode and variant records.

| Product state / mode | Listing behavior | Customer action |
| --- | --- | --- |
| Draft | Hidden from public catalogue and search. | None. |
| Coming soon | May be shown with a clear “Coming soon” state; omit purchase controls. | No checkout. Enquiry/waitlist is not confirmed. |
| Ready-made, available stock | Show verified current price and details. | Purchase may be offered only when a future checkout can revalidate availability. |
| Ready-made, out of stock | Remain visible with out-of-stock status if published. | Disable purchasing. Do not imply restock timing or allow backorder. |
| Made to order | Show verified information and explain that the customer must enquire. | Accept a custom-order enquiry/quote request only when explicitly enabled; no direct checkout. |
| Discontinued | Proposed default is hidden from active browsing, with any historical order references retained by the future commerce system. | No new order. Confirm whether a public archive is wanted. |

**Confirmed business rules:** “Out of stock” disables ready-made purchasing; “Made to order” accepts a custom order/enquiry; “Coming soon” is displayed without checkout. These states must not be conflated. Zero stock does not enable customization enquiries. By owner decision, all seven initial products are currently offered ready-made and may receive customization requests. Customization remains a separate enquiry and quotation path; it does not change ready-made stock, variants, or displayed ready-made prices.

**Confirmed inventory model:** every product has at least one variant record. A product with one configuration uses one default variant. Stock is recorded per variant only; do not maintain a competing product-level quantity. Stock is shared across Kenya, Uganda, and Tanzania, and market selection does not change stock. The owner manually updates the initial structured data file whenever physical inventory changes, including sales through any channel, restocking, damage, loss, removal from sale, and confirmed resaleable returns. No automatic deduction, reservation, or real-time synchronization is claimed.

**Physical verification and public stock:** physical verification is mandatory before displaying exact quantities. For each record, capture product, variant, physically confirmed quantity, and verification date. Unverified quantities must never be represented as current stock. A verified quantity above zero is available for ready-made sale; verified zero is out of stock. Customers see exact verified quantities, such as “3 available” or “0 available / Out of stock.” Unverified variants are hidden entirely: do not show their names, quantities, or ready-made purchase controls. Once verified, show and handle them according to their verified quantity.

**Future stock adjustment history:** future stock management must support records of product, variant, previous quantity, new quantity, date/time, and reason. This requirement does not authorize an adjustment-log service in the initial static catalogue.

The future commerce system must snapshot the selected product/variant identity, displayed unit price, currency, and descriptive name on order lines so catalogue edits do not rewrite order records. It must revalidate current price and stock at submission. A static catalogue cannot authoritatively reserve stock or guarantee transactional inventory.

## 5. Regional pricing and market display

| Market | Currency label | Delivery context confirmed | Payment state |
| --- | --- | --- | --- |
| Kenya | KSh / KES | Delivery charged separately according to destination and arrangements | No provider/integration selected; full prepayment required for ready-made orders. |
| Uganda | UGX | Delivery charged separately according to destination and arrangements | No provider/integration selected; full prepayment required for ready-made orders. |
| Tanzania | TSh / TZS | Delivery charged separately according to destination and arrangements | No provider/integration selected; full prepayment required for ready-made orders. |

**Confirmed pricing ownership:** product-level market prices are the default. A variant inherits the parent product's explicitly approved price for the selected market unless a deliberate, explicitly approved market-specific variant price override is recorded. A product without an approved parent price may use variant-level prices when every sellable variant has an explicitly approved price for that market. Small and Large Duffel sizes retain their different prices. Do not store duplicate variant prices just because variants have separate stock. Kenya, Uganda, and Tanzania prices are maintained explicitly; never automatically convert currencies. Market selection changes the applicable price and currency, not stock.

**Market visibility:** a product may appear in a selected market when it has an explicitly approved parent price for that market, or when every sellable variant has an explicitly approved price for that market. If neither condition is met, hide the entire product in that market. Do not show another market's price, an estimated or converted price, or an enquiry-for-pricing fallback. An unapproved calculated amount is not an approved price.

**Product-card price:** calculate each variant's effective selected-market price from its explicitly approved override, if present, or otherwise from the approved parent price. When all eligible variants have the same effective price, show the fixed price. When eligible variants have different effective prices, show `From [lowest applicable market price]`. Only physically verified variants with stock above zero are eligible; exclude unverified and verified zero-stock variants. If no variants qualify, do not display a starting price. On the product page, update the displayed price when the selected variant or market changes. Never combine markets, invent prices, estimate, or automatically convert.

**Unresolved:** tax inclusion/display, discount handling, currency formatting/precision rules, and whether market selection represents delivery destination or merely display preference. Delivery is charged separately in all three markets and is not automatically included in product prices.

## 6. Customization and product options

Customization is a capability separate from ready-made stock status and pricing. All seven initial products may receive customization requests, but this does not confirm any specific selectable option, feasibility, added price, or production schedule before discussion and quotation.

**Proposed distinctions:**

- **Fixed variant option:** a predefined choice that Æther actually offers (for example, a confirmed color or size). It can be selected on a product page; if it is stocked or differently priced, it needs its own variant identity and market price/quantity.
- **Custom request:** a freeform or guided brief that needs feasibility review and quotation. Submit it through the custom enquiry path, not as a ready-made cart line.
- **Customization availability:** customization requests are accepted for all seven initial products. This is not a promise that every requested change can be made; feasibility and price require discussion and quotation.

**Unresolved owner input:** available colors, sizes, materials, hardware, linings, dimensions, monograms, or other options; whether embroidery is offered; quantity limits; added costs; lead-time effects; and any limits on reference files. Do not advertise embroidery or any unconfirmed option.

### 6.1 Customization enquiry requirements (future)

Customers may start an enquiry from an individual product page. The product name is included automatically. The form requirements are: requested customization description; multiple reference/design image uploads; preferred contact method; appropriate contact details; preferred contact time; country and town/city; and preferred fulfilment (doorstep delivery or in-person collection). Contact rules: WhatsApp requires a WhatsApp number; email requires an email address; phone discussion requires a phone number and an email address for acknowledgement. Enquiries require discussion and quotation and are never immediate orders; ready-made prices do not determine custom-order prices.

After successful submission, the intended experience shows an on-site confirmation and a unique enquiry reference, then acknowledges via the selected channel (email for phone-call preference). Do not claim reliable submission, persistence, reference generation, or message delivery until suitable service infrastructure or an explicitly defined manual process exists.

The owner-approved customer status lookup uses the unique reference number alone. Its response is limited to the reference number, submission date, current customer-facing status, and brief public-facing progress updates. It must not reveal contact details, reference images, private discussion, internal notes, or other customers' records. Reference-only lookup is security-sensitive: references must be sufficiently unpredictable and future design must consider abuse protection and rate limiting. Preserve the approved lookup method while documenting its privacy/security trade-offs; no lookup is implemented here.

Retain exactly these customer-facing statuses: Enquiry received; Under review; Awaiting customer information; Quotation sent; Awaiting customer decision; Accepted; In production; Ready for collection or dispatch; Completed; Declined or cancelled. Payment milestones are separate records and are not additional statuses.

## 7. Product information contract

Field requirements below apply to a future catalogue record; they do not authorize filling in sample or fictional products.

| Field | Requirement | Notes |
| --- | --- | --- |
| `id` | Required, stable, internal identifier | Never reuse after discontinuation. |
| `slug` | Future enhancement; not used or enforced by the static MVP | The current catalogue opens product details in a modal and has no product-specific URL route. |
| `name` | Required to publish | Proposed/required standard: English and Swahili values before publication; Swahili must be owner-reviewed. Owner must confirm whether English-only listings may temporarily be published. |
| `summary` | Future enhancement; not used or enforced by the static MVP | The current detail modal displays the approved bilingual `description`. |
| `description` | Required by the current publication gate | Both English and Swahili values must be present and copy-approved. |
| `primaryCategoryId` | Required to publish | One of the confirmed categories, subject to the handbag/purse decision. |
| `materials` | Required when known; otherwise block publish pending owner decision | Values must reflect actual product construction. |
| `fulfilmentMode` | Future enhancement; not used or enforced by the static MVP | Current ready-made availability is derived from verified variant stock; custom enquiry capability is a separate boolean. |
| `publicationStatus` | Required | `draft`, `published`, `coming_soon`, or `discontinued` as proposed above. |
| `marketPrices[]` | Required for market visibility unless every sellable variant has an approved price for that market | Product-owned explicit owner-approved amount/currency per market. Variants inherit unless an explicit approved market-specific variant override is recorded. No fabricated or converted prices. |
| `variants[]` | Required; at least one per product | Stable variant ID. A single-configuration product uses one default variant. Variant carries selectable options, stock, associated images, and any explicit price overrides. |
| `stockQuantity` | Required before exact public quantity display | Variant-owned physically verified non-negative integer; record verification date. No duplicate parent quantity. Unverified values are not current public stock. |
| `stockVerifiedAt` | Required before exact public quantity display | Date the physical quantity for this variant was verified; pair with product, variant, and quantity. |
| `customEnquiryAvailable` | Required boolean | True for each of the seven initial products by owner decision; does not imply feasibility of every request or a fixed custom price. |
| `images[]` | Required before a photo-led product can publish | Stable asset path/reference, order, and meaningful English/Swahili alt text. Image-to-variant/size and primary-image mapping remain unresolved where noted in the handover. |
| `dimensions` / `capacity` / `weight` | Conditional, recommended | Include only when measured and approved, with units. |
| `careInstructions` | Conditional | Publish only owner-approved care information. |
| `processingTime` | Owner-confirmed standard durations | Ready-made: 3 working days from full payment confirmation and official processing start. Custom: 7 working days from receipt of the 50% deposit and official production start. These durations exclude transit; communicate delays. |
| `stockAdjustments[]` | Future stock-management capability | Product, variant, previous quantity, new quantity, date/time, and reason. Not part of initial static catalogue implementation. |

**Suggested logical shape (illustrative contract only; no file/data is being created):**

```text
Product
  id, slug, localized name/summary/description
  primaryCategoryId, materials[]
  fulfilmentMode, publicationStatus, customEnquiryAvailable
  marketPrices[] (optional explicit parent prices by market/currency)
  variants[] (at least one; a single configuration uses one default variant)
    id, SKU?, options, stockQuantity, stockVerifiedAt, images[]
    marketPriceOverrides[]? (explicitly approved overrides only)
  images[] (asset reference, sort order, localized alt text)
  verified specifications? (dimensions, capacity, weight, care)
```

This is a conceptual model, not a committed database schema. Shared stock has no market key. A future backend may normalize categories, translations, price records, variants, and inventory into separate tables/collections.

The `slug`, bilingual `summary`, and `fulfilmentMode` fields shown in this illustrative future model are not present in the current JSON records and are not read or required by the static MVP renderer or publication gate. They are future enhancements, not static MVP publication prerequisites. Do not add them to current records without a separately approved data change.

## 8. Catalogue presentation requirements

### 8.1 Category collection

- Show category name, a useful product count only when derived from actual published records, and product cards based on real records.
- Support category browsing and market selection. Filters for material, price, availability, and fulfilment mode are proposed once the catalogue size and data quality justify them.
- Empty categories should have a truthful empty state; do not show invented products, prices, ratings, sales, or stock.
- The category presentation and all customer-visible labels must support English and Swahili.

### 8.2 Product card

Display, when available: real image, name, applicable selected-market price or honest range, and a clear availability label/action. Hide or disable purchase controls for out-of-stock and coming-soon products. Made-to-order cards should lead to the enquiry route. Avoid an unqualified “Add to bag” action for enquiry-only products.

### 8.3 Product detail

Present verified product photos, name, selected-market price, materials, available options, dimensions/specifications where supplied, availability, and appropriate next action. A ready-made order requires full payment (100%) before processing; the 3-working-day period starts after payment confirmation and official processing start. A customization enquiry opens discussion and quotation, not immediate ordering; custom production requires a 50% deposit and takes 7 working days from receipt of the deposit and official production start. The remaining 50% is due before dispatch, delivery, or collection unless an explicitly agreed exception applies. Communicate delays. Delivery is charged separately in Kenya, Uganda, and Tanzania, based on destination and arrangements. Delivery transit has no fixed approved timeline and is communicated individually by destination and courier; never imply processing/production includes transit.

Product detail must distinguish:

- Ready-made item available to order.
- Ready-made item currently out of stock.
- Made-to-order item requiring an enquiry and quote.
- Coming-soon item with no checkout.
- Custom commission, which has its own quote/deposit flow.

## 9. Data management and future-commerce boundaries

### 9.1 Recommendation for the first catalogue implementation

**Proposed interim source:** a separate, schema-checked static JSON catalogue loaded by the current HTML/JS site. Keep product records out of page markup and rendering logic; use stable product/variant IDs and asset references. This fits the existing static architecture and is easy to replace or import when a commerce platform is selected.

This interim method requires manual file editing and does **not** satisfy the confirmed future requirement for no-code admin price and stock updates. It provides no transactional inventory guarantees and no authoritative stock reservation. Catalogue quantities in such a file are display data only; they cannot prevent simultaneous orders or stale quantities from overselling. Do not represent this proposal as an admin or inventory-control solution. If a live catalogue is required before platform selection, decide whether to wait for the commerce platform or explicitly accept this temporary manual workflow.

### 9.2 Future compatibility interface

The customer-facing catalogue should expose a narrow read model to future purchase/enquiry flows:

```text
getProduct(productId, market) -> published product details + applicable price + availability
listProducts(filters, market) -> published product summaries
checkOrderability(productId, variantId, market, quantity) -> eligible / unavailable + reason
```

These are conceptual operations, not implemented endpoints. Later checkout must independently validate current price, market, quantity, and orderability on the trusted commerce side. The catalogue must not own payment credentials, payment authorization, customer accounts, orders, deposits, balances, freight quotes, returns, or notifications. Those belong to later commerce/operations domains and must reference stable product/variant IDs. An order line stores a snapshot so catalogue edits do not alter completed or pending order records.

### 9.3 Enquiry, order and fulfilment service boundary

The static website cannot reliably provide persistent enquiry storage/retrieval, unpredictable durable reference generation, secure reference-only status lookup, staff enquiry/status management, email or WhatsApp acknowledgement delivery, upload storage/management, payment milestone records, order confirmations, production status, or dispatch/collection records. These require suitable backend/service infrastructure or an explicitly defined manual operating process. No provider, backend, or integration is selected or implemented by this specification.

Future custom-order record fields must accommodate quotation total, agreed deposit amount, deposit payment confirmation, production-start eligibility, remaining balance, balance payment confirmation, and any explicitly agreed payment exception. Keep these payment records separate from the ten customer-facing enquiry statuses. No payment provider is implied. Ready-made orders require 100% payment before processing; custom orders require a 50% deposit before production, with remaining 50% before fulfilment unless an explicitly agreed exception applies. Quote and order confirmation must explain applicable costs and milestones.

Both ready-made and customized orders support doorstep delivery and in-person collection. Delivery is charged separately throughout Kenya, Uganda, and Tanzania and is not automatically included in product prices. Communicate/quote the cost separately according to destination and arrangements. No fixed transit timeline is approved; communicate it individually according to destination and courier. Collection arrangements are agreed individually and do not automatically incur delivery charges.

Enquiries may contain contact details, location, customization details, and images. Future implementation must define access restrictions, allowed formats and file-size limits, validation/abuse protection, secure storage/access, retention/deletion, and privacy disclosures. Owner-confirmed retention principle: keep enquiry details and reference images only as long as necessary to handle enquiries, fulfil accepted orders, and maintain legitimate business records. Define the retention/deletion policy before backend implementation; no period is set here.

## 10. Blank product intake template

Complete one record per product and at least one variant record per product. Use one default variant for a single-configuration product. Product records own explicit market prices; variants inherit unless an explicitly approved market-specific override is recorded. Each variant owns its stock and verification date. Do not create competing parent and variant quantities.

| Intake field | Owner-provided value |
| --- | --- |
| Product name (English) |  |
| Product name (Swahili, reviewed) |  |
| Proposed slug |  |
| Product ID / SKU |  |
| Primary category |  |
| Product type: ready-made or made-to-order |  |
| Publication/availability state |  |
| Product summary and factual description (EN/SW) |  |
| Materials actually used |  |
| Options and variant definitions, if any |  |
| Explicit parent price by market/currency (KES / UGX / TZS); optional approved variant overrides |  |
| Per-variant physically verified quantity and verification date; one shared stock pool across markets |  |
| Custom enquiries accepted? For which requests? |  |
| Product images and display order |  |
| Alt text (EN/SW) |  |
| Dimensions/capacity/weight with units, if verified |  |
| Approved care instructions, if any |  |
| Any product-specific processing information |  |
| Fact owner and date verified |  |

## 11. Owner decisions required

Resolve these before the affected behavior or records are built:

1. Supply the real product inventory: names, IDs/SKUs, categories, verified material/specification facts, market prices, stock quantities, statuses, options, and images.
2. Resolve the owner-controlled taxonomy decisions: Handbags versus Purses; Sling Bags versus Crossbody Bags; whether to use Men/Women/Kids; and whether to add Chest Bags.
3. Maintain explicit market prices without automatic conversion. Clarify whether selected market represents delivery destination or display preference; tax display and discount rules also remain open.
4. Apply the approved shared stock pool and per-variant stock ownership. Physical verification is required before public quantities. Do not claim reservation or automatic deduction. Future stock-adjustment history is required for later stock management; waitlist/backorder behavior remains unapproved.
5. Define actual customization options and which products accept custom requests; explicitly confirm whether embroidery is available. Supply any option price and lead-time rules.
6. Apply the approved fixed-price/“From” rule using effective selected-market prices for verified in-stock variants. Hide the entire product in a market if its parent lacks an explicitly approved market price; no enquiry-for-pricing fallback.
7. Confirm whether English-only listings may temporarily be published under the proposed bilingual publication standard. Supply owner-reviewed Swahili product names/descriptions and confirm the translation review owner.
8. Apply the owner-confirmed processing starts: ready-made 3 working days after full payment confirmation and official processing start; custom 7 working days after the 50% deposit is received and production officially begins. Both exclude transit; no fixed transit duration is approved.
9. Confirm whether discontinued products are hidden or retained in a public archive.
10. Confirm which verified specifications (dimensions, capacity, weight, care) are expected for each product.
11. Later platform gate: choose how the no-code admin edits, live stock, checkout validation, payment integrations, and order/quote workflows will be delivered. No platform is selected by this specification.

Related business-policy questions such as taxes, actual delivery costs, return eligibility, and repair shipping remain governed by their own future decisions; this spec does not create new policy. The custom deposit/balance percentages and payment start conditions are owner-confirmed above.

## 12. Sequential implementation roadmap (future work)

Every step below is proposed future work and requires its own authorization. This document is the only artifact in the current Stage 3A scope.

| Stage | Outcome and dependency | Likely files/systems | Acceptance evidence |
| --- | --- | --- | --- |
| 1. Approve catalogue inputs | Owner resolves taxonomy, prices, states, options, translations and supplies genuine product records/photos. | Intake workbook/source materials; no code required. | Every publishable record has required fields and owner verification; unresolved fields stay out of public presentation. |
| 2. Agree interim data contract | Confirm static JSON suitability vs waiting for commerce platform; define schema and validation rules. | Future `data/catalogue.json`, a schema/validation utility, and a short technical decision if needed. | Invalid states, duplicate IDs/slugs, unsupported currencies, missing locale fields, and orderable records missing price/stock are detected. |
| 3. Implement catalogue browsing | **Implemented in static MVP.** Render real eligible cards and category collections; preserve bilingual and market behavior. | `index.html`, `JS/script.js`, CSS, `data/catalogue.json`, supplied assets. | Source and focused tests cover market prices, variants, publication gating and draft visibility; rendered browser checks remain outstanding. |
| 4. Implement product details and option states | **Implemented in static MVP.** Present approved product facts, galleries, variants, prices, and verified availability in a modal. | `index.html`, `JS/script.js`, CSS, data, assets. | Source and focused tests cover price lookup and selection update logic; rendered desktop/mobile and assistive-technology checks remain outstanding. |
| 5. Select commerce/admin platform | Choose platform/integration path that supports no-code price/stock changes, order workflows, market pricing, and the approved regional payment/shipping plan. | Platform decision and migration/integration plan. | Owner verifies operational fit, total cost, integration availability, data export, and admin permissions before commitment. |
| 6. Build trusted checkout and operations | Implement ready-made purchase validation and separate custom quote/deposit flow, then inventory/order/shipping/return admin in approved platform. | Selected platform/backend and integrations; not predetermined here. | Payments are verified by trusted integration; stale stock/price is handled; timelines and freight shown before payment; admin workflows match approved policies. |

**Critical path:** owner-approved product data → agreed source/data contract → catalogue browse/detail → platform decision → checkout/admin integration. Regional payment methods, manual freight operations, and policy gaps can block production commerce even after catalogue pages are complete.

## 13. Acceptance criteria for this specification

This catalogue specification is internally consistent for owner review when:

- Current project state and limitations are accurately recorded.
- Confirmed categories, materials, markets, currencies, and availability rules match the supplied requirements.
- Ready-made availability, made-to-order enquiry, custom commission, and coming-soon behavior are distinct and testable.
- Market prices are explicit and never automatically converted; variants inherit an approved parent price or use explicit approved market overrides. A parent price is not required when every sellable variant has an approved price for the selected market.
- Product-level market prices, explicit-only variant overrides, per-variant stock, and shared stock across markets are unambiguous.
- Shared stock, per-variant quantities, verification dates, exact public quantities, and hidden-unverified-variant behavior follow the approved rules.
- Bilingual publication is identified as the proposed/required standard, with English-only publication awaiting owner approval.
- The product data contract covers bilingual descriptions, verified attributes, price, variants, stock, images, and lifecycle state.
- Later checkout and admin needs have stable catalogue-reference boundaries without implying they exist now.
- Intake is possible without fictional sample products.
- Roadmap steps have prerequisites and observable acceptance evidence.
- Owner decisions, assumptions, and risks are visible before implementation.
- Approved Stage 3G inventory and pricing decisions are represented consistently; implementation remains separately authorized.

## 14. Risks and safeguards

| Risk | Safeguard |
| --- | --- |
| Missing or inconsistent product facts create misleading listings. | Require owner verification and block publication for missing essential information. |
| Currency conversion or stale prices mislead shoppers. | Use explicit owner-approved market prices; do not silently convert; checkout revalidates price. |
| Static stock data becomes stale or oversells. | Treat static inventory as display-only; it has no transactional guarantees or authoritative reservation. Production order acceptance requires trusted server/platform validation. |
| Status terms become confused across ready-made/custom paths. | Use separate fulfilment mode, publication status, stock and enquiry capability; test every state. |
| Custom options imply services the maker does not offer. | Publish only confirmed per-product options; route bespoke requests to a quote. |
| External reference patterns are copied too literally. | Use Aether’s own verified records, copy, brand assets, and taxonomy. |
| Interim JSON is mistaken for the requested no-code admin. | Label it temporary and require a later platform decision for admin-managed prices and stock. |
| Bilingual catalogue is incomplete or inconsistent. | Require reviewed English and Swahili values before bilingual publication. |

## 15. Scope boundary

The static catalogue MVP is implemented, but this specification does not implement checkout, payment processing, operational contact/enquiry, backend, admin dashboard, automatic stock management, transactional inventory, new dependencies, platform migration, or policy terms. Any later commerce/admin implementation requires a separate approved stage.
