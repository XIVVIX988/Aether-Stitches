(() => {
  // Cache the page controls once; the rest of this module updates these nodes in place.
  const marketSelect = document.querySelector("#market-select");
  const languageToggle = document.querySelector(".language-toggle");
  const marketMessage = document.querySelector("#market-message");
  const menuToggle = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector("#primary-nav");
  const categoryButtons = [...document.querySelectorAll(".category-option")];
  const catalogGrid = document.querySelector("#catalog-grid");
  const catalogState = document.querySelector("#catalog-state");
  const catalogEmpty = document.querySelector("#catalog-empty");
  const catalogMessage = document.querySelector("#catalog-message");
  const catalogEmptyCopy = document.querySelector("#catalog-empty-copy");
  const productDialog = document.querySelector("#product-dialog");
  const productDetailContent = document.querySelector("#product-detail-content");
  let selectedMarket = marketSelect.value;
  let language = "en";
  let products = [];
  let activeProduct = null;
  let activeVariantId = null;
  let activeImageIndex = 0;
  let catalogueLoadFailed = false;
  let pageScrollState = null;

  // Market codes connect display copy and currency labels to the matching catalogue prices.
  const markets = {
    KE: { currency: "KES", label: "KSh", en: "Kenya", sw: "Kenya" },
    UG: { currency: "UGX", label: "UGX", en: "Uganda", sw: "Uganda" },
    TZ: { currency: "TZS", label: "TSh", en: "Tanzania", sw: "Tanzania" },
  };

  const marketCopy = {
    KE: { en: "Kenya: delivery charged separately · KSh prices · payment options are not connected", sw: "Kenya: usafirishaji hulipiwa kando · Bei kwa KSh · njia za malipo hazijaunganishwa" },
    UG: { en: "Uganda: delivery charged separately · UGX prices · payment options are not connected", sw: "Uganda: usafirishaji hulipiwa kando · Bei kwa UGX · njia za malipo hazijaunganishwa" },
    TZ: { en: "Tanzania: delivery charged separately · TSh prices · payment options are not connected", sw: "Tanzania: usafirishaji hulipiwa kando · Bei kwa TSh · njia za malipo hazijaunganishwa" },
  };

  const categoryLabels = {
    all: { en: "all bags", sw: "mifuko yote" },
    backpacks: { en: "backpacks", sw: "mikoba ya mgongoni" },
    travel: { en: "travel duffels", sw: "mifuko ya safari" },
    sling: { en: "sling bags", sw: "mikoba ya bega" },
    totes: { en: "tote bags", sw: "mifuko ya tote" },
    crossbody: { en: "crossbody bags", sw: "mikoba ya kuvuka kifua" },
    handbags: { en: "handbags and purses", sw: "mikoba ya mikono na pochi" },
    wallets: { en: "wallets", sw: "pochi" },
    caps: { en: "caps", sw: "kofia" },
  };

  // Shared content helpers keep language lookup and DOM text assignment consistent.
  function capitalize(value) {
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : "";
  }

  function localized(value) {
    if (!value || typeof value !== "object") return "";
    return isText(value[language]) ? value[language] : "";
  }

  function isText(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function hasUniqueProductId(product) {
    return isText(product?.id)
      && products.filter((candidate) => candidate?.id === product.id).length === 1;
  }

  function hasUniqueVariantIds(product) {
    if (!Array.isArray(product?.variants) || product.variants.length === 0) return false;

    const counts = new Map();
    for (const candidate of products) {
      if (!Array.isArray(candidate?.variants)) continue;
      for (const variant of candidate.variants) {
        if (isText(variant?.id)) counts.set(variant.id, (counts.get(variant.id) || 0) + 1);
      }
    }

    return product.variants.every((variant) => isText(variant?.id) && counts.get(variant.id) === 1);
  }

  function setText(element, value) {
    element.textContent = value || "";
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  // Publication checks reject incomplete records before they can reach customer-facing cards.
  function hasApprovedPrice(price) {
    return Boolean(price && price.approved === true && Number.isFinite(price.amount) && price.amount >= 0);
  }

  function hasApprovedMarketPrice(product, market) {
    if (hasApprovedPrice(product.marketPrices?.[market])) return true;

    const sellableVariants = Array.isArray(product.variants)
      ? product.variants.filter((variant) => isVerifiedStock(variant.stock) && variant.stock.quantity > 0)
      : [];
    return sellableVariants.length > 0
      && sellableVariants.every((variant) => hasApprovedPrice(variant.priceOverrides?.[market]));
  }

  function isVerifiedStock(stock) {
    if (!stock || !Number.isInteger(stock.quantity) || stock.quantity < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(stock.verifiedAt || "")) return false;
    const [year, month, day] = stock.verifiedAt.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    // Round-tripping the UTC date also rejects impossible dates such as February 30.
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }

  function isPublishable(product) {
    const publication = product?.publication;
    return Boolean(
      publication?.status === "published"
      && publication.approved === true
      && publication.copyApproved?.en === true
      && publication.copyApproved?.sw === true
      && hasUniqueProductId(product)
      && isText(product.name?.en)
      && isText(product.name?.sw)
      && isText(product.description?.en)
      && isText(product.description?.sw)
      && categoryLabels[product.category]
      && Array.isArray(product.images)
      && product.images.length > 0
      && product.images.every((image) => isText(image?.src) && isText(image.alt?.en) && isText(image.alt?.sw))
      && Array.isArray(product.variants)
      && product.variants.length > 0
      && hasUniqueVariantIds(product)
      && product.variants.every((variant) => isText(variant?.id) && isText(variant.label?.en) && isText(variant.label?.sw))
      && hasApprovedMarketPrice(product, selectedMarket),
    );
  }

  function visibleProducts(category = selectedCategory()) {
    return products.filter((product) => isPublishable(product)
      && (category === "all" || product.category === category));
  }

  function selectedCategory() {
    return document.querySelector(".category-option.is-selected")?.dataset.category || "all";
  }

  function verifiedVariants(product) {
    return product.variants.filter((variant) => isVerifiedStock(variant.stock));
  }

  function priceFor(product, variant) {
    const override = variant?.priceOverrides?.[selectedMarket];
    if (hasApprovedPrice(override)) return override.amount;
    // Variant prices inherit the selected market's parent price when no override is approved.
    const parentPrice = product.marketPrices[selectedMarket];
    return hasApprovedPrice(parentPrice) ? parentPrice.amount : null;
  }

  function formatPrice(amount) {
    if (!Number.isFinite(amount)) return "";
    const number = new Intl.NumberFormat(language === "sw" ? "sw-KE" : "en-KE", {
      maximumFractionDigits: 2,
    }).format(amount);
    return `${markets[selectedMarket].label} ${number}`;
  }

  function cardPrice(product) {
    const prices = verifiedVariants(product)
      .filter((variant) => variant.stock.quantity > 0)
      .map((variant) => priceFor(product, variant))
      .filter((amount) => Number.isFinite(amount));
    if (!prices.length) return "";
    const uniquePrices = [...new Set(prices)];
    const lowest = Math.min(...uniquePrices);
    const formatted = formatPrice(lowest);
    return uniquePrices.length > 1
      ? `${language === "en" ? "From" : "Kuanzia"} ${formatted}`
      : formatted;
  }

  function stockLabel(variant) {
    if (variant.stock.quantity === 0) {
      return language === "en" ? "0 available · Out of stock" : "0 inapatikana · Imeisha";
    }
    return language === "en"
      ? `${variant.stock.quantity} available`
      : `${variant.stock.quantity} inapatikana`;
  }

  function variantSwatchColors(variant) {
    const label = variant?.label?.en?.toLowerCase() || "";
    const palette = [
      ["jungle green", "#315343"],
      ["dust brown", "#76513c"],
      ["chocolate", "#65402d"],
      ["gray", "#8b8b85"],
      ["grey", "#8b8b85"],
      ["brown", "#80543d"],
      ["black", "#171717"],
      ["blue", "#315b83"],
      ["red", "#9b3434"],
      ["white", "#fffdf8"],
      ["tan", "#b58a5d"],
    ];
    return palette
      .filter(([name]) => new RegExp(`(^|[^a-z])${name}([^a-z]|$)`).test(label))
      .map(([, color]) => color)
      .filter((color, index, colors) => colors.indexOf(color) === index);
  }

  function swatchBackground(colors) {
    if (colors.length === 1) return colors[0];
    const stops = colors.map((color, index) => {
      const start = (index / colors.length) * 100;
      const end = ((index + 1) / colors.length) * 100;
      return `${color} ${start}% ${end}%`;
    });
    return `conic-gradient(${stops.join(", ")})`;
  }

  function allVariantsVerified(product) {
    return product.variants.every((variant) => isVerifiedStock(variant.stock));
  }

  function availabilityLabel(product) {
    const knownVariants = verifiedVariants(product);
    if (!knownVariants.length || !allVariantsVerified(product)) {
      return language === "en" ? "Availability being verified" : "Upatikanaji unathibitishwa";
    }
    if (knownVariants.every((variant) => variant.stock.quantity === 0)) {
      return language === "en" ? "Out of stock" : "Imeisha";
    }
    return knownVariants.some((variant) => variant.stock.quantity > 0)
      ? (language === "en" ? "Ready-made" : "Bidhaa zilizopo")
      : (language === "en" ? "Availability being verified" : "Upatikanaji unathibitishwa");
  }

  function productImage(product, imageIndex = 0, className = "") {
    return makeImage(product.images[imageIndex], language, className);
  }

  function makeImage(imageRecord, selectedLanguage, className = "") {
    const image = makeElement("img", className);
    image.src = imageRecord.src;
    image.alt = imageRecord.alt[selectedLanguage] || "";
    image.loading = "lazy";
    image.onerror = () => image.classList.add("image-unavailable");
    return image;
  }

  // Rebuild the visible cards after a market, language, or category change.
  function renderCatalogue(category = selectedCategory()) {
    catalogGrid.replaceChildren();
    const listings = visibleProducts(category);
    catalogEmpty.hidden = listings.length > 0;
    catalogGrid.hidden = listings.length === 0;

    if (!listings.length) {
      const title = catalogueLoadFailed
        ? (language === "en" ? "Product listings could not be loaded." : "Orodha za bidhaa hazikuweza kupakiwa.")
        : category !== "all" && products.some(isPublishable)
          ? (language === "en" ? `No ${categoryLabels[category]?.en || "products"} are listed yet.` : `Hakuna ${categoryLabels[category]?.sw || "bidhaa"} zilizoorodheshwa bado.`)
          : (language === "en" ? "Product listings are being prepared." : "Orodha za bidhaa zinaandaliwa.");
      const copy = catalogueLoadFailed
        ? (language === "en" ? "Please try again later." : "Tafadhali jaribu tena baadaye.")
        : (language === "en" ? "Approved product details will appear here when ready." : "Maelezo ya bidhaa yaliyoidhinishwa yataonekana hapa yakiwa tayari.");
      setText(catalogMessage, title);
      setText(catalogEmptyCopy, copy);
      setText(catalogState, title);
      return;
    }

    setText(catalogState, language === "en"
      ? `${listings.length} ${listings.length === 1 ? "product" : "products"}`
      : `Bidhaa ${listings.length}`);
    for (const product of listings) catalogGrid.append(createProductCard(product));
  }

  function createProductCard(product) {
    const card = makeElement("article", "product-card");
    const openButton = makeElement("button", "product-card-image");
    openButton.type = "button";
    openButton.setAttribute("aria-label", language === "en"
      ? `View ${localized(product.name)} details`
      : `Tazama maelezo ya ${localized(product.name)}`);
    openButton.append(productImage(product));
    openButton.addEventListener("click", () => openProduct(product.id));

    const category = makeElement("p", "product-card-category", categoryLabels[product.category][language]);
    const name = makeElement("h3", "product-card-name", localized(product.name));
    const price = makeElement("p", "product-card-price", cardPrice(product));
    const availability = makeElement("p", "product-card-availability", availabilityLabel(product));
    const detailButton = makeElement("button", "product-card-link", language === "en" ? "View details" : "Tazama maelezo");
    detailButton.type = "button";
    detailButton.addEventListener("click", () => openProduct(product.id));

    card.append(openButton, category, name);
    if (price.textContent) card.append(price);
    card.append(availability, detailButton);
    return card;
  }

  // Open a single unambiguous published record and start with its first in-stock variant.
  function openProduct(productId) {
    if (!isText(productId)) return;
    const matches = visibleProducts("all").filter((product) => product.id === productId);
    activeProduct = matches.length === 1 ? matches[0] : null;
    if (!activeProduct) return;
    const availableVariants = verifiedVariants(activeProduct);
    activeVariantId = (availableVariants.find((variant) => variant.stock.quantity > 0) || availableVariants[0])?.id || null;
    activeImageIndex = 0;
    renderProductDetail();
    productDialog.showModal();
    lockPageScroll();
  }

  function lockPageScroll() {
    if (pageScrollState) return;

    const bodyStyle = document.body.style;
    pageScrollState = {
      scrollY: window.scrollY,
      body: {
        position: bodyStyle.position,
        top: bodyStyle.top,
        left: bodyStyle.left,
        right: bodyStyle.right,
        width: bodyStyle.width,
      },
    };

    bodyStyle.position = "fixed";
    bodyStyle.top = `-${pageScrollState.scrollY}px`;
    bodyStyle.left = "0";
    bodyStyle.right = "0";
    bodyStyle.width = "100%";
  }

  function unlockPageScroll() {
    if (!pageScrollState) return;

    const { scrollY, body } = pageScrollState;
    Object.assign(document.body.style, body);
    pageScrollState = null;
    window.scrollTo(0, scrollY);
  }

  // Build the modal from the selected record so image, price, stock, and labels stay in sync.
  function renderProductDetail() {
    if (!activeProduct) return;
    const product = activeProduct;
    const variants = verifiedVariants(product);
    const selectedVariant = variants.find((variant) => variant.id === activeVariantId) || null;
    productDetailContent.replaceChildren();

    const topbar = makeElement("div", "product-dialog-topbar");
    const backButton = makeElement("button", "product-back", language === "en" ? "← Back to catalogue" : "← Rudi kwenye bidhaa");
    backButton.type = "button";
    backButton.addEventListener("click", () => productDialog.close());
    const closeButton = makeElement("button", "product-close", language === "en" ? "Close" : "Funga");
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", language === "en" ? "Close product details" : "Funga maelezo ya bidhaa");
    closeButton.addEventListener("click", () => productDialog.close());
    topbar.append(backButton, closeButton);

    const layout = makeElement("div", "product-detail-layout");
    layout.tabIndex = 0;
    layout.setAttribute("aria-label", language === "en" ? "Product details" : "Maelezo ya bidhaa");
    const gallery = makeElement("div", "product-gallery");
    const galleryImages = selectedVariant?.images?.length ? selectedVariant.images : product.images;
    const mainImage = makeElement("button", "product-gallery-main");
    mainImage.type = "button";
    mainImage.setAttribute("aria-label", language === "en"
      ? "Zoom and pan product image. Hover to zoom or tap to toggle."
      : "Kuza na sogeza picha ya bidhaa. Elekeza kipanya au gusa ili kukuza.");
    mainImage.setAttribute("aria-pressed", "false");
    mainImage.append(makeImage(galleryImages[activeImageIndex], language));
    let lastZoomPointerType = null;
    const setZoomed = (zoomed) => {
      mainImage.classList.toggle("is-zoomed", zoomed);
      mainImage.setAttribute("aria-pressed", String(zoomed));
    };
    const setZoomOrigin = (event) => {
      const bounds = mainImage.getBoundingClientRect();
      // CSS uses these percentages as the zoom origin, keeping magnification under the pointer.
      const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
      mainImage.style.setProperty("--zoom-x", `${x * 100}%`);
      mainImage.style.setProperty("--zoom-y", `${y * 100}%`);
    };
    mainImage.addEventListener("pointerdown", (event) => {
      lastZoomPointerType = event.pointerType;
      if (event.pointerType === "touch" && mainImage.classList.contains("is-zoomed")) {
        mainImage.setPointerCapture(event.pointerId);
      }
    });
    mainImage.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      setZoomOrigin(event);
      setZoomed(true);
    });
    mainImage.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse" || mainImage.classList.contains("is-zoomed")) {
        setZoomOrigin(event);
        if (event.pointerType === "mouse") setZoomed(true);
      }
    });
    mainImage.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") setZoomed(false);
    });
    mainImage.addEventListener("click", () => {
      if (lastZoomPointerType === "mouse") {
        lastZoomPointerType = null;
        return;
      }
      setZoomed(!mainImage.classList.contains("is-zoomed"));
      lastZoomPointerType = null;
    });
    gallery.append(mainImage);
    if (galleryImages.length > 1) {
      const thumbnails = makeElement("div", "product-gallery-thumbnails");
      galleryImages.forEach((image, index) => {
        const thumbnail = makeElement("button", "product-gallery-thumb");
        thumbnail.type = "button";
        thumbnail.setAttribute("aria-label", language === "en" ? `Show product image ${index + 1}` : `Onyesha picha ya bidhaa ${index + 1}`);
        thumbnail.setAttribute("aria-pressed", String(index === activeImageIndex));
        thumbnail.append(makeImage(image, language));
        thumbnail.addEventListener("click", () => {
          activeImageIndex = index;
          renderProductDetail();
          productDialog.querySelectorAll(".product-gallery-thumb")[index]?.focus();
        });
        thumbnails.append(thumbnail);
      });
      gallery.append(thumbnails);
    }

    const details = makeElement("div", "product-detail-copy");
    details.append(
      makeElement("p", "product-card-category", categoryLabels[product.category][language]),
      makeElement("h2", "product-detail-title", localized(product.name)),
      makeElement("p", "product-detail-description", localized(product.description)),
    );
    details.querySelector(".product-detail-title").id = "product-dialog-title";

    if (variants.length > 1) {
      const swatchColors = variants.map(variantSwatchColors);
      // Duffel sizes and any non-colour choices remain native dropdowns.
      const useColorSwatches = swatchColors.every((colors) => colors.length > 0);
      if (useColorSwatches) {
        const fieldset = makeElement("fieldset", "variant-swatch-fieldset");
        fieldset.append(makeElement("legend", "variant-label", language === "en" ? "Choose a colour" : "Chagua rangi"));
        const swatches = makeElement("div", "variant-swatches");
        variants.forEach((variant, index) => {
          const inputId = `product-variant-${index}`;
          const label = makeElement("label", "variant-swatch-option");
          const input = makeElement("input", "variant-swatch-input");
          input.type = "radio";
          input.name = "product-variant";
          input.id = inputId;
          input.value = variant.id;
          input.checked = variant.id === activeVariantId;
          input.setAttribute("aria-label", `${localized(variant.label)}, ${stockLabel(variant)}`);
          const swatch = makeElement("span", "variant-swatch");
          swatch.setAttribute("aria-hidden", "true");
          swatch.style.background = swatchBackground(swatchColors[index]);
          label.htmlFor = inputId;
          label.append(input, swatch);
          input.addEventListener("change", () => {
            activeVariantId = input.value;
            // Each colour can have a different gallery; restart at its first mapped image.
            activeImageIndex = 0;
            renderProductDetail();
            productDialog.querySelector(`#${inputId}`)?.focus();
          });
          swatches.append(label);
        });
        const selectedLabel = variants.find((variant) => variant.id === activeVariantId);
        const selectedName = selectedLabel ? localized(selectedLabel.label) : "";
        const selectedCopy = language === "en" ? `Selected colour: ${selectedName}` : `Rangi iliyochaguliwa: ${selectedName}`;
        fieldset.append(swatches, makeElement("p", "variant-selected-name", selectedCopy));
        details.append(fieldset);
      } else {
        const label = makeElement("label", "variant-label", language === "en" ? "Choose a colour or size" : "Chagua rangi au ukubwa");
        const select = makeElement("select", "variant-select");
        select.id = "product-variant-select";
        label.htmlFor = select.id;
        for (const variant of variants) {
          const option = makeElement("option", "", `${localized(variant.label)} — ${stockLabel(variant)}`);
          option.value = variant.id;
          option.selected = variant.id === activeVariantId;
          select.append(option);
        }
        select.addEventListener("change", () => {
          activeVariantId = select.value;
          activeImageIndex = 0;
          renderProductDetail();
          productDialog.querySelector("#product-variant-select")?.focus();
        });
        details.append(label, select);
      }
    } else if (variants.length === 1) {
      details.append(makeElement("p", "product-variant-single", localized(variants[0].label)));
    }

    const price = selectedVariant ? priceFor(product, selectedVariant) : null;
    if (Number.isFinite(price)) details.append(makeElement("p", "product-detail-price", formatPrice(price)));

    if (selectedVariant) {
      details.append(makeElement("p", "product-stock", stockLabel(selectedVariant)));
    } else {
      details.append(makeElement("p", "product-stock", language === "en"
        ? "Availability is being verified. Variant choices and quantities are not shown yet."
        : "Upatikanaji unathibitishwa. Chaguo na idadi hazijaonyeshwa bado."));
    }

    if (Array.isArray(product.specifications) && product.specifications.length) {
      const list = makeElement("dl", "product-specifications");
      for (const specification of product.specifications) {
        if (!localized(specification.label) || !localized(specification.value)) continue;
        list.append(makeElement("dt", "", localized(specification.label)), makeElement("dd", "", localized(specification.value)));
      }
      if (list.children.length) details.append(list);
    }

    if (product.customEnquiryAvailable === true) {
      const contact = makeElement("a", "button button-dark product-enquiry-link", language === "en"
        ? `Ask about customizing ${localized(product.name)}`
        : `Ulizia ubinafsishaji wa ${localized(product.name)}`);
      contact.href = "#contact";
      contact.addEventListener("click", () => productDialog.close());
      details.append(contact);
    }

    layout.append(gallery, details);
    productDetailContent.append(topbar, layout);
  }

  function updateMarketMessage() {
    marketMessage.textContent = marketCopy[selectedMarket][language];
    marketMessage.dataset.market = selectedMarket;
  }

  // Swap visible copy and accessibility labels without rebuilding the page shell.
  function applyLanguage(nextLanguage) {
    language = nextLanguage;
    document.documentElement.lang = language;
    document.querySelectorAll("[data-en][data-sw]").forEach((element) => {
      element.innerHTML = element.dataset[language];
    });
    document.querySelectorAll("[data-aria-en][data-aria-sw]").forEach((element) => {
      element.setAttribute("aria-label", element.dataset[`aria${capitalize(language)}`]);
    });
    document.title = document.querySelector("title").dataset[language];
    const description = document.querySelector('meta[name="description"]');
    description.setAttribute("content", description.dataset[`content${capitalize(language)}`]);
    languageToggle.textContent = language === "en" ? "SW" : "EN";
    languageToggle.setAttribute("aria-pressed", String(language === "sw"));
    languageToggle.setAttribute("aria-label", language === "en" ? "Switch language to Swahili" : "Badili lugha iwe Kiingereza");
    menuToggle.setAttribute("aria-label", menuToggle.getAttribute("aria-expanded") === "true"
      ? (language === "en" ? "Close navigation" : "Funga menyu")
      : (language === "en" ? "Open navigation" : "Fungua menyu"));
    updateMarketMessage();
    renderCatalogue();
    if (activeProduct && productDialog.open) renderProductDetail();
  }

  // Keep selected market in memory even when localStorage is unavailable, then refresh all dependent UI.
  marketSelect.addEventListener("change", () => {
    selectedMarket = marketSelect.value;
    try {
      localStorage.setItem("aether-market", selectedMarket);
    } catch {
      // Market selection remains usable for this page session without persistence.
    }
    updateMarketMessage();
    renderCatalogue();
    if (activeProduct && productDialog.open) {
      if (!isPublishable(activeProduct)) {
        productDialog.close();
        activeProduct = null;
      } else {
        renderProductDetail();
      }
    }
  });

  // Header actions update language, mobile navigation, and the selected catalogue category.
  languageToggle.addEventListener("click", () => applyLanguage(language === "en" ? "sw" : "en"));

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    primaryNav.classList.toggle("is-open", !isOpen);
    menuToggle.setAttribute("aria-label", !isOpen
      ? (language === "en" ? "Close navigation" : "Funga menyu")
      : (language === "en" ? "Open navigation" : "Fungua menyu"));
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", language === "en" ? "Open navigation" : "Fungua menyu");
      primaryNav.classList.remove("is-open");
    });
  });

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      categoryButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      renderCatalogue(button.dataset.category);
    });
  });

  productDialog.addEventListener("close", () => {
    activeProduct = null;
    activeVariantId = null;
    unlockPageScroll();
  });

  // Load static catalogue data; on failure the empty-state copy explains that listings did not load.
  async function loadCatalogue() {
    try {
      const response = await fetch("data/catalogue.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Catalogue data unavailable");
      const data = await response.json();
      if (!data || !Array.isArray(data.products)) throw new Error("Catalogue data is invalid");
      products = data.products;
    } catch {
      catalogueLoadFailed = true;
    }
    renderCatalogue();
  }

  // Restore a saved market when available, then load product records for the current session.
  let savedMarket = null;
  try {
    savedMarket = localStorage.getItem("aether-market");
  } catch {
    // Market selection remains usable for this page session without persistence.
  }
  if (savedMarket && markets[savedMarket]) {
    selectedMarket = savedMarket;
    marketSelect.value = savedMarket;
  }

  document.querySelector("#year").textContent = new Date().getFullYear();
  updateMarketMessage();
  renderCatalogue();
  loadCatalogue();
})();
