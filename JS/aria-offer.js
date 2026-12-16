(() => {
  const whatsappContact = document.createElement("a");
  whatsappContact.className = "floating-whatsapp-contact";
  whatsappContact.href = "https://wa.me/254792168578";
  whatsappContact.target = "_blank";
  whatsappContact.rel = "noopener noreferrer";
  whatsappContact.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.3-4.7A8.5 8.5 0 1 1 20.5 11.8Z"/><path d="M8.3 7.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.4.8 1.1 1.4 1.9 1.8.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .3-.2 1.2-.8 1.7-.5.5-1.2.7-1.9.6-1.2-.2-2.7-.9-4.1-2.2-1.1-1-1.9-2.3-2.2-3.5-.3-1.2.2-2.1.6-2.5Z"/></svg><span></span>';
  const whatsappLabel = whatsappContact.querySelector("span");
  const localizeWhatsAppContact = () => {
    const isSwahili = document.documentElement.lang === "sw";
    whatsappLabel.textContent = isSwahili ? "Wasiliana nasi WhatsApp" : "WhatsApp us";
    whatsappContact.setAttribute("aria-label", isSwahili ? "Wasiliana nasi kupitia WhatsApp" : "Contact us on WhatsApp");
  };
  document.body.append(whatsappContact);
  localizeWhatsAppContact();
  new MutationObserver(localizeWhatsAppContact).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  document.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("button") : null;
    if (!button || button.disabled || button.getAttribute("aria-disabled") === "true") return;
    button.classList.remove("is-button-pressed");
    void button.offsetWidth;
    button.classList.add("is-button-pressed");
    window.setTimeout(() => button.classList.remove("is-button-pressed"), 460);
  }, true);

  const offerEndsAt = Date.parse("2026-12-06T01:39:00+03:00");
  const seenKey = "aether-aria-black-november-seen";
  const ariaColors = {
    "olive-brown": {
      label: "Olive Brown",
      swatch: "#71553a",
      backpackImage: "Assets/Olive Brown Leather Backpack.png",
      pouchImage: "Assets/Olive Brown Leather laptop Sleeve.png",
      bundleImage: "Assets/Olive Brown backpack x pouch.png",
    },
    "tan-brown": {
      label: "Tan Brown",
      swatch: "#a87951",
      backpackImage: "Assets/Tan Brown Leather Backpack.png",
      pouchImage: "Assets/Tan Brown Leather Laptop Pouch.png",
      bundleImage: "Assets/Tan Brown backpack x pouch.png",
    },
  };
  window.aetherAddAriaRequestItem = (itemId, colorId = "olive-brown") => {
    if (!ariaColors[colorId] || !["aria-backpack", "aria-laptop-pouch", "aria-bundle"].includes(itemId)) return { ok: false, reason: "variant" };
    if (document.querySelector("#market-select")?.value !== "KE") return { ok: false, reason: "market" };
    if (itemId === "aria-bundle" && Date.now() >= offerEndsAt) return { ok: false, reason: "expired" };
    const item = itemId === "aria-bundle"
      ? { productId: "aria-black-november-bundle", variantId: `aria-black-november-bundle-${colorId}`, options: { colorId } }
      : { productId: itemId, variantId: `${itemId}-${colorId}`, options: { colorId } };
    try {
      const stored = JSON.parse(localStorage.getItem("aether-cart") || "[]");
      const cart = Array.isArray(stored) ? stored.filter((entry) => typeof entry?.productId === "string"
        && typeof entry?.variantId === "string" && Number.isInteger(entry?.quantity) && entry.quantity > 0) : [];
      cart.forEach((entry) => {
        if (["aria-backpack", "aria-laptop-pouch"].includes(entry.productId) && entry.variantId === `${entry.productId}-single`) {
          entry.variantId = `${entry.productId}-olive-brown`;
          entry.options = { colorId: "olive-brown" };
        }
        if (entry.productId === "aria-black-november-bundle" && entry.variantId === entry.productId) {
          entry.variantId = `${entry.productId}-olive-brown`;
          entry.options = { colorId: "olive-brown" };
        }
      });
      if (itemId === "aria-bundle") {
        cart.splice(0, cart.length, ...cart.filter((entry) => !["aria-backpack", "aria-laptop-pouch"].includes(entry.productId)));
      } else {
        for (let index = cart.length - 1; index >= 0; index--) {
          if (cart[index].productId === "aria-black-november-bundle") cart.splice(index, 1);
        }
      }
      const existing = cart.find((entry) => entry.productId === item.productId && entry.variantId === item.variantId);
      if (existing?.quantity >= 5) return { ok: false, reason: "stock" };
      if (existing) existing.quantity += 1;
      else cart.push({ ...item, quantity: 1 });
      localStorage.setItem("aether-cart", JSON.stringify(cart));
      const badge = document.querySelector("#header-cart-count");
      if (badge) {
        const count = cart.reduce((sum, entry) => sum + entry.quantity, 0);
        badge.textContent = count > 99 ? "99+" : String(count);
        badge.hidden = count === 0;
      }
      window.dispatchEvent(new CustomEvent("aether:cart-updated"));
      return { ok: true };
    } catch {
      return { ok: false, reason: "storage" };
    }
  };
  const ariaItemDetails = {
    "aria-backpack": {
      name: "Aria Backpack",
      price: 28000,
      description: [
        "Crafted from full-grain leather, The Aria is a timeless companion designed for those who appreciate refined style and everyday functionality. Its rich chocolate-brown finish, classic flap design and subtle æ branding give it a character that transcends trends.",
        "With a dedicated padded laptop compartment, front flap pocket, interior zipped pocket and cotton-lined interior, it brings order to your everyday carry without compromising on style.",
        "Each backpack comes with a complimentary matching padded leather tablet pouch.",
      ],
      variants: {
        "olive-brown": { id: "aria-backpack-olive-brown", image: ariaColors["olive-brown"].backpackImage, stock: 5 },
        "tan-brown": { id: "aria-backpack-tan-brown", image: ariaColors["tan-brown"].backpackImage, stock: 5 },
      },
      features: [
        ["Full-grain leather", "Ngozi ya full-grain"],
        ['Dimensions: 15" H × 11" L × 5" W', 'Vipimo: 15" H × 11" L × 5" W'],
        ["Padded laptop compartment", "Sehemu ya laptop yenye padding"],
        ["Front flap pocket", "Mfuko wa mbele wenye flap"],
        ["Interior zipped pocket", "Mfuko wa ndani wenye zipu"],
        ["Cotton lining", "Lining ya pamba"],
        ["Complimentary matching padded leather tablet pouch", "Pouch ya ngozi yenye padding inayolingana, ya zawadi"],
      ],
    },
    "aria-laptop-pouch": {
      name: "Aria Laptop Pouch",
      price: 7000,
      description: [
        "Designed for those who appreciate simplicity without compromising on functionality, The Heritage Laptop Sleeve is crafted from full-grain leather in a rich chocolate-brown finish. Its clean silhouette, refined stitching and subtle embossed æ branding make it an understated essential for carrying your devices.",
        "Thoughtfully designed with two dedicated compartments, it accommodates a 13-inch laptop and a 10-inch tablet, keeping both devices neatly separated and conveniently within reach. Whether heading to a meeting, working on the move or navigating your everyday routine, it offers a refined and practical way to carry your technology.",
      ],
      variants: {
        "olive-brown": { id: "aria-laptop-pouch-olive-brown", image: ariaColors["olive-brown"].pouchImage, stock: 5 },
        "tan-brown": { id: "aria-laptop-pouch-tan-brown", image: ariaColors["tan-brown"].pouchImage, stock: 5 },
      },
      features: [
        ["Full-grain leather", "Ngozi ya full-grain"],
        ["Rich chocolate-brown finish", "Rangi ya chocolate brown"],
        ['Dimensions: 13" × 10"', 'Vipimo: 13" × 10"'],
        ["Two dedicated compartments", "Sehemu mbili maalum za kuhifadhi"],
        ["Fits a 13-inch laptop", "Inatoshea laptop ya inchi 13"],
        ["Separate compartment for a 10-inch tablet", "Sehemu tofauti ya tablet ya inchi 10"],
        ["Refined stitched detailing", "Mishono iliyokamilishwa kwa umakini"],
        ["Signature embossed æ branding", "Chapa ya æ iliyobonyezwa kwa alama yake"],
      ],
    },
  };
  const itemDialog = document.createElement("dialog");
  itemDialog.className = "aria-offer-dialog aria-item-detail-dialog";
  itemDialog.setAttribute("aria-labelledby", "aria-item-detail-title");
  itemDialog.innerHTML = `
    <div class="aria-offer-shell">
      <header class="aria-offer-header">
        <div><p class="aria-offer-kicker" data-en="Product details" data-sw="Maelezo ya bidhaa">Product details</p><h2 id="aria-item-detail-title"></h2></div>
        <button class="aria-offer-close" type="button" aria-label="Close product details">×</button>
      </header>
      <div class="aria-offer-content">
        <div class="aria-offer-visual"><img class="aria-item-detail-image" alt="" loading="lazy"></div>
        <div class="aria-offer-details">
          <p class="aria-item-detail-price"></p>
          <p class="aria-item-detail-description"></p>
          <fieldset class="aria-colour-picker">
            <legend data-en="Choose a colour" data-sw="Chagua rangi">Choose a colour</legend>
            <div class="variant-swatches"></div>
            <p class="variant-selected-name aria-item-detail-stock"></p>
          </fieldset>
          <ul class="aria-offer-specs"></ul>
          <button class="button button-gold aria-offer-cta aria-item-detail-add" type="button" data-en="Add to cart" data-sw="Ongeza kwenye kikapu">Add to cart</button>
        </div>
      </div>
    </div>`;
  document.body.append(itemDialog);
  let activeAriaItemId = null;
  const itemDetailTitle = itemDialog.querySelector("#aria-item-detail-title");
  const itemDetailImage = itemDialog.querySelector(".aria-item-detail-image");
  const itemDetailPrice = itemDialog.querySelector(".aria-item-detail-price");
  const itemDetailDescription = itemDialog.querySelector(".aria-item-detail-description");
  const itemDetailSwatches = itemDialog.querySelector(".aria-colour-picker .variant-swatches");
  const itemDetailStock = itemDialog.querySelector(".aria-item-detail-stock");
  const itemDetailFeatures = itemDialog.querySelector(".aria-offer-specs");
  const itemDetailAdd = itemDialog.querySelector(".aria-item-detail-add");
  let activeColorId = "olive-brown";
  const updateItemDetailVariant = () => {
    const item = ariaItemDetails[activeAriaItemId];
    const variant = item?.variants[activeColorId];
    if (!item || !variant) return;
    itemDetailImage.src = variant.image;
    itemDetailImage.alt = `${item.name} — ${ariaColors[activeColorId].label}`;
    itemDetailStock.textContent = document.documentElement.lang === "sw"
      ? `${variant.stock} zinapatikana · ${ariaColors[activeColorId].label}`
      : `${variant.stock} in stock · ${ariaColors[activeColorId].label}`;
    itemDetailSwatches.querySelectorAll("input").forEach((input) => { input.checked = input.value === activeColorId; });
  };
  const renderItemDetailSwatches = () => {
    itemDetailSwatches.replaceChildren();
    Object.entries(ariaColors).forEach(([colorId, color]) => {
      const inputId = `aria-detail-${activeAriaItemId}-${colorId}`;
      const label = document.createElement("label");
      label.className = "variant-swatch-option";
      label.htmlFor = inputId;
      const input = document.createElement("input");
      input.className = "variant-swatch-input";
      input.type = "radio";
      input.name = "aria-item-colour";
      input.id = inputId;
      input.value = colorId;
      input.setAttribute("aria-label", document.documentElement.lang === "sw" ? `Rangi ya ${color.label}` : `${color.label} colour`);
      input.checked = colorId === activeColorId;
      const swatch = document.createElement("span");
      swatch.className = "variant-swatch";
      swatch.style.background = color.swatch;
      swatch.setAttribute("aria-hidden", "true");
      input.addEventListener("change", () => {
        activeColorId = input.value;
        updateItemDetailVariant();
      });
      label.append(input, swatch);
      itemDetailSwatches.append(label);
    });
  };
  const renderItemFeatures = () => {
    const item = ariaItemDetails[activeAriaItemId];
    if (!item) return;
    const language = document.documentElement.lang === "sw" ? "sw" : "en";
    itemDetailFeatures.replaceChildren(...item.features.map((featureCopy) => {
      const feature = document.createElement("li");
      feature.textContent = featureCopy[language];
      return feature;
    }));
  };
  const refreshItemDetail = () => {
    const isSwahili = document.documentElement.lang === "sw";
    itemDialog.querySelectorAll("[data-en][data-sw]").forEach((element) => {
      element.textContent = element.dataset[isSwahili ? "sw" : "en"];
    });
    itemDetailSwatches.querySelectorAll("input").forEach((input) => {
      const color = ariaColors[input.value];
      input.setAttribute("aria-label", isSwahili ? `Rangi ya ${color.label}` : `${color.label} colour`);
    });
    renderItemFeatures();
    updateItemDetailVariant();
    itemDetailAdd.disabled = document.querySelector("#market-select")?.value !== "KE";
    itemDetailAdd.title = itemDetailAdd.disabled
      ? (isSwahili ? "Bei iliyoidhinishwa ya soko hili haipatikani." : "An approved price for this market is not available.")
      : (isSwahili ? "Ongeza bidhaa hii kwenye ombi lako la oda." : "Add this item to your WhatsApp order request.");
  };
  window.aetherOpenAriaItemDetails = (itemId, variantId) => {
    const item = ariaItemDetails[itemId];
    if (!item) return;
    activeAriaItemId = itemId;
    activeColorId = item.variants[variantId?.replace(`${itemId}-`, "")] ? variantId.replace(`${itemId}-`, "") : "olive-brown";
    itemDetailTitle.textContent = item.name;
    itemDetailPrice.textContent = `KSh ${new Intl.NumberFormat("en-KE").format(item.price)}`;
    itemDetailDescription.textContent = item.description.join("\n\n");
    itemDetailDescription.style.whiteSpace = "pre-line";
    renderItemDetailSwatches();
    refreshItemDetail();
    itemDialog.showModal();
  };
  itemDialog.querySelector(".aria-offer-close").addEventListener("click", () => itemDialog.close());
  itemDialog.addEventListener("click", (event) => { if (event.target === itemDialog) itemDialog.close(); });
  itemDetailAdd.addEventListener("click", () => {
    const result = window.aetherAddAriaRequestItem?.(activeAriaItemId, activeColorId);
    if (result?.ok) {
      itemDialog.close();
      window.dispatchEvent(new CustomEvent("aether:cart-updated"));
    }
  });
  document.querySelector("#market-select")?.addEventListener("change", refreshItemDetail);
  new MutationObserver(refreshItemDetail).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (!Number.isFinite(offerEndsAt) || Date.now() >= offerEndsAt) return;

  let hasSeenOffer = false;
  try {
    hasSeenOffer = sessionStorage.getItem(seenKey) === "true";
  } catch {
    // The offer remains available in this page session if storage is blocked.
  }
  if (hasSeenOffer) return;

  const dialog = document.createElement("dialog");
  dialog.className = "aria-offer-dialog";
  dialog.setAttribute("aria-labelledby", "aria-offer-title");
  let selectedBundleColorId = "olive-brown";
  dialog.innerHTML = `
    <div class="aria-offer-shell">
      <header class="aria-offer-header">
        <div>
          <p class="aria-offer-kicker" data-en="Black November offer" data-sw="Ofa ya Black November">Black November offer</p>
          <h2 id="aria-offer-title" data-en="Aria Backpack + Aria Laptop Pouch" data-sw="Aria Backpack + Aria Laptop Pouch">Aria Backpack + Aria Laptop Pouch</h2>
        </div>
        <button class="aria-offer-close" type="button" aria-label="Close offer" data-aria-en="Close offer" data-aria-sw="Funga ofa">×</button>
      </header>
      <div class="aria-offer-content">
        <div class="aria-offer-visual">
          <img class="aria-offer-combo-image" src="Assets/Olive%20Brown%20backpack%20x%20pouch.png" alt="Olive Brown Aria Backpack and matching Aria Laptop Pouch" data-alt-en="Olive Brown Aria Backpack and matching Aria Laptop Pouch" data-alt-sw="Aria Backpack na Aria Laptop Pouch za Olive Brown zinazolingana" width="1180" height="1400">
        </div>
        <div class="aria-offer-details">
          <p class="aria-offer-lead" data-en="An heirloom in the making." data-sw="Kipande cha thamani kwa vizazi vijavyo.">An heirloom in the making.</p>
          <p data-en="Crafted from full-grain leather, the Aria Backpack brings together craftsmanship, utility and understated elegance for work, travel and everyday life." data-sw="Aria Backpack imetengenezwa kwa ngozi ya full-grain na kuunganisha ufundi, matumizi na mwonekano wa kifahari usio na makelele kwa kazi, safari na maisha ya kila siku.">Crafted from full-grain leather, the Aria Backpack brings together craftsmanship, utility and understated elegance for work, travel and everyday life.</p>
          <ul class="aria-offer-specs">
            <li data-en="Full-grain leather · 15&quot; × 11&quot; × 5&quot;" data-sw="Ngozi ya full-grain · 15&quot; × 11&quot; × 5&quot;">Full-grain leather · 15&quot; × 11&quot; × 5&quot;</li>
            <li data-en="Padded laptop compartment and front flap pocket" data-sw="Sehemu yenye padding ya laptop na mfuko wa mbele wenye flap">Padded laptop compartment and front flap pocket</li>
            <li data-en="Discreet zipped interior pocket and cotton lining" data-sw="Mfuko wa ndani wenye zipu na lining ya pamba">Discreet zipped interior pocket and cotton lining</li>
            <li data-en="Antique-gold hardware and signature æ embossing" data-sw="Vifaa vya rangi ya antique-gold na alama ya æ iliyochapishwa kwa msisitizo">Antique-gold hardware and signature æ embossing</li>
          </ul>
          <div class="aria-offer-items">
            <article class="aria-offer-item">
              <img class="aria-bundle-backpack-image" src="Assets/Olive%20Brown%20Leather%20Backpack.png" alt="Olive Brown Aria Backpack" data-alt-en="Olive Brown Aria Backpack" data-alt-sw="Aria Backpack ya Olive Brown" width="1160" height="1400" loading="lazy">
              <div><h3 data-en="Aria Backpack" data-sw="Aria Backpack">Aria Backpack</h3><p data-en="KSh 28,000" data-sw="KSh 28,000">KSh 28,000</p></div>
            </article>
            <article class="aria-offer-item">
              <img class="aria-bundle-pouch-image" src="Assets/Olive%20Brown%20Leather%20laptop%20Sleeve.png" alt="Olive Brown Aria Laptop Pouch" data-alt-en="Olive Brown Aria Laptop Pouch" data-alt-sw="Aria Laptop Pouch ya Olive Brown" width="1536" height="2048" loading="lazy">
              <div><h3 data-en="Aria Laptop Pouch" data-sw="Aria Laptop Pouch">Aria Laptop Pouch</h3><p data-en="13&quot; × 10&quot; · KSh 7,000" data-sw="13&quot; × 10&quot; · KSh 7,000">13&quot; × 10&quot; · KSh 7,000</p></div>
            </article>
          </div>
          <p class="aria-offer-pouch-detail" data-en="The pouch has two dedicated compartments for a 13-inch laptop and a 10-inch tablet." data-sw="Pouch ina sehemu mbili maalum za kuhifadhi laptop ya inchi 13 na tablet ya inchi 10.">The pouch has two dedicated compartments for a 13-inch laptop and a 10-inch tablet.</p>
          <fieldset class="aria-colour-picker aria-bundle-colour-picker">
            <legend data-en="Choose a colour for the set" data-sw="Chagua rangi ya seti">Choose a colour for the set</legend>
            <div class="variant-swatches">
              <label class="variant-swatch-option" for="aria-bundle-olive-brown"><input class="variant-swatch-input" type="radio" name="aria-bundle-colour" id="aria-bundle-olive-brown" value="olive-brown" aria-label="Olive Brown" data-aria-en="Olive Brown colour" data-aria-sw="Rangi ya Olive Brown" checked><span class="variant-swatch" style="background:#71553a" aria-hidden="true"></span></label>
              <label class="variant-swatch-option" for="aria-bundle-tan-brown"><input class="variant-swatch-input" type="radio" name="aria-bundle-colour" id="aria-bundle-tan-brown" value="tan-brown" aria-label="Tan Brown" data-aria-en="Tan Brown colour" data-aria-sw="Rangi ya Tan Brown"><span class="variant-swatch" style="background:#a87951" aria-hidden="true"></span></label>
            </div>
            <p class="variant-selected-name aria-bundle-stock">Olive Brown · 5 sets in stock</p>
          </fieldset>
          <section class="aria-offer-price-box" aria-label="Bundle offer" data-aria-en="Bundle offer" data-aria-sw="Ofa ya bidhaa pamoja">
            <div class="aria-offer-price-copy">
              <span data-en="Together in the Black November offer" data-sw="Pamoja katika ofa ya Black November">Together in the Black November offer</span>
              <strong>KSh 30,000</strong>
              <span class="aria-offer-saving"><s>KSh 35,000</s> <b data-en="14.3% off · Save KSh 5,000" data-sw="Punguzo la 14.3% · Okoa KSh 5,000">14.3% off · Save KSh 5,000</b></span>
            </div>
            <div class="aria-offer-countdown" aria-live="off" aria-label="Offer countdown" data-aria-en="Offer countdown" data-aria-sw="Muda uliobaki wa ofa">
              <div><strong data-countdown-value="days">00</strong><span data-en="Days" data-sw="Siku">Days</span></div>
              <div><strong data-countdown-value="hours">00</strong><span data-en="Hours" data-sw="Saa">Hours</span></div>
              <div><strong data-countdown-value="minutes">00</strong><span data-en="Minutes" data-sw="Dakika">Minutes</span></div>
              <div><strong data-countdown-value="seconds">00</strong><span data-en="Seconds" data-sw="Sekunde">Seconds</span></div>
            </div>
          </section>
          <button class="button button-gold aria-offer-cta" type="button" data-en="Add bundle to cart" data-sw="Ongeza ofa kwenye kikapu">Add bundle to cart</button>
          <p class="aria-offer-note" data-en="Prices are shown in KSh. Message us to confirm availability and offer details." data-sw="Bei zimeonyeshwa kwa KSh. Tutumie ujumbe kuthibitisha upatikanaji na maelezo ya ofa.">Prices are shown in KSh. Message us to confirm availability and offer details.</p>
        </div>
      </div>
    </div>`;

  document.body.append(dialog);
  const closeButton = dialog.querySelector(".aria-offer-close");
  let countdownTimer = null;
  let offerIsOpen = false;
  const countdownValues = Object.fromEntries([...dialog.querySelectorAll("[data-countdown-value]")]
    .map((element) => [element.dataset.countdownValue, element]));
  const countdownLabels = { en: "Offer countdown", sw: "Muda uliobaki wa ofa" };
  const updateBundleColor = () => {
    const color = ariaColors[selectedBundleColorId];
    const language = document.documentElement.lang === "sw" ? "sw" : "en";
    const bundleImage = dialog.querySelector(".aria-offer-combo-image");
    const backpackImage = dialog.querySelector(".aria-bundle-backpack-image");
    const pouchImage = dialog.querySelector(".aria-bundle-pouch-image");
    bundleImage.src = encodeURI(color.bundleImage);
    bundleImage.alt = language === "sw"
      ? `Aria Backpack na Aria Laptop Pouch za ${color.label} zinazolingana`
      : `${color.label} Aria Backpack and matching Aria Laptop Pouch`;
    backpackImage.src = encodeURI(color.backpackImage);
    backpackImage.alt = language === "sw" ? `Aria Backpack ya ${color.label}` : `${color.label} Aria Backpack`;
    pouchImage.src = encodeURI(color.pouchImage);
    pouchImage.alt = language === "sw" ? `Aria Laptop Pouch ya ${color.label}` : `${color.label} Aria Laptop Pouch`;
    dialog.querySelectorAll('input[name="aria-bundle-colour"]').forEach((input) => {
      input.checked = input.value === selectedBundleColorId;
    });
    dialog.querySelector(".aria-bundle-stock").textContent = language === "sw"
      ? `${color.label} · seti 5 zinapatikana`
      : `${color.label} · 5 sets in stock`;
  };
  const localizeOffer = () => {
    const language = document.documentElement.lang === "sw" ? "sw" : "en";
    dialog.querySelectorAll("[data-en][data-sw]").forEach((element) => {
      element.textContent = element.dataset[language];
    });
    dialog.querySelectorAll("[data-aria-en][data-aria-sw]").forEach((element) => {
      element.setAttribute("aria-label", element.dataset[`aria${language === "en" ? "En" : "Sw"}`]);
    });
    dialog.querySelectorAll("[data-alt-en][data-alt-sw]").forEach((element) => {
      element.alt = element.dataset[`alt${language === "en" ? "En" : "Sw"}`];
    });
    const countdown = dialog.querySelector(".aria-offer-countdown");
    countdown.setAttribute("aria-label", countdownLabels[language]);
    updateBundleColor();
    const bundleButton = dialog.querySelector(".aria-offer-cta");
    bundleButton.disabled = document.querySelector("#market-select")?.value !== "KE";
    bundleButton.title = bundleButton.disabled
      ? (language === "en" ? "The offer has an approved price in KSh only." : "Ofa hii ina bei iliyoidhinishwa kwa KSh pekee.")
      : (language === "en" ? "Add the Aria Backpack and Laptop Pouch offer to your cart." : "Ongeza ofa ya Aria Backpack na Aria Laptop Pouch kwenye kikapu.");
  };

  const renderCountdown = () => {
    const remaining = Math.max(0, offerEndsAt - Date.now());
    const totalSeconds = Math.floor(remaining / 1000);
    const values = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };
    Object.entries(values).forEach(([unit, value]) => {
      countdownValues[unit].textContent = String(value).padStart(2, "0");
    });
    if (remaining === 0) {
      dialog.querySelector(".aria-offer-saving b").textContent = document.documentElement.lang === "sw" ? "Ofa imeisha" : "Offer ended";
      dialog.querySelector(".aria-offer-cta").hidden = true;
      window.clearInterval(countdownTimer);
    }
  };

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    offerIsOpen = false;
    window.clearInterval(countdownTimer);
  });

  const languageObserver = new MutationObserver(localizeOffer);
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  localizeOffer();
  document.querySelector("#market-select")?.addEventListener("change", localizeOffer);
  dialog.querySelectorAll('input[name="aria-bundle-colour"]').forEach((input) => {
    input.addEventListener("change", () => {
      selectedBundleColorId = input.value;
      updateBundleColor();
    });
  });
  dialog.querySelector(".aria-offer-cta").addEventListener("click", () => {
    const result = window.aetherAddAriaRequestItem?.("aria-bundle", selectedBundleColorId);
    if (!result?.ok) return;
    dialog.close();
    window.location.assign("checkout.html");
  });

  const showOffer = () => {
    if (offerIsOpen || Date.now() >= offerEndsAt) return;
    if (document.querySelector("dialog[open]")) return;
    try {
      sessionStorage.setItem(seenKey, "true");
    } catch {
      // Showing the offer does not depend on session storage.
    }
    offerIsOpen = true;
    dialog.showModal();
    closeButton.focus();
    renderCountdown();
    countdownTimer = window.setInterval(renderCountdown, 1000);
  };

  const maybeShowOffer = () => {
    if (Date.now() >= offerEndsAt) return;
    try {
      if (sessionStorage.getItem(seenKey) === "true") return;
    } catch {
      // Continue when storage is unavailable.
    }
    if (document.querySelector("dialog[open]")) {
      window.setTimeout(maybeShowOffer, 1000);
      return;
    }
    showOffer();
  };

  window.addEventListener("aether:open-aria-offer", showOffer);
  window.setTimeout(maybeShowOffer, 10000);
})();
