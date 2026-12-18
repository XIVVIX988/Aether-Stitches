const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

// The browser script is a single IIFE, so tests extract pure pricing/publication helpers directly.
const root = path.resolve(__dirname, "..");
const script = fs.readFileSync(path.join(root, "JS/script.js"), "utf8");
const catalogue = JSON.parse(fs.readFileSync(path.join(root, "data/catalogue.json"), "utf8"));

function declaration(name) {
  // Isolate one named function without evaluating the browser-only module wrapper.
  const start = script.indexOf(`  function ${name}(`);
  assert.notEqual(start, -1, `Expected ${name} in JS/script.js`);
  const end = script.indexOf("\n  }", start);
  assert.notEqual(end, -1, `Expected end of ${name} in JS/script.js`);
  return script.slice(start, end + 4);
}

function pricingFor(market) {
  // Supply only the selected market to the extracted price helpers.
  const source = [
    declaration("hasApprovedPrice"),
    declaration("isVerifiedStock"),
    declaration("hasApprovedMarketPrice"),
    declaration("priceFor"),
    "return { hasApprovedMarketPrice, priceFor };",
  ].join("\n");
  return new Function("selectedMarket", source)(market);
}

function stockLabelFor(variant, language) {
  const source = [declaration("isVerifiedStock"), declaration("stockLabel"), "return stockLabel(variant);"].join("\n");
  return new Function("variant", "language", source)(variant, language);
}
function canPublish(product, market) {
  const source = [
    declaration("isPublishable"),
    "return isPublishable(product);",
  ].join("\n");
  return new Function(
    "product", "selectedMarket", "categoryLabels", "hasUniqueProductId", "isText",
    "hasUniqueVariantIds", "hasApprovedMarketPrice",
    source,
  )(
    product,
    market,
    { travel: true, backpacks: true, crossbody: true, totes: true, wallets: true, sling: true, handbags: true, caps: true },
    () => true,
    (value) => typeof value === "string" && value.trim().length > 0,
    () => true,
    pricingFor(market).hasApprovedMarketPrice,
  );
}

// Minimal records keep each pricing test focused on the rule being exercised.
function minimalProduct(marketPrices, variants) {
  return {
    id: "test-product",
    publication: { status: "published", approved: true, copyApproved: { en: true, sw: true } },
    name: { en: "Test", sw: "Test" },
    description: { en: "Test", sw: "Test" },
    category: "travel",
    images: [{ src: "image.jpg", alt: { en: "Test", sw: "Test" } }],
    variants,
    marketPrices,
  };
}

function testVariant(id, amount) {
  return {
    id,
    label: { en: id, sw: id },
    stock: { quantity: 1, verifiedAt: "2026-11-24" },
    priceOverrides: amount === undefined ? {} : { KE: { amount, approved: true } },
  };
}

test("parent-priced products keep passing and require the selected market price", () => {
  const variant = testVariant("one");
  assert.equal(canPublish(minimalProduct({ KE: { amount: 1500, approved: true } }, [variant]), "KE"), true);
  assert.equal(canPublish(minimalProduct({ UG: { amount: 39000, approved: true } }, [variant]), "KE"), false);
});

// Variant overrides are checked per market; the Duffel is the real size-priced catalogue record.
test("variant-priced products pass only when every sellable variant has the selected-market price", () => {
  const complete = minimalProduct({}, [testVariant("small", 2800), testVariant("large", 3500)]);
  assert.equal(canPublish(complete, "KE"), true);
  assert.equal(canPublish(minimalProduct({}, [testVariant("small", 2800), testVariant("large")]), "KE"), false);
  assert.equal(canPublish(minimalProduct({}, [testVariant("small", 2800), testVariant("large", 3500)]), "UG"), false);
});

test("Duffel size prices resolve correctly in all three markets and follow size and market selection", () => {
  const duffel = catalogue.products.find((product) => product.id === "aether-heritage-travel-duffel-bag");
  assert.ok(duffel);
  assert.deepEqual(duffel.marketPrices, {
    KE: { amount: null, approved: false },
    UG: { amount: null, approved: false },
    TZ: { amount: null, approved: false },
  });

  const expected = {
    KE: [2800, 3500],
    UG: [78400, 98000],
    TZ: [61600, 77000],
  };
  for (const [market, prices] of Object.entries(expected)) {
    const { hasApprovedMarketPrice, priceFor } = pricingFor(market);
    assert.equal(hasApprovedMarketPrice(duffel, market), true, `${market} publication price check`);
    assert.deepEqual(duffel.variants.map((variant) => priceFor(duffel, variant)), prices, market);
  }

  const small = duffel.variants[0];
  assert.equal(pricingFor("KE").priceFor(duffel, small), 2800);
  assert.equal(pricingFor("TZ").priceFor(duffel, small), 61600);
});

