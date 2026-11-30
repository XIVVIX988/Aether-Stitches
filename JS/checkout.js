(() => {
  const itemsContainer = document.querySelector("#checkout-items");
  const emptyState = document.querySelector("#checkout-empty");
  const totalRow = document.querySelector("#checkout-total-row");
  const totalOutput = document.querySelector("#checkout-total");
  const unavailableNote = document.querySelector("#checkout-unavailable");
  const deliveryNote = document.querySelector("#checkout-delivery-note");
  const summaryDelivery = document.querySelector("#checkout-summary-delivery");
  const summaryNote = document.querySelector("#checkout-summary-note");
  const orderForm = document.querySelector("#checkout-form");
  const sendButton = document.querySelector("#checkout-send");
  const marketSelect = document.querySelector("#market-select");
  const accountDialog = document.querySelector("#checkout-account-dialog");
  const removeDialog = document.querySelector("#checkout-remove-dialog");
  const removeDialogCopy = document.querySelector("#checkout-remove-copy");
  const cartBadge = document.querySelector("#header-cart-count");
  const wishlistBadge = document.querySelector("#header-wishlist-count");
  let catalogue = [];
  let loadFailed = false;
  let cartCanSubmit = false;
  let pendingRemoval = null;

  const copy = {
    en: {
      loadFailed: "We couldn't load the catalogue. Please reload this page.",
      unavailable: "Some cart items are no longer available or do not have an approved price in this market. Remove them or change market before sending a request.",
      missing: "This item is not currently listed.",
      out: "Out of stock",
      available: (n) => `${n} available`,
      confirmAvailability: "Availability will be confirmed by our team.",
      quantity: "Quantity",
      minus: "Decrease quantity",
      plus: "Increase quantity",
      removeLabel: (name) => `Remove ${name} from cart`,
      removePrompt: (name, variant) => `Remove ${name} (${variant}) from your cart, or save the product to your wishlist?`,
      marketUnavailable: "Price unavailable in this market",
      empty: "Your cart is empty.",
      count: (n) => `${n} item${n === 1 ? "" : "s"}`,
    },
    sw: {
      loadFailed: "Katalogi haikuweza kupakiwa. Tafadhali pakia ukurasa upya.",
      unavailable: "Baadhi ya bidhaa kwenye kikapu hazipatikani tena au hazina bei iliyoidhinishwa katika soko hili. Ziondoe au badilisha soko kabla ya kutuma ombi.",
      missing: "Bidhaa hii haijaorodheshwa kwa sasa.",
      out: "Imeisha",
      available: (n) => `${n} inapatikana`,
      confirmAvailability: "Timu yetu itathibitisha upatikanaji.",
      quantity: "Idadi",
      minus: "Punguza idadi",
      plus: "Ongeza idadi",
      removeLabel: (name) => `Ondoa ${name} kwenye kikapu`,
      removePrompt: (name, variant) => `Ondoa ${name} (${variant}) kwenye kikapu au hifadhi bidhaa kwenye vipendwa?`,
      marketUnavailable: "Bei haipatikani katika soko hili",
      empty: "Kikapu chako hakina bidhaa.",
      count: (n) => `Bidhaa ${n}`,
    },
  };

  const locale = () => document.documentElement.lang === "sw" ? "sw" : "en";
  const market = () => marketSelect?.value || "KE";
  const currency = { KE: "KSh", UG: "UGX", TZ: "TSh" };
  const complimentaryThresholds = { KE: 15000, UG: 420000, TZ: 330000 };
  const ariaRequestCatalogue = {
    "aria-backpack": {
      productId: "aria-backpack",
      name: { en: "Aria Backpack", sw: "Aria Backpack" },
      price: 28000,
      variants: {
        "olive-brown": { label: "Olive Brown", image: "Assets/Olive Brown Leather Backpack.png", quantity: 5 },
        "tan-brown": { label: "Tan Brown", image: "Assets/Tan Brown Leather Backpack.png", quantity: 5 },
      },
    },
    "aria-laptop-pouch": {
      productId: "aria-laptop-pouch",
      name: { en: "Aria Laptop Pouch", sw: "Aria Laptop Pouch" },
      price: 7000,
      variants: {
        "olive-brown": { label: "Olive Brown", image: "Assets/Olive Brown Leather laptop Sleeve.png", quantity: 5 },
        "tan-brown": { label: "Tan Brown", image: "Assets/Tan Brown Leather Laptop Pouch.png", quantity: 5 },
      },
    },
    "aria-black-november-bundle": {
      productId: "aria-black-november-bundle",
      name: { en: "Aria Backpack + Aria Laptop Pouch Offer", sw: "Aria Backpack + Aria Laptop Pouch Offer" },
      price: 30000,
      priceExpiresAt: Date.parse("2026-12-06T01:39:00+03:00"),
      variants: {
        "olive-brown": { label: "Olive Brown", image: "Assets/Olive Brown backpack x pouch.png", quantity: 5 },
        "tan-brown": { label: "Tan Brown", image: "Assets/Tan Brown backpack x pouch.png", quantity: 5 },
      },
    },
  };

  function getCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem("aether-cart") || "[]");
      return Array.isArray(parsed) ? parsed.filter((entry) => typeof entry?.productId === "string"
        && typeof entry?.variantId === "string" && Number.isInteger(entry?.quantity) && entry.quantity > 0) : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem("aether-cart", JSON.stringify(cart));
      return true;
    } catch {
      showUnavailable(locale() === "en"
        ? "This browser cannot save cart changes. Please enable local storage and reload."
        : "Kivinjari hiki hakiwezi kuhifadhi mabadiliko ya kikapu. Washa hifadhi ya kivinjari kisha pakia upya.");
      return false;
    }
  }

  function getListing(entry) {
    const ariaItem = ariaRequestCatalogue[entry.productId];
    if (ariaItem) {
      const isBundle = entry.productId === "aria-black-november-bundle";
      const colorId = entry.options?.colorId
        || (entry.variantId.endsWith("-tan-brown") ? "tan-brown" : "olive-brown");
      const colorVariant = ariaItem.variants[colorId];
      const expectedVariantId = isBundle ? `${entry.productId}-${colorId}` : `${entry.productId}-${colorId}`;
      const legacyVariantId = isBundle ? entry.productId : `${entry.productId}-single`;
      if (!colorVariant || (entry.variantId !== expectedVariantId && entry.variantId !== legacyVariantId)) return null;
      const imageAlt = isBundle
        ? { en: `${colorVariant.label} Aria Backpack and Laptop Pouch`, sw: `Aria Backpack na Laptop Pouch za ${colorVariant.label}` }
        : { en: `${ariaItem.name.en} — ${colorVariant.label}`, sw: `${ariaItem.name.sw} — ${colorVariant.label}` };
      const image = { src: colorVariant.image, alt: imageAlt };
      return {
        enquiryOnly: true,
        product: {
          id: ariaItem.productId,
          name: ariaItem.name,
          images: [image],
          marketPrices: { KE: { amount: ariaItem.price, approved: true } },
          priceExpiresAt: ariaItem.priceExpiresAt,
        },
        variant: {
          id: entry.variantId,
          label: isBundle
            ? { en: `${colorVariant.label} · Offer bundle`, sw: `${colorVariant.label} · Ofa ya pamoja` }
            : { en: colorVariant.label, sw: colorVariant.label },
          images: [image],
          stock: { quantity: colorVariant.quantity, verifiedAt: null },
        },
      };
    }
    const product = catalogue.find((item) => item.id === entry.productId
      && item.publication?.status === "published" && item.publication?.approved === true);
    const variant = product?.variants?.find((item) => item.id === entry.variantId);
    return product && variant ? { product, variant, enquiryOnly: false } : null;
  }

  function currentPrice(product, variant) {
    if (product.priceExpiresAt && Date.now() >= product.priceExpiresAt) return null;
    const chosenMarket = market();
    const override = variant.priceOverrides?.[chosenMarket];
    if (override?.approved === true && Number.isFinite(override.amount) && override.amount >= 0) return override.amount;
    const parent = product.marketPrices?.[chosenMarket];
    return parent?.approved === true && Number.isFinite(parent.amount) && parent.amount >= 0 ? parent.amount : null;
  }

  function isVerified(variant) {
    const stock = variant?.stock;
    if (!Number.isInteger(stock?.quantity) || stock.quantity < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(stock.verifiedAt || "")) return false;
    const date = new Date(`${stock.verifiedAt}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === stock.verifiedAt;
  }

  function formatPrice(amount) {
    return `${currency[market()] || ""} ${new Intl.NumberFormat(locale() === "sw" ? "sw-KE" : "en-KE", { maximumFractionDigits: 2 }).format(amount)}`;
  }

  function localized(field) {
    return field?.[locale()] || field?.en || "";
  }

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function showUnavailable(message) {
    unavailableNote.textContent = message;
    unavailableNote.hidden = false;
  }

  function updateBadges() {
    if (cartBadge) {
      const count = getCart().reduce((sum, entry) => sum + entry.quantity, 0);
      cartBadge.textContent = count > 99 ? "99+" : String(count);
      cartBadge.hidden = count === 0;
    }
    if (wishlistBadge) {
      let count = 0;
      try {
        const wishlist = JSON.parse(localStorage.getItem("aether-wishlist") || "[]");
        if (Array.isArray(wishlist)) count = wishlist.filter((id) => typeof id === "string").length;
      } catch { /* A blocked wishlist store must not prevent cart removal. */ }
      wishlistBadge.textContent = count > 99 ? "99+" : String(count);
      wishlistBadge.hidden = count === 0;
    }
  }

  function sameEntry(left, right) {
    return left?.productId === right?.productId && left?.variantId === right?.variantId;
  }

  function removeCartEntry(entry) {
    const updated = getCart();
    const index = updated.findIndex((item) => sameEntry(item, entry));
    if (index < 0) return false;
    updated.splice(index, 1);
    return saveCart(updated);
  }

  function setCartQuantity(entry, requestedQuantity) {
    const current = getCart();
    const index = current.findIndex((item) => sameEntry(item, entry));
    if (index < 0) return;
    const record = getListing(current[index]);
    const limit = record?.enquiryOnly && Number.isInteger(record.variant?.stock?.quantity)
      ? Math.max(1, record.variant.stock.quantity)
      : record?.enquiryOnly ? Number.MAX_SAFE_INTEGER
        : record && isVerified(record.variant) ? Math.max(1, record.variant.stock.quantity) : 1;
    current[index].quantity = Math.min(limit, Math.max(1, requestedQuantity));
    if (saveCart(current)) render();
  }

  function requestRemoval(entry, product, variant) {
    pendingRemoval = { productId: entry.productId, variantId: entry.variantId };
    removeDialogCopy.textContent = copy[locale()].removePrompt(localized(product.name), localized(variant.label));
    removeDialog.returnValue = "";
    removeDialog.showModal();
  }

  function makeRemoveButton(entry, product, variant) {
    const button = make("button", "checkout-remove", "×");
    button.type = "button";
    button.title = copy[locale()].removeLabel(localized(product?.name) || copy[locale()].missing);
    button.setAttribute("aria-label", button.title);
    button.addEventListener("click", () => requestRemoval(entry, product || { name: { en: copy[locale()].missing, sw: copy[locale()].missing } }, variant || { label: { en: "", sw: "" } }));
    return button;
  }

  function render() {
    if (!itemsContainer) return;
    itemsContainer.replaceChildren();
    itemsContainer.setAttribute("aria-busy", "false");
    const cart = getCart();
    updateBadges();
    emptyState.hidden = cart.length !== 0;
    summaryDelivery.hidden = cart.length === 0;
    summaryNote.hidden = cart.length === 0;
    if (!cart.length) {
      cartCanSubmit = false;
      totalRow.hidden = true;
      deliveryNote.textContent = "";
      sendButton.disabled = true;
      unavailableNote.hidden = true;
      return;
    }

    let total = 0;
    let invalid = loadFailed;
    const messages = copy[locale()];

    cart.forEach((entry, index) => {
      const record = getListing(entry);
      const row = make("article", "checkout-item");
      row.dataset.cartIndex = String(index);
      if (!record) {
        invalid = true;
        row.append(make("div", "checkout-item-copy", messages.missing));
        row.append(makeRemoveButton(entry));
      } else {
        const { product, variant } = record;
        const hasRequestStock = record.enquiryOnly && Number.isInteger(variant.stock?.quantity);
        const stockOkay = record.enquiryOnly
          ? (!hasRequestStock || (variant.stock.quantity > 0 && entry.quantity <= variant.stock.quantity))
          : (isVerified(variant) && variant.stock.quantity > 0 && entry.quantity <= variant.stock.quantity);
        const quantityLimit = hasRequestStock ? variant.stock.quantity
          : record.enquiryOnly ? null
            : isVerified(variant) ? variant.stock.quantity : 1;
        const price = currentPrice(product, variant);
        if (!stockOkay || price === null) invalid = true;

        const imageRecord = variant.images?.[0] || product.images?.[0];
        if (imageRecord?.src) {
          const image = make("img", "checkout-item-image");
          image.src = imageRecord.src;
          image.alt = localized(imageRecord.alt);
          image.loading = "lazy";
          row.append(image);
        }
        const copyBox = make("div", "checkout-item-copy");
        copyBox.append(make("h3", "", localized(product.name)), make("p", "checkout-item-variant", localized(variant.label)));
        copyBox.append(make("p", "checkout-item-stock", record.enquiryOnly
          ? hasRequestStock ? messages.available(variant.stock.quantity) : messages.confirmAvailability
          : stockOkay ? messages.available(variant.stock.quantity) : messages.out));
        const quantityLabel = make("div", "checkout-quantity-control");
        quantityLabel.setAttribute("role", "group");
        quantityLabel.setAttribute("aria-label", messages.quantity);
        quantityLabel.append(make("span", "checkout-quantity-text", messages.quantity));
        const decrementButton = make("button", "checkout-quantity-step", "−");
        decrementButton.type = "button";
        decrementButton.setAttribute("aria-label", messages.minus);
        decrementButton.disabled = entry.quantity <= 1;
        decrementButton.addEventListener("click", () => setCartQuantity(entry, entry.quantity - 1));
        const quantityInput = make("input", "checkout-quantity");
        quantityInput.type = "number";
        quantityInput.min = "1";
        if (quantityLimit !== null) quantityInput.max = String(Math.max(1, quantityLimit));
        quantityInput.step = "1";
        quantityInput.value = String(entry.quantity);
        quantityInput.setAttribute("aria-label", messages.quantity);
        quantityInput.addEventListener("change", () => {
          const requested = Math.max(1, Number.parseInt(quantityInput.value, 10) || 1);
          const next = quantityInput.max ? Math.min(Number(quantityInput.max), requested) : requested;
          setCartQuantity(entry, next);
        });
        const incrementButton = make("button", "checkout-quantity-step", "+");
        incrementButton.type = "button";
        incrementButton.setAttribute("aria-label", messages.plus);
        incrementButton.disabled = !stockOkay || (quantityLimit !== null && entry.quantity >= quantityLimit);
        incrementButton.addEventListener("click", () => setCartQuantity(entry, entry.quantity + 1));
        quantityLabel.append(decrementButton, quantityInput, incrementButton);
        copyBox.append(quantityLabel);
        const linePrice = make("p", "checkout-item-price", price === null ? messages.marketUnavailable : formatPrice(price * entry.quantity));
        copyBox.append(linePrice);
        row.append(copyBox, makeRemoveButton(entry, product, variant));
        if (stockOkay && price !== null) total += price * entry.quantity;
      }
      itemsContainer.append(row);
    });

    totalOutput.textContent = formatPrice(total);
    totalRow.hidden = false;
    const threshold = complimentaryThresholds[market()];
    if (!invalid && threshold) {
      deliveryNote.textContent = locale() === "en"
        ? (total > threshold
          ? `Item total is above the complimentary-shipping threshold (${formatPrice(threshold)}). Our team will confirm eligibility and delivery details.`
          : `Complimentary shipping applies to orders above ${formatPrice(threshold)}. Our team will confirm delivery details.`)
        : (total > threshold
          ? `Jumla ya bidhaa imezidi kiwango cha usafirishaji wa bure (${formatPrice(threshold)}). Timu yetu itathibitisha ustahiki na maelezo ya usafirishaji.`
          : `Usafirishaji wa bure unatumika kwa oda zinazozidi ${formatPrice(threshold)}. Timu yetu itathibitisha maelezo ya usafirishaji.`);
    } else {
      deliveryNote.textContent = "";
    }
    cartCanSubmit = !invalid && catalogue.length > 0;
    sendButton.disabled = !orderForm.checkValidity() || !cartCanSubmit;
    if (invalid) showUnavailable(loadFailed ? messages.loadFailed : messages.unavailable);
    else unavailableNote.hidden = true;
  }

  orderForm?.addEventListener("input", () => {
    sendButton.disabled = !orderForm.checkValidity() || !cartCanSubmit;
  });
  orderForm?.addEventListener("change", (event) => {
    if (event.target === marketSelect) render();
    sendButton.disabled = !orderForm.checkValidity() || !cartCanSubmit;
  });

  orderForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    render();
    if (!orderForm.reportValidity() || sendButton.disabled) return;
    sendOrderRequest();
  });

  function sendOrderRequest() {
    const cart = getCart();
    const marketName = { KE: "Kenya", UG: "Uganda", TZ: "Tanzania" }[market()];
    const lines = cart.map((entry) => {
      const record = getListing(entry);
      if (!record) return "";
      const price = currentPrice(record.product, record.variant);
      return `- ${localized(record.product.name)} (${localized(record.variant.label)}) × ${entry.quantity}: ${formatPrice(price * entry.quantity)}`;
    }).filter(Boolean);
    const form = new FormData(orderForm);
    const delivery = form.get("fulfilment") === "delivery" ? "Delivery (charge to be confirmed)" : "Collection (arrangements to be confirmed)";
    const message = [
      "Hello Æther Stitches, I would like to request these items:",
      ...lines,
      `Items total: ${formatPrice(cart.reduce((sum, entry) => { const item = getListing(entry); return item ? sum + currentPrice(item.product, item.variant) * entry.quantity : sum; }, 0))}`,
      `Market: ${marketName}`,
      `Name: ${form.get("name")}`,
      `WhatsApp: ${form.get("phone")}`,
      ...(form.get("email") ? [`Email: ${form.get("email")}`] : []),
      `Town/area: ${form.get("town")}`,
      `Fulfilment: ${delivery}`,
      "Please confirm current availability, delivery charges and payment instructions. This message is a request, not a confirmed order. No stock is reserved.",
    ].join("\n");
    const whatsappUrl = `https://wa.me/254792168578?text=${encodeURIComponent(message)}`;
    const whatsappWindow = window.open(whatsappUrl, "_blank");
    if (!whatsappWindow) {
      window.location.assign(whatsappUrl);
      return;
    }
    whatsappWindow.opener = null;
    accountDialog?.showModal();
  }

  document.querySelector("#checkout-confirm-remove")?.addEventListener("click", () => {
    if (!pendingRemoval || !removeCartEntry(pendingRemoval)) return;
    pendingRemoval = null;
    removeDialog.close();
    render();
  });

  document.querySelector("#checkout-save-wishlist")?.addEventListener("click", () => {
    if (!pendingRemoval) return;
    try {
      const stored = JSON.parse(localStorage.getItem("aether-wishlist") || "[]");
      const wishlist = Array.isArray(stored) ? stored.filter((id) => typeof id === "string") : [];
      if (!wishlist.includes(pendingRemoval.productId)) wishlist.push(pendingRemoval.productId);
      localStorage.setItem("aether-wishlist", JSON.stringify(wishlist));
    } catch {
      showUnavailable(locale() === "en"
        ? "Your browser could not save the wishlist item. It is still in your cart."
        : "Kivinjari chako hakikuweza kuhifadhi bidhaa kwenye vipendwa. Bado ipo kwenye kikapu.");
      return;
    }
    if (!removeCartEntry(pendingRemoval)) return;
    pendingRemoval = null;
    removeDialog.close();
    render();
  });

  [accountDialog, removeDialog].forEach((dialog) => dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  }));

  const languageObserver = new MutationObserver(render);
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  marketSelect?.addEventListener("change", render);
  window.addEventListener("storage", (event) => { if (event.key === "aether-cart") render(); });

  fetch("data/catalogue.json", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("Catalogue request failed");
      return response.json();
    })
    .then((data) => {
      if (!Array.isArray(data?.products)) throw new Error("Catalogue data is invalid");
      catalogue = data.products;
      render();
    })
    .catch(() => {
      loadFailed = true;
      render();
    });
})();
