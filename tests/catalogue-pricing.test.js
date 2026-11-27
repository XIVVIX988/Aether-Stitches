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
    { travel: true },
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

test("missing selected-market prices do not fall back to another market", () => {
  const variant = {
    ...testVariant("priced"),
    priceOverrides: { KE: { amount: 2800, approved: true } },
  };
  const product = minimalProduct({ UG: { amount: 78000, approved: true } }, [variant]);
  assert.equal(pricingFor("TZ").priceFor(product, variant), null);
  assert.equal(pricingFor("TZ").hasApprovedMarketPrice(product, "TZ"), false);
});

test("variant and market change handlers rerender detail pricing without clearing the selected variant", () => {
  assert.match(script, /input\.addEventListener\("change", \(\) => \{\s*activeVariantId = input\.value;\s*activeImageIndex = 0;\s*renderProductDetail\(\);/);
  assert.match(script, /select\.addEventListener\("change", \(\) => \{\s*activeVariantId = select\.value;\s*activeImageIndex = 0;\s*renderProductDetail\(\);/);
  assert.match(script, /marketSelect\.addEventListener\("change", \(\) => \{\s*selectedMarket = marketSelect\.value;[\s\S]*?if \(activeProduct && productDialog\.open\) \{[\s\S]*?renderProductDetail\(\);/);
  assert.match(script, /const price = selectedVariant \? priceFor\(product, selectedVariant\) : null;/);
});

// This final fixture still includes a draft-status expectation from before local visibility was enabled.
test("existing parent-priced products retain their effective prices and all catalogue products remain drafts", () => {
  for (const product of catalogue.products) {
    assert.equal(product.publication.status, "draft", product.id);
    assert.equal(product.publication.approved, false, product.id);
    assert.equal(product.publication.copyApproved.en, true, product.id);
    assert.equal(product.publication.copyApproved.sw, true, product.id);
  }

  const nonDuffelProducts = catalogue.products.filter((product) => product.id !== "aether-heritage-travel-duffel-bag");
  for (const product of nonDuffelProducts) {
    for (const market of ["KE", "UG", "TZ"]) {
      const parent = product.marketPrices[market];
      assert.equal(parent.approved, true, `${product.id} ${market} parent price`);
      assert.equal(canPublish(minimalProduct({ [market]: parent }, [testVariant("one")]), market), true);
    }
  }
});