test("unverified quantities stay hidden until physical stock is confirmed", () => {
  const unverified = { quantity: 5, verifiedAt: null };
  assert.equal(stockLabelFor({ stock: unverified }, "en"), "Availability being verified");
  assert.equal(stockLabelFor({ stock: { quantity: 5, verifiedAt: "2026-12-01" } }, "en"), "5 available");
});
test("missing selected-market prices do not fall back to another market", () => {
  const variant = {
    ...testVariant("priced"),
    priceOverrides: { KE: { amount: 2800, approved: true } },
  };
  const product = minimalProduct({ UG: { amount: 78000, approved: true } }, [variant]);
  assert.equal(pricingFor("TZ").priceFor(product, variant), null);
  assert.equal(pricingFor("TZ").hasApprovedMarketPrice(product, "TZ"), false);
});

test("variant, market, and product-page selections rerender the matching detail surface", () => {
  assert.match(script, /input\.addEventListener\("change", \(\) => \{\s*if \(standalone\) pageVariantId = input\.value;\s*else activeVariantId = input\.value;[\s\S]*?renderProductDetail\(standalone\);[\s\S]*?root\.querySelector/);
  assert.match(script, /select\.addEventListener\("change", \(\) => \{\s*if \(standalone\) pageVariantId = select\.value;\s*else activeVariantId = select\.value;[\s\S]*?renderProductDetail\(standalone\);/);
  assert.match(script, /marketSelect\.addEventListener\("change", \(\) => \{[\s\S]*?selectedMarket = marketSelect\.value;[\s\S]*?if \(activeProduct && productDialog\.open\) \{[\s\S]*?renderProductDetail\(\);/);
  assert.match(script, /if \(pageProduct\) renderProductPage\(\);/);
  assert.match(script, /const price = selectedVariant \? priceFor\(product, selectedVariant\) : null;/);
});

test("catalogue records pass the intended local visibility rules in every market", () => {
  assert.equal(catalogue.products.length, 13);
  for (const product of catalogue.products) {
    assert.equal(product.publication.status, "published", product.id);
    assert.equal(product.publication.approved, true, product.id);
    assert.equal(product.publication.copyApproved.en, true, product.id + " English copy");
    assert.equal(product.publication.copyApproved.sw, true, product.id + " Swahili copy");
    for (const market of ["KE", "UG", "TZ"]) {
      assert.equal(canPublish(product, market), true, product.id + " visible in " + market);
    }
  }
});

test("Aria products use the shared catalogue and the expired offer is not purchasable", () => {
  const backpack = catalogue.products.find((product) => product.id === "aria-backpack");
  const pouch = catalogue.products.find((product) => product.id === "aria-laptop-pouch");
  assert.ok(backpack);
  assert.ok(pouch);
  assert.equal(backpack.category, "backpacks");
  assert.equal(pouch.category, "wallets");
  assert.deepEqual(backpack.marketPrices, { KE: { amount: 28000, approved: true }, UG: { amount: 784000, approved: true }, TZ: { amount: 616000, approved: true } });
  assert.deepEqual(pouch.marketPrices, { KE: { amount: 7000, approved: true }, UG: { amount: 196000, approved: true }, TZ: { amount: 154000, approved: true } });
  assert.equal(backpack.variants.length, 2);
  assert.equal(pouch.variants.length, 2);
  assert.ok([...backpack.variants, ...pouch.variants].every((variant) => variant.stock.quantity === 5 && variant.stock.verifiedAt === "2026-12-15"));
  assert.ok([...backpack.variants, ...pouch.variants].every((variant) => stockLabelFor(variant, "en") === "5 available"));
  assert.equal(catalogue.products.some((product) => product.id === "aria-black-november-bundle"), false);
  assert.doesNotMatch(fs.readFileSync(path.join(root, "JS/aria-offer.js"), "utf8"), /Black November|aether:open-aria-offer/);
  assert.match(fs.readFileSync(path.join(root, "JS/checkout.js"), "utf8"), /expiredOffer/);
});
