(() => {
  // Cache the page controls once; the rest of this module updates these nodes in place.
  const marketSelect = document.querySelector("#market-select");
  const languageSelect = document.querySelector("#language-select");
  const menuToggle = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector("#primary-nav");
  const shopDropdown = document.querySelector("#shop-dropdown");
  const shopDropdownToggle = shopDropdown?.querySelector(".nav-dropdown-toggle");
  const categoryButtons = [...document.querySelectorAll(".category-option")];
  const categoryList = document.querySelector("#category-list");
  const catalogShopAll = document.querySelector("#catalog-shop-all");
  const isShopPage = document.querySelector(".site-header")?.dataset.page === "shop";
  const headerCart = document.querySelector("#header-cart");
  const headerCartCount = document.querySelector("#header-cart-count");
  const headerWishlist = document.querySelector("#header-wishlist");
  const headerWishlistCount = document.querySelector("#header-wishlist-count");
  const headerProfile = document.querySelector("#header-profile");
  const headerSearch = document.querySelector("#header-search");
  const searchPanel = document.querySelector("#header-search-panel");
  const productSearch = document.querySelector("#product-search");
  const catalogSearch = document.querySelector("#catalog-search");
  const catalogMaterial = document.querySelector("#catalog-material");
  const catalogAvailability = document.querySelector("#catalog-availability");
  const catalogPriceMin = document.querySelector("#catalog-price-min");
  const catalogPriceMax = document.querySelector("#catalog-price-max");
  const catalogSort = document.querySelector("#catalog-sort");
  const catalogClearFilters = document.querySelector("#catalog-clear-filters");
  const catalogResultsCount = document.querySelector("#catalog-results-count");
  const closeSearch = document.querySelector("#close-search");
  const headerToolMessage = document.querySelector("#header-tool-message");
  const heroMedia = document.querySelector(".hero-media");
  const heroImages = [...(heroMedia?.querySelectorAll(".hero-slide") || [])];
  let activeHeroImage = heroImages[0];
  let nextHeroImage = heroImages[1];
  const catalogGrid = document.querySelector("#catalog-grid");
  const shopRecommendations = document.querySelector("#shop-recommendations");
  const shopRecommendationsGrid = document.querySelector("#shop-recommendations-grid");
  const catalogState = document.querySelector("#catalog-state");
  const catalogEmpty = document.querySelector("#catalog-empty");
  const catalogMessage = document.querySelector("#catalog-message");
  const catalogEmptyCopy = document.querySelector("#catalog-empty-copy");
  const productDialog = document.querySelector("#product-dialog");
  const productDetailContent = document.querySelector("#product-detail-content");
  const productPageContent = document.querySelector("#product-page-content");
  const productPageState = document.querySelector("#product-page-state");
  const isProductPage = document.querySelector(".site-header")?.dataset.page === "product";
  const reviewsGrid = document.querySelector("#reviews-grid");
  const reviewsEmpty = document.querySelector("#reviews-empty");
  const reviewsSection = document.querySelector("#customer-reviews");
  const reviewsControls = document.querySelector(".review-controls");
  const reviewsPrevious = document.querySelector("#reviews-previous");
  const reviewsNext = document.querySelector("#reviews-next");
  const reviewsPageStatus = document.querySelector("#reviews-page-status");
  let selectedMarket = marketSelect.value;
  let language = "en";
  let products = [];
  let activeProduct = null;
  let activeVariantId = null;
  let activeImageIndex = 0;
  let pageProduct = null;
  let pageVariantId = null;
  let pageImageIndex = 0;
  let pageQuantity = 1;
  let catalogueLoadFailed = false;
  let catalogueLoading = true;
  let pageScrollState = null;
  let showAllProducts = isShopPage;
  const initialSearchQuery = new URLSearchParams(window.location.search).get("search")?.trim() || "";
  if (isShopPage && initialSearchQuery) {
    productSearch.value = initialSearchQuery;
    if (catalogSearch) catalogSearch.value = initialSearchQuery;
    showAllProducts = true;
  }
  const wishlistQueryActive = new URLSearchParams(window.location.search).get("wishlist") === "1";
  let showWishlistOnly = isShopPage && wishlistQueryActive;
  let revealObserver = null;
  let headerMessageTimer = null;
  let reviewPage = 0;
  let reviewPageCount = 0;
  let reviewAutoTimer = null;
  let reviewTrack = null;
  let reviewPointerPaused = false;
  let reviewFocusPaused = false;
  const wishlistedProductIds = new Set(readWishlist());

  function createHeaderChoiceDropdown(select, id, labels, onChoose) {
    if (!select) return null;
    const wrapper = document.createElement("div");
    wrapper.className = "header-choice-dropdown";
    wrapper.id = id;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "header-choice-toggle";
    toggle.setAttribute("aria-haspopup", "menu");
    toggle.setAttribute("aria-expanded", "false");
    const current = document.createElement("span");
    const arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    arrow.setAttribute("viewBox", "0 0 16 16");
    arrow.setAttribute("aria-hidden", "true");
    const arrowPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    arrowPath.setAttribute("d", "m4 6 4 4 4-4");
    arrow.append(arrowPath);
    toggle.append(current, arrow);
    const menu = document.createElement("div");
    menu.className = "header-choice-menu";
    menu.setAttribute("role", "menu");
    const optionButtons = [...select.options].map((option) => {
      const item = document.createElement("button");
      item.type = "button";
      item.setAttribute("role", "menuitemradio");
      item.dataset.value = option.value;
      item.textContent = option.textContent;
      item.addEventListener("click", () => {
        onChoose(option.value);
        close();
        toggle.focus();
      });
      menu.append(item);
      return item;
    });
    select.parentNode.insertBefore(wrapper, select);
    wrapper.append(toggle, menu, select);
    select.hidden = true;
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    function close() {
      wrapper.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    function open() {
      wrapper.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
    }

    toggle.addEventListener("click", () => {
      const pointerHovering = window.matchMedia("(hover: hover) and (pointer: fine)").matches
        && wrapper.matches(":hover");
      if (pointerHovering || !wrapper.classList.contains("is-open")) open();
      else close();
    });
    wrapper.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") open();
    });
    wrapper.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") close();
    });
    wrapper.addEventListener("focusout", (event) => {
      if (!wrapper.contains(event.relatedTarget)) close();
    });
    menu.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const index = optionButtons.indexOf(document.activeElement);
      const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? optionButtons.length - 1
        : (index + (event.key === "ArrowDown" ? 1 : -1) + optionButtons.length) % optionButtons.length;
      optionButtons[nextIndex]?.focus();
    });
    document.addEventListener("pointerdown", (event) => {
      if (!wrapper.contains(event.target)) close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !wrapper.classList.contains("is-open")) return;
      close();
      toggle.focus();
    });

    return {
      close,
      refresh(activeLanguage) {
        const selected = select.options[select.selectedIndex];
        current.textContent = selected?.textContent || "";
        toggle.setAttribute("aria-label", `${labels[activeLanguage]}: ${current.textContent}`);
        menu.setAttribute("aria-label", labels[activeLanguage]);
        optionButtons.forEach((item) => item.setAttribute("aria-checked", String(item.dataset.value === select.value)));
      },
    };
  }

  // Keep this list empty until genuine customer ratings are supplied and approved for display.
  // Each entry represents one genuine rating; no reviewer identity, comment, or purchase status is assumed.
  const customerReviews = [];
  const sampleReviews = [
    { productId: "aether-voyager-backpack", reviewer: { en: "Amina K.", sw: "Amina K." }, rating: 5, quote: { en: "I can keep my everyday things in separate compartments.", sw: "Naweza kupanga vitu vyangu vya kila siku kwenye sehemu tofauti." } },
    { productId: "aether-gravel-backpack", reviewer: { en: "Brian M.", sw: "Brian M." }, rating: 4, quote: { en: "The front bungee section is useful for a few extra items.", sw: "Sehemu ya mbele yenye kamba inanisaidia kubeba vitu vichache vya ziada." } },
    { productId: "aether-cross-body-bag", reviewer: { en: "Fatuma S.", sw: "Fatuma S." }, rating: 5, quote: { en: "The front flap and laptop compartment suit my commute.", sw: "Flap ya mbele na sehemu ya laptop vinafaa kwa safari yangu ya kazini." } },
    { productId: "aether-heritage-travel-duffel-bag", reviewer: { en: "David O.", sw: "David O." }, rating: 4, quote: { en: "The Small size gives me room for a short trip.", sw: "Ukubwa wa Small una nafasi ya kutosha kwa safari fupi." } },
    { productId: "aether-tote-bags", reviewer: { en: "Njeri W.", sw: "Njeri W." }, rating: 5, quote: { en: "The tote and included purse make a useful pair.", sw: "Tote na purse inayoambatana nayo ni jozi yenye matumizi." } },
    { productId: "aether-vintage-backpack", reviewer: { en: "Ali R.", sw: "Ali R." }, rating: 5, quote: { en: "I like the textured finish and front pocket details.", sw: "Ninapenda muundo wake wenye texture na maelezo ya mifuko ya mbele." } },
    { productId: "aether-heritage-sling-bag", reviewer: { en: "Grace A.", sw: "Grace A." }, rating: 4, quote: { en: "The adjustable strap makes it easy to carry.", sw: "Kamba inayorekebishika hurahisisha kubeba begi hili." } },
    { productId: "aether-voyager-backpack", reviewer: { en: "Daniel T.", sw: "Daniel T." }, rating: 4, quote: { en: "The padded compartment fits my 13-inch laptop.", sw: "Sehemu yenye padding inatoshea laptop yangu ya inchi 13." } },
  ];

  if (isShopPage && categoryList) categoryList.hidden = false;

  const requestedCategory = new URLSearchParams(window.location.search).get("category");
  const requestedCategoryButton = categoryButtons.find((button) => button.dataset.category === requestedCategory);
  if (isShopPage && requestedCategoryButton) {
    categoryButtons.forEach((button) => {
      const selected = button === requestedCategoryButton;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  // Feature one currently listed product from each category requested for the homepage.
  const featuredProductIds = [
    "aether-voyager-backpack",
    "aether-heritage-sling-bag",
    "aether-tote-bags",
    "aether-cross-body-bag",
  ];

  // Supplied model photos rotate in a shuffled cycle and open their matching catalogue variant.
  const heroSlides = [
    { src: "Assets/hero-model-1.jpg", productId: "aether-tote-bags", variantId: "aether-tote-chocolate-dust-brown", alt: { en: "A smiling woman seated beside a Chocolate/Dust Brown Tote.", sw: "Mwanamke mwenye tabasamu ameketi kando ya begi la tote la Chocolate/Dust Brown." } },
    { src: "Assets/hero-model-2.jpeg", productId: "aether-heritage-sling-bag", variantId: "aether-heritage-sling-bag-brown", alt: { en: "A man wearing the brown Heritage Leather Sling Bag.", sw: "Mwanaume akiwa amevaa Heritage Leather Sling Bag ya kahawia." } },
    { src: "Assets/hero-model-3.jpeg", productId: "aether-heritage-sling-bag", variantId: "aether-heritage-sling-bag-brown", alt: { en: "A man wearing the brown Heritage Leather Sling Bag outdoors.", sw: "Mwanaume akiwa amevaa Heritage Leather Sling Bag ya kahawia akiwa nje." } },
    { src: "Assets/hero-model-4.jpeg", productId: "aether-tote-bags", variantId: "aether-tote-chocolate-dust-brown", alt: { en: "A smiling woman carrying a Chocolate/Dust Brown Tote.", sw: "Mwanamke mwenye tabasamu amebeba begi la tote la Chocolate/Dust Brown." } },
    { src: "Assets/hero-model-5.jpeg", productId: "aether-tote-bags", variantId: "aether-tote-black-white-african-hut", alt: { en: "A woman carrying the Black/White African Hut Tote.", sw: "Mwanamke amebeba begi la tote la Black/White African Hut." } },
    { src: "Assets/hero-model-6.jpeg", productId: "aether-tote-bags", variantId: "aether-tote-chocolate-dust-brown", alt: { en: "A woman carrying a Chocolate/Dust Brown Tote.", sw: "Mwanamke amebeba begi la tote la Chocolate/Dust Brown." } },
    { src: "Assets/hero-model-7.jpeg", productId: "aether-vintage-backpack", variantId: "aether-vintage-backpack-grey", alt: { en: "A man seated beside the Grey Vintage Backpack.", sw: "Mwanaume ameketi kando ya Vintage Backpack ya rangi ya kijivu." } },
  ];
  let currentHeroSlideIndex = 0;
  let heroShuffleBag = [];

  // Market codes connect display copy and currency labels to the matching catalogue prices.
  const markets = {
    KE: { currency: "KES", label: "KSh", en: "Kenya", sw: "Kenya" },
    UG: { currency: "UGX", label: "UGX", en: "Uganda", sw: "Uganda" },
    TZ: { currency: "TZS", label: "TSh", en: "Tanzania", sw: "Tanzania" },
  };
  const shippingThresholds = { KE: 15000, UG: 420000, TZ: 330000 };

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

  function readWishlist() {
    try {
      const savedIds = JSON.parse(localStorage.getItem("aether-wishlist") || "[]");
      return Array.isArray(savedIds) ? savedIds.filter(isText) : [];
    } catch {
      return [];
    }
  }

  function saveWishlist() {
    try {
      localStorage.setItem("aether-wishlist", JSON.stringify([...wishlistedProductIds]));
    } catch {
      // The wishlist remains usable in memory when browser storage is unavailable.
    }
  }

  // The browser cart stores only product, variant and quantity; prices always come from the current catalogue.
  function readCart() {
    try {
      const entries = JSON.parse(localStorage.getItem("aether-cart") || "[]");
      return Array.isArray(entries) ? entries.filter((entry) => isText(entry?.productId)
        && isText(entry?.variantId) && Number.isInteger(entry?.quantity) && entry.quantity > 0) : [];
    } catch {
      return [];
    }
  }

  function updateHeaderCartCount() {
    if (!headerCartCount) return;
    const count = readCart().reduce((total, entry) => total + entry.quantity, 0);
    headerCartCount.textContent = count > 99 ? "99+" : String(count);
    headerCartCount.hidden = count === 0;
    headerCart?.setAttribute("aria-label", language === "en"
      ? `Cart${count ? `, ${count} items` : ""}`
      : `Kikapu${count ? `, bidhaa ${count}` : ""}`);
  }

  function addVariantToCart(product, variant, quantity = 1) {
    if (!isPublishable(product) || !variant || !isVerifiedStock(variant.stock) || variant.stock.quantity < 1) {
      notifyHeaderTool(language === "en" ? "This option is currently out of stock." : "Chaguo hili halipo kwa sasa.");
      return false;
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      notifyHeaderTool(language === "en" ? "Choose a valid quantity." : "Chagua idadi sahihi.");
      return false;
    }
    if (!Number.isFinite(priceFor(product, variant))) {
      notifyHeaderTool(language === "en" ? "This item has no approved price for the selected market." : "Bidhaa hii haina bei iliyoidhinishwa kwa soko lililochaguliwa.");
      return false;
    }
    const cart = readCart();
    const existing = cart.find((entry) => entry.productId === product.id && entry.variantId === variant.id);
    if ((existing?.quantity || 0) + quantity > variant.stock.quantity) {
      notifyHeaderTool(language === "en" ? "Your cart already contains all currently recorded units of this option." : "Kikapu chako tayari kina idadi yote iliyorekodiwa ya chaguo hili.");
      return false;
    }
    if (existing) existing.quantity += quantity;
    else cart.push({ productId: product.id, variantId: variant.id, quantity });
    try {
      localStorage.setItem("aether-cart", JSON.stringify(cart));
    } catch {
      notifyHeaderTool(language === "en" ? "Cart storage is unavailable in this browser. Your item was not added." : "Hifadhi ya kikapu haipatikani kwenye kivinjari hiki. Bidhaa haijaongezwa.");
      return false;
    }
    updateHeaderCartCount();
    notifyHeaderTool(language === "en" ? `${localized(product.name)} added to your cart. Stock is not reserved.` : `${localized(product.name)} limeongezwa kwenye kikapu. Hisa haijahifadhiwa.`);
    return true;
  }

  function animateCartButton(button) {
    if (!button) return;
    const originalText = button.textContent;
    button.classList.remove("is-cart-added");
    void button.offsetWidth;
    button.classList.add("is-cart-added");
    button.textContent = language === "en" ? "Added" : "Imeongezwa";
    window.setTimeout(() => {
      button.classList.remove("is-cart-added");
      button.textContent = originalText;
    }, 1000);
  }

  function addVariantWithFeedback(product, variant, button) {
    if (!addVariantToCart(product, variant)) return false;
    animateCartButton(button);
    return true;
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

  function updateShippingPromo() {
    const message = document.querySelector("[data-shipping-promo]");
    const market = markets[selectedMarket];
    if (!message || !market) return;
    const amount = new Intl.NumberFormat(language === "sw" ? "sw-KE" : "en-KE").format(shippingThresholds[selectedMarket]);
    message.textContent = language === "en"
      ? `Complimentary shipping on orders above ${market.label} ${amount}`
      : `Usafirishaji wa bure kwa oda zinazozidi ${market.label} ${amount}`;
  }

  function cardPrice(product) {
    const prices = currentMarketPrices(product);
    if (!prices.length) return "";
    const uniquePrices = [...new Set(prices)];
    const lowest = Math.min(...uniquePrices);
    const formatted = formatPrice(lowest);
    return uniquePrices.length > 1
      ? `${language === "en" ? "From" : "Kuanzia"} ${formatted}`
      : formatted;
  }

  function currentMarketPrices(product) {
    return verifiedVariants(product)
      .filter((variant) => variant.stock.quantity > 0)
      .map((variant) => priceFor(product, variant))
      .filter((amount) => Number.isFinite(amount));
  }

  function productMaterial(product) {
    const material = product.specifications?.find((item) => item.label?.en?.toLowerCase() === "material");
    return material?.value?.en || "";
  }

  function populateMaterialOptions() {
    if (!catalogMaterial) return;
    const selectedValue = catalogMaterial.value;
    const allOption = catalogMaterial.options[0];
    catalogMaterial.replaceChildren(allOption);
    const materials = [...new Set(products.map(productMaterial).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    for (const material of materials) {
      const option = document.createElement("option");
      option.value = material;
      const translation = products.map((product) => product.specifications?.find((item) => item.label?.en?.toLowerCase() === "material"
        && item.value?.en === material)?.value?.sw).find(Boolean) || material;
      option.dataset.en = material;
      option.dataset.sw = translation;
      option.textContent = language === "en" ? material : translation;
      catalogMaterial.append(option);
    }
    if (materials.includes(selectedValue)) catalogMaterial.value = selectedValue;
  }

  function stockLabel(variant) {
    if (!isVerifiedStock(variant.stock)) {
      return language === "en" ? "Availability being verified" : "Upatikanaji unathibitishwa";
    }
    if (variant.stock.quantity === 0) {
      return language === "en" ? "0 available · Out of stock" : "0 inapatikana · Imeisha";
    }
    return language === "en"
      ? `${variant.stock.quantity} available`
      : `${variant.stock.quantity} inapatikana`;
  }

  function reviewsFor(product) {
    return customerReviews.filter((review) => review.productId === product.id
      && Number.isFinite(review.rating) && review.rating >= 1 && review.rating <= 5);
  }

  function makeRatingStars(rating, label) {
    const stars = makeElement("span", "rating-stars", "★★★★★");
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", label);
    stars.style.setProperty("--rating-fill", `${(rating / 5) * 100}%`);
    return stars;
  }

  function renderProductRating(product) {
    const ratings = reviewsFor(product);
    const summary = makeElement("div", "product-rating-summary");
    // No rating line until a real review exists (owner decision, 18 December 2026).
    if (!ratings.length) {
      summary.hidden = true;
      return summary;
    }

    const average = ratings.reduce((total, review) => total + review.rating, 0) / ratings.length;
    const roundedAverage = Math.round(average * 10) / 10;
    const countLabel = language === "en"
      ? `${ratings.length} ${ratings.length === 1 ? "review" : "reviews"}`
      : `${ratings.length} ${ratings.length === 1 ? "maoni" : "maoni"}`;
    summary.append(
      makeRatingStars(average, language === "en" ? `Rated ${roundedAverage} out of 5` : `Imekadiriwa ${roundedAverage} kati ya 5`),
      makeElement("span", "rating-score", String(roundedAverage)),
      makeElement("span", "rating-count", `(${countLabel})`),
    );
    return summary;
  }

  // Returns null when the product has no real reviews: the section stays hidden until one exists
  // (owner decision, 18 December 2026). On the product page the heading sits directly under the h1.
  function renderProductReviews(product, standalone = false) {
    const actualReviews = reviewsFor(product);
    const reviews = actualReviews.slice(0, 8);
    if (!reviews.length) return null;
    const section = makeElement("section", "product-detail-section product-review-section");
    const heading = makeElement("div", "product-review-heading");
    heading.append(makeElement(standalone ? "h2" : "h3", "product-section-title", language === "en" ? "Customer reviews" : "Maoni ya wateja"));

    const list = makeElement("div", "product-review-list");
    const controls = makeElement("div", "product-review-controls");
    const previous = makeElement("button", "review-page-button", "←");
    previous.type = "button";
    previous.setAttribute("aria-label", language === "en" ? "Previous product reviews" : "Maoni yaliyotangulia ya bidhaa");
    const pageStatus = makeElement("span", "", "");
    const next = makeElement("button", "review-page-button", "→");
    next.type = "button";
    next.setAttribute("aria-label", language === "en" ? "Next product reviews" : "Maoni yanayofuata ya bidhaa");
    controls.append(previous, pageStatus, next);
    controls.hidden = reviews.length <= 4;
    heading.append(controls);

    let page = 0;
    const renderPage = () => {
      list.replaceChildren();
      reviews.slice(page * 4, page * 4 + 4).forEach((review) => {
        list.append(createReviewCard(review, products.find((item) => item.id === review.productId), false, "product"));
      });
      const pages = Math.ceil(reviews.length / 4);
      previous.disabled = page === 0;
      next.disabled = page >= pages - 1;
      pageStatus.textContent = language === "en" ? `${page + 1} of ${pages}` : `${page + 1} kati ya ${pages}`;
    };
    previous.addEventListener("click", () => {
      page = Math.max(0, page - 1);
      renderPage();
    });
    next.addEventListener("click", () => {
      page = Math.min(Math.ceil(reviews.length / 4) - 1, page + 1);
      renderPage();
    });
    section.append(heading, list);
    renderPage();
    return section;
  }

  function createReviewCard(review, product, isSample, surface) {
    const card = makeElement("article", surface === "product" ? "product-review-item" : "review-card");
    const name = localized(review.reviewer) || (language === "en" ? "Customer" : "Mteja");
    const quote = localized(review.quote) || (language === "en" ? "No written comment was supplied." : "Hakuna maoni yaliyoandikwa yaliyotolewa.");
    const ratingLabel = language === "en" ? `${review.rating} out of 5 stars` : `${review.rating} kati ya nyota 5`;
    if (isSample) card.append(makeElement("span", "review-preview-tag", language === "en" ? "Fictional sample" : "Mfano uliobuniwa"));
    const ratingLine = makeElement("div", "review-rating-line");
    ratingLine.append(makeRatingStars(review.rating, ratingLabel), makeElement("span", "review-rating-value", `${review.rating} / 5`));
    card.append(
      makeElement("blockquote", "review-quote", `“${quote}”`),
      ratingLine,
    );
    const footer = makeElement("div", "review-card-footer");
    footer.append(
      makeElement("span", "reviewer-name", name),
      makeElement("span", "review-product-name", localized(product?.name)),
    );
    card.append(footer);
    return card;
  }

  const recommendationCategoryPreferences = {
      backpacks: ["backpacks", "crossbody", "sling", "wallets", "travel"],
      travel: ["travel", "backpacks", "crossbody"],
      crossbody: ["crossbody", "sling", "backpacks"],
      sling: ["sling", "crossbody", "backpacks"],
      totes: ["totes", "wallets", "handbags", "crossbody"],
      handbags: ["handbags", "purses", "totes", "wallets"],
      purses: ["purses", "handbags", "totes", "wallets"],
      wallets: ["wallets", "purses", "handbags", "backpacks"],
      caps: ["caps", "backpacks", "totes"],
  };

  function recommendationKeywords(product) {
    const ignored = new Set(["a", "an", "and", "are", "as", "at", "by", "for", "from", "in", "into", "is", "it", "its", "of", "on", "or", "the", "to", "with", "your", "you", "bag", "bags", "made", "designed", "everyday", "Æther", "Stitches"]);
    const text = [product.name?.en, product.description?.en, product.category, productMaterial(product)].filter(Boolean).join(" ");
    return new Set(text.toLocaleLowerCase().match(/[a-z0-9]+/g)?.filter((word) => word.length > 2 && !ignored.has(word)) || []);
  }

  function isRecommendationAvailable(product) {
    return visibleProducts("all").some((item) => item.id === product.id)
      && currentMarketPrices(product).length > 0
      && verifiedVariants(product).some((variant) => variant.stock.quantity > 0 && Number.isFinite(priceFor(product, variant)));
  }

  function getRecommendations(product, excludedIds = new Set(), limit = 4) {
    if (!product) return [];
    const categoryPreferences = recommendationCategoryPreferences[product.category] || [product.category];
    const sourceMaterial = productMaterial(product).trim().toLocaleLowerCase();
    const sourceKeywords = recommendationKeywords(product);
    const recentlyViewedIds = new Set(readRecentlyViewed());
    const candidates = visibleProducts("all").filter((candidate) => candidate.id !== product.id
      && !excludedIds.has(candidate.id) && isRecommendationAvailable(candidate));
    const ranked = candidates.map((candidate, index) => {
      const candidateKeywords = recommendationKeywords(candidate);
      const sharedKeywords = [...sourceKeywords].filter((word) => candidateKeywords.has(word)).length;
      const sameMaterial = sourceMaterial && productMaterial(candidate).trim().toLocaleLowerCase() === sourceMaterial;
      const categoryIndex = categoryPreferences.indexOf(candidate.category);
      const score = (candidate.category === product.category ? 10 : 0)
        + (categoryIndex > 0 ? Math.max(2, 6 - categoryIndex) : 0)
        + (sameMaterial ? 4 : 0)
        + Math.min(sharedKeywords, 4)
        + (recentlyViewedIds.has(candidate.id) ? 3 : 0);
      return { candidate, score, index };
    }).filter((item) => item.score > 0);
    const ordered = [];
    const categoryCounts = new Map();
    while (ranked.length && ordered.length < limit) {
      ranked.sort((first, second) => {
        const firstCount = categoryCounts.get(first.candidate.category) || 0;
        const secondCount = categoryCounts.get(second.candidate.category) || 0;
        const firstScore = first.score - firstCount * 5;
        const secondScore = second.score - secondCount * 5;
        return secondScore - firstScore || first.index - second.index;
      });
      const next = ranked.shift().candidate;
      ordered.push(next);
      categoryCounts.set(next.category, (categoryCounts.get(next.category) || 0) + 1);
    }
    const featuredFallbacks = featuredProductIds
      .map((id) => candidates.find((candidate) => candidate.id === id))
      .filter(Boolean);
    const fallbackPool = [...featuredFallbacks, ...candidates];
    return [...ordered, ...fallbackPool]
      .filter((candidate, index, all) => all.findIndex((item) => item.id === candidate.id) === index)
      .slice(0, limit);
  }

  function renderRelatedProducts(product, standalone = false) {
    const related = getRecommendations(product, new Set(), standalone ? 4 : 3);
    const section = makeElement("section", "product-detail-section related-products-section");
    section.dataset.productIds = JSON.stringify(related.map((candidate) => candidate.id));
    section.append(makeElement("h2", "product-section-title", language === "en" ? "You Might Also Like" : "Unaweza pia kupenda"));
    section.append(makeElement("p", "related-products-intro", language === "en"
      ? "Discover more pieces selected with you in mind."
      : "Gundua bidhaa nyingine zilizochaguliwa kwa ajili yako."));
    const grid = makeElement("div", "product-grid related-products-grid");
    related.forEach((candidate) => grid.append(createProductCard(candidate)));
    if (related.length) section.append(grid);
    return section;
  }

  function renderShopRecommendations(listings = []) {
    if (!shopRecommendations || !shopRecommendationsGrid) return;
    shopRecommendationsGrid.querySelectorAll(".scroll-reveal").forEach((element) => revealObserver?.unobserve(element));
    shopRecommendationsGrid.replaceChildren();
    const available = visibleProducts("all").filter(isRecommendationAvailable);
    const listedIds = new Set(listings.map((product) => product.id));
    if (showWishlistOnly || !available.length || available.every((product) => listedIds.has(product.id))) {
      shopRecommendations.hidden = true;
      return;
    }

    const recentAnchor = readRecentlyViewed()
      .map((id) => available.find((product) => product.id === id))
      .find(Boolean);
    const anchor = recentAnchor || listings.find((product) => isRecommendationAvailable(product));
    const recommendations = anchor
      ? getRecommendations(anchor, new Set([...listedIds, anchor.id]), 4)
      : featuredProductIds.map((id) => available.find((product) => product.id === id)).filter(Boolean).slice(0, 4);
    if (!recommendations.length) {
      shopRecommendations.hidden = true;
      return;
    }
    recommendations.forEach((product) => shopRecommendationsGrid.append(createProductCard(product)));
    shopRecommendations.hidden = false;
    observeScrollReveal([shopRecommendations], false);
    observeScrollReveal(shopRecommendationsGrid.querySelectorAll(".product-card"), true);
  }

  function renderReviewCarousel() {
    if (!reviewsGrid || !reviewsEmpty || !reviewsControls) return;
    const actualReviews = customerReviews
      .filter((review) => products.some((product) => product.id === review.productId)
        && Number.isFinite(review.rating) && review.rating >= 1 && review.rating <= 5)
      .slice(0, 8);
    const usingSamples = actualReviews.length === 0;
    const visibleReviews = products.length ? (usingSamples ? sampleReviews : actualReviews).slice(0, 8) : [];
    reviewPageCount = Math.ceil(visibleReviews.length / 4);
    reviewsGrid.replaceChildren();
    reviewsEmpty.hidden = true;
    reviewsControls.hidden = reviewPageCount <= 1;
    reviewTrack = makeElement("div", "review-track");
    for (let page = 0; page < reviewPageCount; page += 1) {
      const slide = makeElement("div", "review-slide");
      const pageItems = visibleReviews.slice(page * 4, page * 4 + 4);
      pageItems.forEach((review) => {
        const product = products.find((item) => item.id === review.productId);
        slide.append(createReviewCard(review, product, usingSamples, "home"));
      });
      reviewTrack.append(slide);
    }
    reviewsGrid.append(reviewTrack);
    reviewPage = 0;
    updateReviewCarouselPage();
    startReviewAutoScroll();
  }

  function updateReviewCarouselPage() {
    if (!reviewTrack || !reviewPageCount) return;
    reviewTrack.style.transform = `translateX(-${reviewPage * 100}%)`;
    [...reviewTrack.children].forEach((slide, index) => {
      slide.inert = index !== reviewPage;
      slide.setAttribute("aria-hidden", String(index !== reviewPage));
    });
    if (reviewsPrevious && reviewsNext && reviewsPageStatus) {
      reviewsPrevious.disabled = reviewPageCount <= 1;
      reviewsNext.disabled = reviewPageCount <= 1;
      reviewsPageStatus.textContent = language === "en"
        ? `${reviewPage + 1} of ${reviewPageCount}`
        : `${reviewPage + 1} kati ya ${reviewPageCount}`;
    }
  }

  function startReviewAutoScroll() {
    window.clearInterval(reviewAutoTimer);
    if (reviewPageCount <= 1 || reviewPointerPaused || reviewFocusPaused
      || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    reviewAutoTimer = window.setInterval(() => {
      reviewPage = (reviewPage + 1) % reviewPageCount;
      updateReviewCarouselPage();
    }, 6500);
  }

  function stopReviewAutoScroll() {
    window.clearInterval(reviewAutoTimer);
    reviewAutoTimer = null;
  }

  function variantSwatchColors(variant) {
    const label = variant?.label?.en?.toLowerCase() || "";
    if (label.includes("olive brown")) return ["#71553a"];
    if (label.includes("tan brown")) return ["#a87951"];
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
    return "";
  }

  function cardStockTotal(product) {
    if (!allVariantsVerified(product)) return "";
    const total = product.variants.reduce((sum, variant) => sum + variant.stock.quantity, 0);
    return language === "en" ? `${total} in stock` : `${total} zinapatikana`;
  }

  // Card badges come only from verified stock: sold out, or a low total across all options.
  const lowStockLimit = 3;
  function cardStockBadge(product) {
    if (!allVariantsVerified(product)) return null;
    const total = product.variants.reduce((sum, variant) => sum + variant.stock.quantity, 0);
    if (total === 0) return { className: "is-sold-out", text: language === "en" ? "Sold out" : "Imeisha" };
    if (total > lowStockLimit) return null;
    return {
      className: "is-low-stock",
      text: language === "en" ? `Only ${total} left` : (total === 1 ? "Imebaki 1 tu" : `Zimebaki ${total} tu`),
    };
  }

  function bagCountLabel(count) {
    if (language === "en") return `${count} ${count === 1 ? "bag" : "bags"}`;
    return count === 1 ? "Begi 1" : `Mifuko ${count}`;
  }

  // Homepage category tiles show live counts; other bag types with products appear as links below.
  function renderHomeCategories() {
    const countElements = [...document.querySelectorAll("[data-category-count]")];
    const moreCategories = document.querySelector("#home-category-more");
    if ((!countElements.length && !moreCategories) || catalogueLoading) return;
    countElements.forEach((element) => {
      const count = visibleProducts(element.dataset.categoryCount).length;
      element.textContent = count ? bagCountLabel(count) : "";
      const card = element.closest(".home-category-card");
      if (card) card.hidden = count === 0;
    });
    if (!moreCategories) return;
    const tileCategories = new Set(countElements.map((element) => element.dataset.categoryCount));
    const others = Object.keys(categoryLabels)
      .filter((category) => category !== "all" && !tileCategories.has(category))
      .map((category) => [category, visibleProducts(category).length])
      .filter(([, count]) => count > 0);
    moreCategories.replaceChildren();
    others.forEach(([category, count]) => {
      const link = makeElement("a", "", capitalize(categoryLabels[category][language]));
      link.href = `shop.html?category=${encodeURIComponent(category)}`;
      const countLabel = makeElement("span", "", String(count));
      countLabel.setAttribute("aria-label", bagCountLabel(count));
      link.append(countLabel);
      moreCategories.append(link);
    });
    moreCategories.hidden = others.length === 0;
  }

  // Order value for the complimentary-shipping note: other cart lines plus this selection.
  function orderTotalWithSelection(product, variant, quantity) {
    let total = 0;
    let cartQuantityForSelection = 0;
    for (const entry of readCart()) {
      if (entry.productId === product.id && entry.variantId === variant.id) {
        cartQuantityForSelection = entry.quantity;
        continue;
      }
      const cartProduct = products.find((item) => item.id === entry.productId);
      const cartVariant = cartProduct?.variants.find((item) => item.id === entry.variantId);
      const linePrice = cartProduct && cartVariant ? priceFor(cartProduct, cartVariant) : null;
      if (Number.isFinite(linePrice)) total += linePrice * entry.quantity;
    }
    return total + priceFor(product, variant) * Math.max(quantity, cartQuantityForSelection);
  }

  function complimentaryShippingNote(product, variant, quantity) {
    const threshold = shippingThresholds[selectedMarket];
    const thresholdText = formatPrice(threshold);
    if (!variant || !Number.isFinite(priceFor(product, variant))) {
      return language === "en"
        ? `Orders above ${thresholdText} qualify for complimentary shipping.`
        : `Oda zinazozidi ${thresholdText} hupata usafirishaji wa bure.`;
    }
    const total = orderTotalWithSelection(product, variant, quantity);
    if (total > threshold) {
      return language === "en"
        ? `Your order with this bag comes to ${formatPrice(total)}, so it qualifies for complimentary shipping. We'll confirm delivery details with you.`
        : `Oda yako pamoja na begi hili ni ${formatPrice(total)}, hivyo inastahili usafirishaji wa bure. Tutathibitisha maelezo ya usafirishaji nawe.`;
    }
    return language === "en"
      ? `Orders above ${thresholdText} qualify for complimentary shipping. Your order with this bag comes to ${formatPrice(total)}; below that, delivery is charged by destination.`
      : `Oda zinazozidi ${thresholdText} hupata usafirishaji wa bure. Oda yako pamoja na begi hili ni ${formatPrice(total)}; chini ya kiwango hicho, gharama ya usafirishaji hutegemea unakopelekewa.`;
  }

  function productImage(product, imageIndex = 0, className = "") {
    return makeImage(product.images[imageIndex], language, className);
  }

  // Use another image of the displayed variant when available, never a different colour/design.
  function alternateProductImage(product) {
    const primaryImage = product.images[0];
    const matchingVariant = product.variants.find((variant) => Array.isArray(variant.images)
      && variant.images.some((image) => image.src === primaryImage.src));
    if (matchingVariant?.images.length > 1) {
      return matchingVariant.images.find((image) => image.src !== primaryImage.src);
    }

    // The African Hut Tote has one catalogue image; hero 5 shows that same confirmed design.
    if (product.id === "aether-tote-bags") {
      const lifestyleView = heroSlides.find((slide) => slide.variantId === "aether-tote-black-white-african-hut");
      if (lifestyleView) return { src: lifestyleView.src, alt: lifestyleView.alt };
    }

    return matchingVariant ? null : product.images[1] || null;
  }

  function makeImage(imageRecord, selectedLanguage, className = "") {
    const image = makeElement("img", className);
    image.alt = imageRecord.alt[selectedLanguage] || "";
    image.loading = "lazy";
    image.classList.add("is-image-loading");
    image.onload = () => image.classList.remove("is-image-loading");
    image.onerror = () => {
      image.classList.remove("is-image-loading");
      image.classList.add("image-unavailable");
    };
    image.src = imageRecord.src;
    if (image.complete && image.naturalWidth > 0) image.classList.remove("is-image-loading");
    return image;
  }

  // Rebuild the visible cards after a market, language, or category change.
  function renderCatalogue(category = selectedCategory()) {
    catalogGrid.querySelectorAll(".scroll-reveal").forEach((element) => revealObserver?.unobserve(element));
    catalogGrid.replaceChildren();
    if (catalogueLoading) {
      if (shopRecommendations) shopRecommendations.hidden = true;
      renderCatalogueSkeletons();
      return;
    }
    catalogGrid.setAttribute("aria-busy", "false");
    const searchTerm = (catalogSearch?.value.trim() || productSearch.value.trim()).toLocaleLowerCase();
    let availableListings = visibleProducts(category);
    if (showWishlistOnly) {
      availableListings = availableListings.filter((product) => wishlistedProductIds.has(product.id));
    }
    if (searchTerm) {
      availableListings = availableListings.filter((product) => {
        const searchableText = [
          ...Object.values(product.name || {}),
          ...Object.values(product.description || {}),
          ...product.variants.flatMap((variant) => Object.values(variant.label || {})),
          product.category,
        ].join(" ").toLocaleLowerCase();
        return searchableText.includes(searchTerm);
      });
    }
    const materialFilter = catalogMaterial?.value || "";
    if (materialFilter) availableListings = availableListings.filter((product) => productMaterial(product) === materialFilter);
    const availabilityFilter = catalogAvailability?.value || "all";
    if (availabilityFilter === "available") {
      availableListings = availableListings.filter((product) => verifiedVariants(product).some((variant) => variant.stock.quantity > 0));
    } else if (availabilityFilter === "unavailable") {
      availableListings = availableListings.filter((product) => allVariantsVerified(product)
        && product.variants.every((variant) => variant.stock.quantity === 0));
    }
    const minimumValue = catalogPriceMin?.value;
    const maximumValue = catalogPriceMax?.value;
    const minimum = minimumValue === undefined || minimumValue === "" ? null : Number(minimumValue);
    const maximum = maximumValue === undefined || maximumValue === "" ? null : Number(maximumValue);
    if (minimum !== null || maximum !== null) {
      availableListings = availableListings.filter((product) => {
        const prices = currentMarketPrices(product);
        if (!prices.length) return false;
        const lowest = Math.min(...prices);
        const highest = Math.max(...prices);
        return (minimum === null || highest >= minimum) && (maximum === null || lowest <= maximum);
      });
    }
    const sortMode = catalogSort?.value || "featured";
    if (sortMode === "name") {
      availableListings.sort((a, b) => localized(a.name).localeCompare(localized(b.name), language));
    } else if (sortMode === "price-asc" || sortMode === "price-desc") {
      const direction = sortMode === "price-asc" ? 1 : -1;
      availableListings.sort((a, b) => {
        const first = currentMarketPrices(a);
        const second = currentMarketPrices(b);
        const firstPrice = first.length ? Math.min(...first) : Number.POSITIVE_INFINITY;
        const secondPrice = second.length ? Math.min(...second) : Number.POSITIVE_INFINITY;
        return (firstPrice - secondPrice) * direction;
      });
    }
    const listings = showAllProducts || showWishlistOnly || searchTerm
      ? availableListings
      : featuredProductIds.map((id) => availableListings.find((product) => product.id === id)).filter(Boolean);
    renderShopRecommendations(listings);
    const listingCount = listings.length;
    if (catalogResultsCount) catalogResultsCount.textContent = language === "en"
      ? `${listingCount} ${listingCount === 1 ? "bag" : "bags"}`
      : `${listingCount} ${listingCount === 1 ? "begi" : "mifuko"}`;
    catalogEmpty.hidden = listingCount > 0;
    catalogGrid.hidden = listingCount === 0;
    catalogState.hidden = listingCount > 0;

    if (!listingCount) {
      const title = catalogueLoadFailed
        ? (language === "en" ? "We couldn't load the bags just now." : "Mifuko haikuweza kupakiwa kwa sasa.")
        : showWishlistOnly
          ? (language === "en" ? "Your wishlist is empty." : "Orodha yako ya vipendwa haina bidhaa.")
          : searchTerm
            ? (language === "en" ? "No bags match that search." : "Hakuna mifuko inayolingana na utafutaji huo.")
        : category !== "all" && products.some(isPublishable)
          ? (language === "en" ? `No ${categoryLabels[category]?.en || "bags"} to show yet.` : `Hakuna ${categoryLabels[category]?.sw || "mifuko"} ya kuonyesha kwa sasa.`)
          : (language === "en" ? "No bags to show here yet." : "Hakuna mifuko ya kuonyesha hapa kwa sasa.");
      const copy = catalogueLoadFailed
        ? (language === "en" ? "Refresh the page to try again." : "Pakia upya ukurasa ujaribu tena.")
        : showWishlistOnly
          ? (language === "en" ? "Tap the heart on a bag to save it here." : "Gusa alama ya moyo kwenye begi ili ulihifadhi hapa.")
          : searchTerm
            ? (language === "en" ? "Try another bag name or search term." : "Jaribu jina jingine la begi au neno tofauti la utafutaji.")
        : (language === "en" ? "Try another category or check back later." : "Jaribu aina nyingine ya begi au tembelea tena baadaye.");
      setText(catalogMessage, title);
      setText(catalogEmptyCopy, copy);
      setText(catalogState, title);
      return;
    }

    setText(catalogState, "");
    for (const product of listings) catalogGrid.append(createProductCard(product));
    observeScrollReveal(catalogGrid.querySelectorAll(".product-card"), true);
  }

  function renderCatalogueSkeletons() {
    catalogGrid.hidden = false;
    catalogGrid.setAttribute("aria-busy", "true");
    catalogEmpty.hidden = true;
    catalogState.hidden = false;
    setText(catalogState, language === "en" ? "Loading bags…" : "Inapakia mifuko…");
    const count = isShopPage ? 8 : 4;
    for (let index = 0; index < count; index += 1) {
      const card = makeElement("article", "product-card product-card-skeleton");
      card.setAttribute("aria-hidden", "true");
      const image = makeElement("div", "skeleton-block skeleton-media");
      const category = makeElement("span", "skeleton-block skeleton-category");
      const title = makeElement("span", "skeleton-block skeleton-title");
      const price = makeElement("span", "skeleton-block skeleton-price");
      const actions = makeElement("div", "product-card-actions");
      actions.append(makeElement("span", "skeleton-block skeleton-action"), makeElement("span", "skeleton-block skeleton-action"));
      card.append(image, category, title, price, actions);
      catalogGrid.append(card);
    }
  }

  // Observe meaningful page sections and newly rendered cards without a scroll listener.
  function initializeScrollReveal() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.18,
      rootMargin: "0px 0px -24px 0px",
    });

    observeScrollReveal(document.querySelectorAll(
      ".hero-copy, .hero-media, .service-item, .market-notice, .shop-section > .section-heading, "
      + ".custom-section > *, .materials-section > *, .story-section > *, .care-band > *, "
      + ".collab-section > *, .contact-section > *, .site-footer > *",
    ));
  }

  // Shuffle each complete cycle, swapping its first item when it would repeat the current image.
  function startHeroSlideshow() {
    if (!heroMedia || heroImages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.setInterval(() => {
      if (document.hidden) return;
      if (!heroShuffleBag.length) {
        heroShuffleBag = heroSlides.map((_, index) => index);
        for (let index = heroShuffleBag.length - 1; index > 0; index--) {
          const randomIndex = Math.floor(Math.random() * (index + 1));
          [heroShuffleBag[index], heroShuffleBag[randomIndex]] = [heroShuffleBag[randomIndex], heroShuffleBag[index]];
        }
        if (heroShuffleBag[0] === currentHeroSlideIndex) {
          const swapIndex = 1 + Math.floor(Math.random() * (heroShuffleBag.length - 1));
          [heroShuffleBag[0], heroShuffleBag[swapIndex]] = [heroShuffleBag[swapIndex], heroShuffleBag[0]];
        }
      }
      transitionHeroImage(heroShuffleBag.shift());
    }, 4000);
  }

  function transitionHeroImage(slideIndex) {
    let transitionStarted = false;
    const incomingImage = nextHeroImage;
    const outgoingImage = activeHeroImage;
    const revealIncomingImage = () => {
      if (transitionStarted) return;
      transitionStarted = true;
      currentHeroSlideIndex = slideIndex;
      requestAnimationFrame(() => {
        incomingImage.classList.remove("is-hidden");
        outgoingImage.classList.add("is-hidden");
      });
      updateHeroImageAlt();
      window.setTimeout(() => {
        activeHeroImage = incomingImage;
        nextHeroImage = outgoingImage;
        incomingImage.onload = null;
      }, 700);
    };

    incomingImage.onload = revealIncomingImage;
    incomingImage.src = heroSlides[slideIndex].src;
    if (incomingImage.complete && incomingImage.naturalWidth > 0) revealIncomingImage();
  }

  function updateHeroImageAlt() {
    const slide = heroSlides[currentHeroSlideIndex];
    const product = products.find((item) => item.id === slide.productId);
    const productName = product ? localized(product.name) : (language === "en" ? "product" : "bidhaa");
    heroMedia?.querySelector(".hero-product-link")?.setAttribute("aria-label", language === "en"
      ? `View ${productName} details. ${slide.alt.en}`
      : `Tazama maelezo ya ${productName}. ${slide.alt.sw}`);
  }

  // Keep one navigation link active for the linked section in the viewport's center band.
  function initializeActiveNavigation() {
    if (!("IntersectionObserver" in window)) return;
    const sectionsByLink = [...primaryNav.querySelectorAll('a[href^="#"]')]
      .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
      .filter(({ section }) => section);
    const visibleSections = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleSections.set(entry.target, entry.intersectionRatio);
        else visibleSections.delete(entry.target);
      });
      const activeSection = [...visibleSections.entries()]
        .sort((first, second) => second[1] - first[1])[0]?.[0];
      if (activeSection) setActiveNavigationLink(activeSection.id);
    }, {
      rootMargin: "-35% 0px -50% 0px",
      threshold: [0, .1, .25, .5, .75],
    });

    sectionsByLink.forEach(({ link, section }) => {
      observer.observe(section);
      link.addEventListener("click", () => setActiveNavigationLink(section.id));
    });
  }

  function setCurrentPageNavigation() {
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    primaryNav.querySelectorAll("a").forEach((link) => {
      const linkUrl = new URL(link.href, window.location.href);
      if (linkUrl.pathname.split("/").pop() === currentFile && linkUrl.search === window.location.search) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    const shopPageIsActive = currentFile === "shop.html" || currentFile === "custom-made.html" || currentFile === "product.html";
    if (shopPageIsActive) shopDropdownToggle?.setAttribute("aria-current", "page");
    else shopDropdownToggle?.removeAttribute("aria-current");
  }

  function setActiveNavigationLink(sectionId) {
    primaryNav.querySelectorAll('a[href^="#"]').forEach((link) => {
      if (link.getAttribute("href") === `#${sectionId}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function observeScrollReveal(elements, stagger = false) {
    if (!revealObserver) return;
    [...elements].forEach((element, index) => {
      element.classList.add("scroll-reveal");
      if (stagger) element.style.setProperty("--reveal-delay", `${Math.min(index * 80, 480)}ms`);
      revealObserver.observe(element);
    });
  }

  function createProductCard(product) {
    const card = makeElement("article", "product-card");
    const media = makeElement("div", "product-card-media");
    const openButton = makeElement("button", "product-card-image");
    openButton.type = "button";
    openButton.setAttribute("aria-label", language === "en"
      ? `View ${localized(product.name)} details`
      : `Tazama maelezo ya ${localized(product.name)}`);
    let primaryImage = productImage(product, 0, "product-card-image-primary");
    openButton.append(primaryImage);
    const alternateImage = alternateProductImage(product);
    let secondaryImage = null;
    if (alternateImage) {
      secondaryImage = makeImage(alternateImage, language, "product-card-image-secondary");
      openButton.append(secondaryImage);
    }
    openButton.addEventListener("click", () => openProduct(product.id));

    const wishlistButton = makeElement("button", "wishlist-toggle");
    wishlistButton.type = "button";
    wishlistButton.dataset.wishlistProductId = product.id;
    wishlistButton.setAttribute("aria-pressed", String(wishlistedProductIds.has(product.id)));
    updateWishlistButton(wishlistButton, product);
    const heartIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    heartIcon.setAttribute("viewBox", "0 0 24 24");
    heartIcon.setAttribute("fill", "none");
    heartIcon.setAttribute("stroke", "currentColor");
    heartIcon.setAttribute("stroke-width", "1.7");
    heartIcon.setAttribute("stroke-linecap", "round");
    heartIcon.setAttribute("stroke-linejoin", "round");
    heartIcon.setAttribute("aria-hidden", "true");
    const heartPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    heartPath.setAttribute("d", "M20.8 8.7c0 5.1-8.8 10.1-8.8 10.1S3.2 13.8 3.2 8.7a4.5 4.5 0 0 1 8.8-1.1 4.5 4.5 0 0 1 8.8 1.1Z");
    heartIcon.append(heartPath);
    wishlistButton.append(heartIcon);
    wishlistButton.addEventListener("click", () => toggleProductWishlist(product));
    media.append(openButton, wishlistButton);
    const stockBadge = cardStockBadge(product);
    if (stockBadge) media.append(makeElement("span", `product-card-badge ${stockBadge.className}`, stockBadge.text));

    const category = makeElement("p", "product-card-category", capitalize(categoryLabels[product.category][language]));
    const name = makeElement("h3", "product-card-name", localized(product.name));
    const price = makeElement("p", "product-card-price", cardPrice(product));
    const priceRow = makeElement("div", "product-card-price-row");
    if (price.textContent) priceRow.append(price);
    // A badge already states low or zero stock, so the plain stock line would only repeat it.
    const stockTotal = makeElement("p", "product-card-stock-total", stockBadge ? "" : cardStockTotal(product));
    if (stockTotal.textContent) priceRow.append(stockTotal);
    const availability = makeElement("p", "product-card-availability", stockBadge?.className === "is-sold-out" ? "" : availabilityLabel(product));
    const addToCartButton = makeElement("button", "product-card-cart", language === "en" ? "Add to cart" : "Ongeza kwenye kikapu");
    addToCartButton.type = "button";
    const availableVariants = verifiedVariants(product).filter((variant) => variant.stock.quantity > 0
      && Number.isFinite(priceFor(product, variant)));
    const selectableVariants = availableVariants.length ? availableVariants : product.variants.filter((variant) =>
      !isVerifiedStock(variant.stock) && Number.isFinite(priceFor(product, variant)));
    let selectedCardVariant = selectableVariants[0] || null;
    let cardVariantControl = null;
    let cardVariantLabel = null;
    if (selectableVariants.length > 1) {
      const swatchColors = selectableVariants.map(variantSwatchColors);
      const useColorSwatches = swatchColors.every((colors) => colors.length > 0);
      if (useColorSwatches) {
        const setCardVariantImages = (variant) => {
          if (!Array.isArray(variant?.images) || !variant.images.length) return;
          const nextPrimary = makeImage(variant.images[0], language, "product-card-image-primary");
          primaryImage.replaceWith(nextPrimary);
          primaryImage = nextPrimary;
          if (variant.images[1]) {
            const nextSecondary = makeImage(variant.images[1], language, "product-card-image-secondary");
            if (secondaryImage) secondaryImage.replaceWith(nextSecondary);
            else openButton.append(nextSecondary);
            secondaryImage = nextSecondary;
          } else if (secondaryImage) {
            secondaryImage.remove();
            secondaryImage = null;
          }
        };
        setCardVariantImages(selectedCardVariant);
        cardVariantLabel = makeElement("fieldset", "variant-swatch-fieldset product-card-variant-swatches");
        cardVariantLabel.append(makeElement("legend", "variant-label", language === "en" ? "Choose a colour" : "Chagua rangi"));
        const swatches = makeElement("div", "variant-swatches");
        const selectedName = makeElement("p", "variant-selected-name");
        const updateSelectedName = () => {
          const name = selectedCardVariant ? localized(selectedCardVariant.label) : "";
          selectedName.textContent = language === "en" ? `Selected colour: ${name}` : `Rangi iliyochaguliwa: ${name}`;
        };
        selectableVariants.forEach((variant, index) => {
          const inputId = `product-card-${product.id}-variant-${index}`;
          const label = makeElement("label", "variant-swatch-option");
          const input = makeElement("input", "variant-swatch-input");
          input.type = "radio";
          input.name = `product-card-${product.id}-variant`;
          input.id = inputId;
          input.value = variant.id;
          input.checked = variant.id === selectedCardVariant?.id;
          input.setAttribute("aria-label", `${localized(product.name)} — ${localized(variant.label)}`);
          const swatch = makeElement("span", "variant-swatch");
          swatch.setAttribute("aria-hidden", "true");
          swatch.style.background = swatchBackground(swatchColors[index]);
          label.htmlFor = input.id;
          label.append(input, swatch);
          input.addEventListener("change", () => {
            selectedCardVariant = selectableVariants.find((item) => item.id === input.value) || null;
            updateSelectedName();
            addToCartButton.disabled = !selectedCardVariant || !isVerifiedStock(selectedCardVariant.stock)
              || selectedCardVariant.stock.quantity < 1 || !Number.isFinite(priceFor(product, selectedCardVariant));
            // Follow explicit variant images; otherwise keep the family-level image.
            setCardVariantImages(selectedCardVariant);
          });
          swatches.append(label);
        });
        updateSelectedName();
        cardVariantLabel.append(swatches, selectedName);
      } else {
        // Non-colour choices, such as Duffel sizes, remain a native selector.
        cardVariantLabel = makeElement("label", "product-card-variant-label", language === "en" ? "Choose a size" : "Chagua ukubwa");
        cardVariantControl = makeElement("select", "product-card-variant-select");
        cardVariantControl.setAttribute("aria-label", language === "en" ? `Choose a size for ${localized(product.name)}` : `Chagua ukubwa wa ${localized(product.name)}`);
        for (const variant of selectableVariants) {
          const option = makeElement("option", "", localized(variant.label));
          option.value = variant.id;
          cardVariantControl.append(option);
        }
        cardVariantControl.addEventListener("change", () => {
          selectedCardVariant = selectableVariants.find((variant) => variant.id === cardVariantControl.value) || null;
          addToCartButton.disabled = !selectedCardVariant || !isVerifiedStock(selectedCardVariant.stock)
            || selectedCardVariant.stock.quantity < 1 || !Number.isFinite(priceFor(product, selectedCardVariant));
        });
        cardVariantLabel.append(cardVariantControl);
      }
    } else if (selectableVariants.length === 1 && product.variants.length > 1) {
      cardVariantLabel = makeElement("p", "product-card-variant-label", localized(selectableVariants[0].label));
    }
    addToCartButton.disabled = !selectedCardVariant || !isVerifiedStock(selectedCardVariant.stock)
      || selectedCardVariant.stock.quantity < 1 || !Number.isFinite(priceFor(product, selectedCardVariant));
    addToCartButton.title = language === "en" ? "Add the selected option to your cart." : "Ongeza chaguo lililochaguliwa kwenye kikapu.";
    addToCartButton.setAttribute("aria-label", (language === "en" ? "Add to cart " : "Ongeza kwenye kikapu ") + localized(product.name));
    addToCartButton.addEventListener("click", () => addVariantWithFeedback(product, selectedCardVariant, addToCartButton));
    const detailButton = makeElement("a", "product-card-link", language === "en" ? "View bag" : "Tazama begi");
    detailButton.href = `product.html?product=${encodeURIComponent(product.id)}`;

    const cardActions = makeElement("div", "product-card-actions");
    cardActions.append(addToCartButton, detailButton);
    const details = makeElement("div", "product-card-details");
    const variantSlot = makeElement("div", "product-card-variant-slot");
    if (cardVariantLabel) variantSlot.append(cardVariantLabel);
    details.append(category, name, priceRow, variantSlot, availability, cardActions);
    card.append(media, details);
    return card;
  }

  function updateWishlistButton(button, product) {
    const isWishlisted = wishlistedProductIds.has(product.id);
    button.classList.toggle("is-wishlisted", isWishlisted);
    button.setAttribute("aria-label", language === "en"
      ? `${isWishlisted ? "Remove" : "Save"} ${localized(product.name)} ${isWishlisted ? "from" : "to"} your wishlist`
      : `${isWishlisted ? "Ondoa" : "Ongeza"} ${localized(product.name)} kwenye orodha ya vipendwa`);
  }

  function toggleProductWishlist(product) {
    const isAdding = !wishlistedProductIds.has(product.id);
    if (!isAdding) wishlistedProductIds.delete(product.id);
    else wishlistedProductIds.add(product.id);
    saveWishlist();
    document.querySelectorAll("[data-wishlist-product-id]").forEach((button) => {
      if (button.dataset.wishlistProductId !== product.id) return;
      button.setAttribute("aria-pressed", String(wishlistedProductIds.has(product.id)));
      updateWishlistButton(button, product);
      if (isAdding) {
        button.classList.remove("is-wishlist-animated");
        void button.offsetWidth;
        button.classList.add("is-wishlist-animated");
        window.setTimeout(() => button.classList.remove("is-wishlist-animated"), 520);
      }
    });
    updateHeaderWishlistButton();
    if (showWishlistOnly && !wishlistedProductIds.has(product.id)) renderCatalogue();
  }

  // Keep the header wishlist action and its pressed state in sync with card toggles.
  function updateHeaderWishlistButton() {
    const savedCount = wishlistedProductIds.size;
    headerWishlist.setAttribute("aria-pressed", String(showWishlistOnly));
    headerWishlist.setAttribute("aria-label", language === "en"
      ? `${showWishlistOnly ? "Close" : "Open"} your wishlist${savedCount ? `, ${savedCount} saved` : ""}`
      : `${showWishlistOnly ? "Funga" : "Onyesha"} vipendwa${savedCount ? `, ${savedCount} vimehifadhiwa` : ""}`);
    if (headerWishlistCount) {
      headerWishlistCount.textContent = savedCount > 99 ? "99+" : String(savedCount);
      headerWishlistCount.hidden = savedCount === 0;
    }
  }

  function notifyHeaderTool(message) {
    headerToolMessage.textContent = message;
    headerToolMessage.hidden = false;
    window.clearTimeout(headerMessageTimer);
    headerMessageTimer = window.setTimeout(() => {
      headerToolMessage.hidden = true;
    }, 4200);
  }

  // Open one visible product, preferring the hero's mapped variant when provided.
  function openProduct(productId, preferredVariantId = null) {
    if (!isText(productId)) return;
    const matches = visibleProducts("all").filter((product) => product.id === productId);
    activeProduct = matches.length === 1 ? matches[0] : null;
    if (!activeProduct) return;
    const variants = activeProduct.variants;
    const availableVariants = variants.filter((variant) => isVerifiedStock(variant.stock)
      && variant.stock.quantity > 0 && Number.isFinite(priceFor(activeProduct, variant)));
    const preferredVariant = variants.find((variant) => variant.id === preferredVariantId);
    activeVariantId = (preferredVariant && availableVariants.includes(preferredVariant)
      ? preferredVariant : availableVariants[0])?.id || null;
    activeImageIndex = 0;
    renderProductDetail();
    if (!productDialog.open) {
      productDialog.showModal();
      lockPageScroll();
    } else {
      productDialog.querySelector("#product-dialog-title")?.focus();
    }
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

  // Build either the quick-view dialog or the full route from the same catalogue record.
  function renderProductDetail(standalone = false) {
    const product = standalone ? pageProduct : activeProduct;
    if (!product) return;
    const availableVariants = product.variants.filter((variant) => isVerifiedStock(variant.stock)
      && variant.stock.quantity > 0 && Number.isFinite(priceFor(product, variant)));
    const variants = availableVariants;
    const variantId = standalone ? pageVariantId : activeVariantId;
    const imageIndex = standalone ? pageImageIndex : activeImageIndex;
    const selectedVariant = variants.find((variant) => variant.id === variantId) || null;
    const target = standalone ? productPageContent : productDetailContent;
    if (!target) return;
    target.replaceChildren();

    if (standalone) {
      const breadcrumb = makeElement("nav", "product-breadcrumb");
      breadcrumb.setAttribute("aria-label", language === "en" ? "Breadcrumb" : "Mahali ulipo");
      const homeLink = makeElement("a", "", language === "en" ? "Home" : "Nyumbani");
      homeLink.href = "index.html";
      const shopLink = makeElement("a", "", language === "en" ? "Shop" : "Duka");
      shopLink.href = "shop.html";
      const categoryLink = makeElement("a", "", capitalize(categoryLabels[product.category][language]));
      categoryLink.href = `shop.html?category=${encodeURIComponent(product.category)}`;
      breadcrumb.append(homeLink, makeElement("span", "", "/"), shopLink, makeElement("span", "", "/"), categoryLink, makeElement("span", "", "/"), makeElement("span", "product-breadcrumb-current", localized(product.name)));
      target.append(breadcrumb);
    } else {
      const topbar = makeElement("div", "product-dialog-topbar");
      const backButton = makeElement("button", "product-back", language === "en" ? "← Back to bags" : "← Rudi kwenye mifuko");
      backButton.type = "button";
      backButton.addEventListener("click", () => productDialog.close());
      const closeButton = makeElement("button", "product-close", language === "en" ? "Close" : "Funga");
      closeButton.type = "button";
      closeButton.setAttribute("aria-label", language === "en" ? "Close product details" : "Funga maelezo ya bidhaa");
      closeButton.addEventListener("click", () => productDialog.close());
      topbar.append(backButton, closeButton);
      target.append(topbar);
    }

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
    mainImage.append(makeImage(galleryImages[imageIndex], language));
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
      if (standalone && event.pointerType === "touch") {
        mainImage.dataset.touchStartX = String(event.clientX);
        mainImage.dataset.touchStartY = String(event.clientY);
      }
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
    mainImage.addEventListener("pointerup", (event) => {
      if (!standalone || event.pointerType !== "touch" || galleryImages.length < 2) return;
      const startX = Number(mainImage.dataset.touchStartX);
      const startY = Number(mainImage.dataset.touchStartY);
      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;
      if (Math.abs(deltaX) < 44 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
      event.preventDefault();
      mainImage.dataset.swipeHandled = "true";
      pageImageIndex = (pageImageIndex + (deltaX < 0 ? 1 : galleryImages.length - 1)) % galleryImages.length;
      renderProductDetail(true);
    });
    mainImage.addEventListener("click", () => {
      if (mainImage.dataset.swipeHandled === "true") {
        delete mainImage.dataset.swipeHandled;
        lastZoomPointerType = null;
        return;
      }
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
        thumbnail.setAttribute("aria-pressed", String(index === imageIndex));
        thumbnail.append(makeImage(image, language));
        thumbnail.addEventListener("click", () => {
          if (standalone) pageImageIndex = index;
          else activeImageIndex = index;
          renderProductDetail(standalone);
          const root = standalone ? productPageContent : productDialog;
          root.querySelectorAll(".product-gallery-thumb")[index]?.focus();
        });
        thumbnails.append(thumbnail);
      });
      gallery.append(thumbnails);
    }

    const details = makeElement("div", "product-detail-copy");
    details.append(makeElement("p", "product-card-category", capitalize(categoryLabels[product.category][language])));
    const titleRow = makeElement("div", "product-title-row");
    const title = makeElement(standalone ? "h1" : "h2", "product-detail-title", localized(product.name));
    title.id = standalone ? "product-page-heading" : "product-dialog-title";
    title.tabIndex = -1;
    const detailWishlist = makeElement("button", "product-detail-wishlist");
    detailWishlist.type = "button";
    detailWishlist.dataset.wishlistProductId = product.id;
    detailWishlist.setAttribute("aria-pressed", String(wishlistedProductIds.has(product.id)));
    const detailHeart = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    detailHeart.setAttribute("viewBox", "0 0 24 24");
    detailHeart.setAttribute("fill", "none");
    detailHeart.setAttribute("stroke", "currentColor");
    detailHeart.setAttribute("stroke-width", "1.7");
    detailHeart.setAttribute("stroke-linecap", "round");
    detailHeart.setAttribute("stroke-linejoin", "round");
    detailHeart.setAttribute("aria-hidden", "true");
    const detailHeartPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    detailHeartPath.setAttribute("d", "M20.8 8.7c0 5.1-8.8 10.1-8.8 10.1S3.2 13.8 3.2 8.7a4.5 4.5 0 0 1 8.8-1.1 4.5 4.5 0 0 1 8.8 1.1Z");
    detailHeart.append(detailHeartPath);
    detailWishlist.append(detailHeart);
    updateWishlistButton(detailWishlist, product);
    detailWishlist.classList.add("wishlist-toggle");
    detailWishlist.addEventListener("click", () => toggleProductWishlist(product));
    titleRow.append(title, detailWishlist);
    details.append(titleRow);
    details.append(renderProductRating(product));

    const price = selectedVariant ? priceFor(product, selectedVariant) : null;
    if (Number.isFinite(price)) details.append(makeElement("p", "product-detail-price", formatPrice(price)));
    details.append(makeElement("p", "product-detail-description", localized(product.description)));

    const specifications = (product.specifications || []).filter((specification) =>
      localized(specification.label) && localized(specification.value));
    const makeSpecificationList = (items) => {
      const list = makeElement("dl", "product-specifications");
      items.forEach((specification) => list.append(
        makeElement("dt", "", localized(specification.label)),
        makeElement("dd", "", localized(specification.value)),
      ));
      return list;
    };
    if (standalone) {
      const materialSpecs = specifications.filter((specification) => /material/i.test(specification.label.en));
      const detailSpecs = specifications.filter((specification) => !materialSpecs.includes(specification));
      if (materialSpecs.length) {
        const section = makeElement("details", "product-info-accordion");
        section.append(
          makeElement("summary", "", language === "en" ? "Materials & craftsmanship" : "Nyenzo na utengenezaji"),
          makeSpecificationList(materialSpecs),
        );
        details.append(section);
      }
      if (detailSpecs.length) {
        const section = makeElement("details", "product-info-accordion");
        section.append(
          makeElement("summary", "", language === "en" ? "Dimensions & specifications" : "Vipimo na maelezo"),
          makeSpecificationList(detailSpecs),
        );
        details.append(section);
      }
    } else if (specifications.length) details.append(makeSpecificationList(specifications));

    if (selectedVariant) {
      details.append(makeElement("p", "product-stock", stockLabel(selectedVariant)));
    } else {
      details.append(makeElement("p", "product-stock", language === "en"
        ? "We’re checking stock for this bag. Contact us for an update."
        : "Tunathibitisha upatikanaji wa begi hili. Wasiliana nasi upate taarifa."));
    }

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
          input.id = `${standalone ? "page" : "dialog"}-${inputId}`;
          input.value = variant.id;
          input.checked = variant.id === variantId;
          input.setAttribute("aria-label", `${localized(variant.label)}, ${stockLabel(variant)}`);
          const swatch = makeElement("span", "variant-swatch");
          swatch.setAttribute("aria-hidden", "true");
          swatch.style.background = swatchBackground(swatchColors[index]);
          label.htmlFor = input.id;
          label.append(input, swatch);
          input.addEventListener("change", () => {
            if (standalone) pageVariantId = input.value;
            else activeVariantId = input.value;
            if (standalone) pageQuantity = 1;
            // Each colour can have a different gallery; restart at its first mapped image.
            if (standalone) pageImageIndex = 0;
            else activeImageIndex = 0;
            renderProductDetail(standalone);
            const root = standalone ? productPageContent : productDialog;
            root.querySelector(`#${standalone ? "page" : "dialog"}-${inputId}`)?.focus();
          });
          swatches.append(label);
        });
        const selectedLabel = variants.find((variant) => variant.id === variantId);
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
          option.selected = variant.id === variantId;
          select.append(option);
        }
        select.addEventListener("change", () => {
          if (standalone) pageVariantId = select.value;
          else activeVariantId = select.value;
          if (standalone) pageQuantity = 1;
          if (standalone) pageImageIndex = 0;
          else activeImageIndex = 0;
          renderProductDetail(standalone);
          const root = standalone ? productPageContent : productDialog;
          root.querySelector("#product-variant-select")?.focus();
        });
        details.append(label, select);
      }
    } else if (variants.length === 1) {
      details.append(makeElement("p", "product-variant-single", localized(variants[0].label)));
    } else {
      details.append(makeElement("p", "product-stock", language === "en"
        ? "No ready-made options are currently available in this market."
        : "Kwa sasa hakuna chaguo lililotengenezwa tayari katika soko hili."));
    }

    let refreshShippingNote = () => {};
    if (standalone) {
      const quantityGroup = makeElement("div", "product-quantity-group");
      const quantityLabel = makeElement("label", "variant-label", language === "en" ? "Quantity" : "Idadi");
      quantityLabel.htmlFor = "product-page-quantity";
      const quantityControls = makeElement("div", "product-quantity-controls");
      const decrease = makeElement("button", "product-quantity-step", "−");
      decrease.type = "button";
      decrease.setAttribute("aria-label", language === "en" ? "Decrease quantity" : "Punguza idadi");
      const quantityInput = makeElement("input", "product-quantity-input");
      quantityInput.id = "product-page-quantity";
      quantityInput.type = "number";
      quantityInput.inputMode = "numeric";
      quantityInput.min = "1";
      quantityInput.max = String(selectedVariant?.stock.quantity || 1);
      quantityInput.value = String(Math.min(pageQuantity, selectedVariant?.stock.quantity || 1));
      quantityInput.disabled = !selectedVariant;
      quantityInput.setAttribute("aria-label", language === "en" ? "Quantity" : "Idadi");
      const increase = makeElement("button", "product-quantity-step", "+");
      increase.type = "button";
      increase.setAttribute("aria-label", language === "en" ? "Increase quantity" : "Ongeza idadi");
      const setQuantity = (nextQuantity) => {
        const maximum = selectedVariant?.stock.quantity || 1;
        pageQuantity = Math.max(1, Math.min(maximum, Number.parseInt(nextQuantity, 10) || 1));
        quantityInput.value = String(pageQuantity);
        refreshShippingNote();
      };
      decrease.addEventListener("click", () => setQuantity(pageQuantity - 1));
      increase.addEventListener("click", () => setQuantity(pageQuantity + 1));
      quantityInput.addEventListener("change", () => setQuantity(quantityInput.value));
      quantityControls.append(decrease, quantityInput, increase);
      quantityGroup.append(quantityLabel, quantityControls);
      details.append(quantityGroup);
    }

    const purchaseActions = makeElement("div", "product-purchase-actions");
    const addToCartButton = makeElement("button", "button button-dark", language === "en" ? "Add to cart" : "Ongeza kwenye kikapu");
    addToCartButton.type = "button";
    addToCartButton.disabled = !selectedVariant || !isVerifiedStock(selectedVariant.stock) || selectedVariant.stock.quantity < 1 || !Number.isFinite(priceFor(product, selectedVariant));
    addToCartButton.addEventListener("click", () => {
      if (standalone) {
        if (addVariantToCart(product, selectedVariant, pageQuantity)) animateCartButton(addToCartButton);
      } else addVariantWithFeedback(product, selectedVariant, addToCartButton);
    });
    const buyNowButton = makeElement("button", "button button-outline", language === "en" ? "Buy now" : "Nunua sasa");
    buyNowButton.type = "button";
    buyNowButton.disabled = addToCartButton.disabled;
    buyNowButton.addEventListener("click", () => {
      if (!addVariantToCart(product, selectedVariant, standalone ? pageQuantity : 1)) return;
      if (!standalone) productDialog.close();
      window.location.assign(new URL("checkout.html", document.baseURI).href);
    });
    const purchaseNote = makeElement("p", "purchase-unavailable-note", language === "en"
      ? "Your request is sent via WhatsApp. Availability, delivery charges and payment details are confirmed by our team. Adding to cart does not reserve stock."
      : "Ombi lako linatumwa kupitia WhatsApp. Timu yetu itathibitisha upatikanaji, gharama za usafirishaji na maelezo ya malipo. Kuongeza kwenye kikapu hakuhifadhi hisa.");
    purchaseNote.id = "purchase-unavailable-note";
    if (addToCartButton.disabled) {
      addToCartButton.setAttribute("aria-describedby", purchaseNote.id);
      buyNowButton.setAttribute("aria-describedby", purchaseNote.id);
    }
    purchaseActions.append(addToCartButton, buyNowButton);
    details.append(purchaseActions);

    const whatsappOrder = selectedVariant
      ? (language === "en"
        ? `Hello Æther Stitches, I'd like to order ${localized(product.name)} (${localized(selectedVariant.label)}) at ${Number.isFinite(price) ? formatPrice(price) : "the listed price"}. Please confirm availability and delivery details.`
        : `Habari Æther Stitches, ningependa kuagiza ${localized(product.name)} (${localized(selectedVariant.label)})${Number.isFinite(price) ? ` kwa ${formatPrice(price)}` : ""}. Tafadhali thibitisha upatikanaji na maelezo ya usafirishaji.`)
      : (language === "en"
        ? `Hello Æther Stitches, I'm interested in ${localized(product.name)}. Please confirm availability and delivery details.`
        : `Habari Æther Stitches, ninavutiwa na ${localized(product.name)}. Tafadhali thibitisha upatikanaji na maelezo ya usafirishaji.`);
    const whatsappLink = makeElement("a", "button button-dark whatsapp-checkout-link", language === "en" ? "Checkout via WhatsApp" : "Agiza kupitia WhatsApp");
    whatsappLink.href = `https://wa.me/254792168578?text=${encodeURIComponent(whatsappOrder)}`;
    whatsappLink.target = "_blank";
    whatsappLink.rel = "noopener noreferrer";
    whatsappLink.addEventListener("click", (event) => {
      if (!selectedVariant || addToCartButton.disabled) {
        event.preventDefault();
        notifyHeaderTool(language === "en" ? "Choose an in-stock option before requesting it." : "Chagua chaguo lililo kwenye hisa kabla ya kulituma ombi.");
        return;
      }
      addVariantToCart(product, selectedVariant, standalone ? pageQuantity : 1);
    });
    details.append(whatsappLink, purchaseNote);

    // Timing, shipping, collection and aftercare sit beside the buying actions, before any policy page.
    const deliverySummary = makeElement("ul", "product-delivery-summary");
    deliverySummary.setAttribute("aria-label", language === "en" ? "Delivery and aftercare" : "Usafirishaji na huduma baada ya mauzo");
    const addSummaryItem = (heading, copy) => {
      const item = makeElement("li");
      const text = makeElement("p", "", copy);
      item.append(makeElement("strong", "", heading), text);
      deliverySummary.append(item);
      return text;
    };
    addSummaryItem(
      language === "en" ? "Ready in 3 working days" : "Tayari ndani ya siku 3 za kazi",
      language === "en" ? "Preparation starts once payment is confirmed. Delivery time is separate." : "Maandalizi huanza malipo yakithibitishwa. Muda wa usafirishaji ni tofauti.",
    );
    const shippingCopy = addSummaryItem(
      language === "en" ? "Complimentary shipping" : "Usafirishaji wa bure",
      complimentaryShippingNote(product, selectedVariant, standalone ? pageQuantity : 1),
    );
    refreshShippingNote = () => {
      shippingCopy.textContent = complimentaryShippingNote(product, selectedVariant, standalone ? pageQuantity : 1);
    };
    addSummaryItem(
      language === "en" ? "Collect in person" : "Chukua mwenyewe",
      language === "en" ? "Arrange collection with us; no delivery charge is added." : "Panga kuchukua bidhaa nasi; hakuna gharama ya usafirishaji inayoongezwa.",
    );
    const aftercareCopy = addSummaryItem(
      language === "en" ? "Returns and lifetime repairs" : "Marejesho na matengenezo ya maisha yote",
      language === "en" ? "Return requests within 7 days. " : "Maombi ya kurejesha ndani ya siku 7. ",
    );
    const repairsLink = makeElement("a", "", language === "en" ? "How repairs work" : "Jinsi matengenezo yanavyofanyika");
    repairsLink.href = "delivery-care.html#repairs";
    aftercareCopy.append(repairsLink);
    details.append(deliverySummary);

    if (product.customEnquiryAvailable === true) {
      const contact = makeElement("a", "button button-outline product-customize-link", language === "en" ? "Customize" : "Binafsisha");
      contact.href = "custom-made.html";
      if (!standalone) contact.addEventListener("click", () => productDialog.close());
      details.append(contact);
    }

    const extras = makeElement("div", "product-detail-extras");
    if (standalone) {
      extras.append(...[renderProductReviews(product, true), renderRelatedProducts(product, true)].filter(Boolean));
    } else {
      extras.append(...[renderProductReviews(product), renderRelatedProducts(product)].filter(Boolean));
    }
    layout.append(gallery, details, extras);
    target.append(layout);
    if (standalone) {
      appendProductTrustDetails(details);
      appendProductPageSections(target, product, extras);
      rememberRecentlyViewed(product);
      updateProductMetadata(product, variants);
    }
  }

  function appendProductTrustDetails(details) {
    const information = makeElement("section", "product-trust-details");
    information.setAttribute("aria-label", language === "en" ? "Ordering information" : "Maelezo ya oda");
    const delivery = makeElement("details", "product-info-accordion");
    delivery.append(
      makeElement("summary", "", language === "en" ? "Delivery & payment" : "Usafirishaji na malipo"),
      makeElement("p", "", language === "en"
        ? `Ready-made orders are prepared within 3 working days once payment is confirmed; delivery time is separate. Orders above ${formatPrice(shippingThresholds[selectedMarket])} qualify for complimentary shipping. Otherwise, delivery charges vary by destination, or you can arrange to collect in person. This website does not process payments: our team confirms payment and delivery details with you.`
        : `Oda za bidhaa zilizo tayari huandaliwa ndani ya siku 3 za kazi baada ya malipo kuthibitishwa; muda wa usafirishaji ni tofauti. Oda zinazozidi ${formatPrice(shippingThresholds[selectedMarket])} hupata usafirishaji wa bure. Vinginevyo, gharama za usafirishaji hutofautiana kulingana na unakopelekewa, au unaweza kupanga kuchukua bidhaa mwenyewe. Tovuti hii haipokei malipo: timu yetu itathibitisha maelezo ya malipo na usafirishaji nawe.`),
    );
    const returns = makeElement("details", "product-info-accordion");
    returns.append(
      makeElement("summary", "", language === "en" ? "Returns & repairs" : "Marejesho na matengenezo"),
      makeElement("p", "", language === "en"
        ? "You may submit a return request within 7 calendar days. Lifetime repairs cover your bag except for damage caused intentionally. We assess each repair within 5 working days of receiving the bag. In Kenya, we pay to send the repaired bag back to you; in Uganda and Tanzania, repair shipping is paid by the customer."
        : "Unaweza kuwasilisha ombi la kurejesha bidhaa ndani ya siku 7 za kalenda. Matengenezo ya maisha yote yanahusu begi lako isipokuwa uharibifu uliosababishwa kwa makusudi. Tunakagua kila ombi la matengenezo ndani ya siku 5 za kazi baada ya kupokea begi. Nchini Kenya, tunalipia kukurudishia begi lililotengenezwa; nchini Uganda na Tanzania, mteja hulipia usafirishaji wa matengenezo."),
    );
    const care = makeElement("p", "product-care-link");
    const careLink = makeElement("a", "", language === "en" ? "See delivery and care information" : "Tazama maelezo ya usafirishaji na huduma");
    careLink.href = "delivery-care.html";
    care.append(careLink);
    information.append(delivery, returns, care);
    details.append(information);
  }

  function readRecentlyViewed() {
    try {
      const stored = JSON.parse(localStorage.getItem("aether-recently-viewed") || "[]");
      return Array.isArray(stored) ? stored.filter((id) => isText(id)).slice(0, 8) : [];
    } catch {
      return [];
    }
  }

  function rememberRecentlyViewed(product) {
    const ids = [product.id, ...readRecentlyViewed().filter((id) => id !== product.id)].slice(0, 8);
    try {
      localStorage.setItem("aether-recently-viewed", JSON.stringify(ids));
    } catch {
      // Product browsing remains available if local storage is disabled.
    }
  }

  function renderRecentlyViewed(currentProduct, relatedIds) {
    const candidates = readRecentlyViewed()
      .filter((id) => id !== currentProduct.id && !relatedIds.has(id))
      .map((id) => visibleProducts("all").find((product) => product.id === id))
      .filter((product) => product && verifiedVariants(product).some((variant) => variant.stock.quantity > 0))
      .slice(0, 4);
    if (!candidates.length) return null;
    const section = makeElement("section", "product-recently-viewed");
    section.append(makeElement("h2", "product-section-title", language === "en" ? "Recently Viewed" : "Uliyotazama Hivi Karibuni"));
    const grid = makeElement("div", "product-grid related-products-grid");
    candidates.forEach((product) => grid.append(createProductCard(product)));
    section.append(grid);
    return section;
  }

  function appendProductPageSections(target, product, extras) {
    const relatedSection = extras.querySelector(".related-products-section");
    const relatedIds = new Set(JSON.parse(relatedSection?.dataset.productIds || "[]"));
    const custom = makeElement("section", "product-custom-editorial");
    const customCopy = makeElement("div", "product-custom-editorial-copy");
    customCopy.append(
      makeElement("h2", "", language === "en" ? "Looking for something made just for you?" : "Unatafuta kitu kilichotengenezwa kwa ajili yako?"),
      makeElement("p", "", language === "en"
        ? "Create a bag around your personal style, your needs and your imagination."
        : "Tengeneza begi linaloendana na mtindo wako, mahitaji yako na mawazo yako."),
    );
    const customLink = makeElement("a", "button button-dark", language === "en" ? "Design Your Custom Bag" : "Buni Begi Lako Maalum");
    customLink.href = "custom-made.html";
    customCopy.append(customLink);
    custom.append(customCopy);
    target.append(custom);
    const recently = renderRecentlyViewed(product, relatedIds);
    if (recently) target.append(recently);
  }

  function renderProductPage() {
    if (!isProductPage || !productPageContent) return;
    if (catalogueLoading) {
      productPageContent.replaceChildren();
      productPageState.hidden = false;
      productPageState.textContent = language === "en" ? "Loading product details…" : "Inapakia maelezo ya bidhaa…";
      return;
    }
    const requestedId = new URLSearchParams(window.location.search).get("product");
    const matches = visibleProducts("all").filter((product) => product.id === requestedId);
    if (matches.length !== 1) {
      productPageContent.replaceChildren();
      productPageState.hidden = false;
      productPageState.textContent = language === "en"
        ? "This product could not be found in the selected market. Browse all bags to see available products."
        : "Bidhaa hii haikupatikana katika soko ulilochagua. Angalia mifuko yote kuona bidhaa zilizopo.";
      const link = makeElement("a", "button button-dark product-page-return", language === "en" ? "Shop all bags" : "Nunua mifuko yote");
      link.href = "shop.html";
      productPageState.append(" ", link);
      document.title = language === "en" ? "Product | Æther Stitches" : "Bidhaa | Æther Stitches";
      return;
    }
    pageProduct = matches[0];
    const eligibleVariants = pageProduct.variants.filter((variant) => isVerifiedStock(variant.stock)
      && variant.stock.quantity > 0 && Number.isFinite(priceFor(pageProduct, variant)));
    if (!eligibleVariants.some((variant) => variant.id === pageVariantId)) {
      pageVariantId = eligibleVariants[0]?.id || null;
      pageQuantity = 1;
    }
    productPageState.hidden = true;
    renderProductDetail(true);
    // The site-wide WhatsApp button (added by aria-offer.js) opens with this bag's name on product pages.
    const floatingWhatsApp = document.querySelector(".floating-whatsapp-contact");
    if (floatingWhatsApp) {
      const question = language === "en"
        ? `Hello Æther Stitches, I have a question about the ${localized(pageProduct.name)}.`
        : `Habari Æther Stitches, nina swali kuhusu ${localized(pageProduct.name)}.`;
      floatingWhatsApp.href = `https://wa.me/254792168578?text=${encodeURIComponent(question)}`;
    }
  }

  function updateProductMetadata(product, variants) {
    const titleElement = document.querySelector("title");
    const description = document.querySelector('meta[name="description"]');
    if (titleElement) document.title = `${localized(product.name)} | Æther Stitches`;
    if (description) description.content = localized(product.description).slice(0, 300);
    const canonical = document.querySelector("#product-canonical");
    // One address per product, whatever other parameters (market, tracking) the visitor arrived with.
    if (canonical) canonical.href = new URL(`product.html?product=${encodeURIComponent(product.id)}`, window.location.href).href;
    const priorSchema = document.querySelector("#product-jsonld");
    priorSchema?.remove();
    const schema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: localized(product.name),
      description: localized(product.description),
      image: product.images.map((image) => new URL(image.src, document.baseURI).href),
      category: categoryLabels[product.category]?.en || product.category,
      offers: variants.map((variant) => ({
        "@type": "Offer",
        sku: variant.id,
        name: localized(variant.label),
        priceCurrency: markets[selectedMarket].currency,
        price: priceFor(product, variant),
        availability: "https://schema.org/InStock",
        url: window.location.href,
      })),
    };
    const script = document.createElement("script");
    script.id = "product-jsonld";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema).replace(/</g, "\\u003c");
    document.head.append(script);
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
    document.querySelectorAll("[data-alt-en][data-alt-sw]").forEach((element) => {
      element.alt = element.dataset[`alt${capitalize(language)}`];
    });
    document.title = document.querySelector("title").dataset[language];
    const description = document.querySelector('meta[name="description"]');
    description.setAttribute("content", description.dataset[`content${capitalize(language)}`]);
    languageSelect.value = language;
    updateHeroImageAlt();
    if (productSearch) productSearch.placeholder = productSearch.dataset[`placeholder${capitalize(language)}`];
    if (catalogSearch) catalogSearch.placeholder = catalogSearch.dataset[`placeholder${capitalize(language)}`];
    updateCatalogShopAllLabel();
    updateHeaderWishlistButton();
    updateHeaderSearchButton();
    renderReviewCarousel();
    updateShippingPromo();
    marketChoiceDropdown?.refresh(language);
    languageChoiceDropdown?.refresh(language);
    menuToggle.setAttribute("aria-label", menuToggle.getAttribute("aria-expanded") === "true"
      ? (language === "en" ? "Close navigation" : "Funga menyu")
      : (language === "en" ? "Open navigation" : "Fungua menyu"));
    renderCatalogue();
    renderHomeCategories();
    if (activeProduct && productDialog.open) renderProductDetail();
    if (pageProduct) renderProductPage();
  }

  // Keep selected market in memory even when localStorage is unavailable, then refresh all dependent UI.
  marketSelect.addEventListener("change", () => {
    selectedMarket = marketSelect.value;
    try {
      localStorage.setItem("aether-market", selectedMarket);
    } catch {
      // Market selection remains usable for this page session without persistence.
    }
    updateShippingPromo();
    renderCatalogue();
    renderHomeCategories();
    if (activeProduct && productDialog.open) {
      if (!isPublishable(activeProduct)) {
        productDialog.close();
        activeProduct = null;
      } else {
        renderProductDetail();
      }
    }
    if (pageProduct) renderProductPage();
    marketChoiceDropdown?.refresh(language);
  });

  const marketChoiceDropdown = createHeaderChoiceDropdown(marketSelect, "market-choice-dropdown", {
    en: "Choose market and currency",
    sw: "Chagua soko na sarafu",
  }, (value) => {
    marketSelect.value = value;
    marketSelect.dispatchEvent(new Event("change", { bubbles: true }));
  });
  const languageChoiceDropdown = createHeaderChoiceDropdown(languageSelect, "language-choice-dropdown", {
    en: "Choose language",
    sw: "Chagua lugha",
  }, (value) => applyLanguage(value));

  // Header actions control language, navigation, local search, wishlist filtering, and preview notices.
  languageSelect.addEventListener("change", () => applyLanguage(languageSelect.value));

  headerSearch.addEventListener("click", () => {
    searchPanel.hidden = !searchPanel.hidden;
    headerSearch.setAttribute("aria-expanded", String(!searchPanel.hidden));
    updateHeaderSearchButton();
    if (!searchPanel.hidden) productSearch.focus();
  });

  closeSearch.addEventListener("click", () => {
    productSearch.value = "";
    if (catalogSearch) catalogSearch.value = "";
    searchPanel.hidden = true;
    showAllProducts = isShopPage || showWishlistOnly;
    categoryList.hidden = !showAllProducts;
    selectAllCategories();
    headerSearch.setAttribute("aria-expanded", "false");
    updateHeaderSearchButton();
    updateCatalogShopAllLabel();
    renderCatalogue("all");
    headerSearch.focus();
  });

  productSearch.addEventListener("input", () => {
    if (catalogSearch) catalogSearch.value = productSearch.value;
    showWishlistOnly = false;
    showAllProducts = isShopPage || productSearch.value.trim().length > 0;
    categoryList.hidden = !showAllProducts;
    if (showAllProducts) selectAllCategories();
    updateHeaderWishlistButton();
    updateCatalogShopAllLabel();
    renderCatalogue("all");
  });

  catalogSearch?.addEventListener("input", () => {
    productSearch.value = catalogSearch.value;
    showWishlistOnly = false;
    showAllProducts = true;
    categoryList.hidden = false;
    updateHeaderWishlistButton();
    renderCatalogue();
  });

  [catalogMaterial, catalogAvailability, catalogPriceMin, catalogPriceMax, catalogSort].forEach((control) => {
    control?.addEventListener("input", () => renderCatalogue());
    control?.addEventListener("change", () => renderCatalogue());
  });

  catalogClearFilters?.addEventListener("click", () => {
    if (catalogSearch) catalogSearch.value = "";
    productSearch.value = "";
    if (catalogMaterial) catalogMaterial.value = "";
    if (catalogAvailability) catalogAvailability.value = "all";
    if (catalogPriceMin) catalogPriceMin.value = "";
    if (catalogPriceMax) catalogPriceMax.value = "";
    if (catalogSort) catalogSort.value = "featured";
    showWishlistOnly = false;
    showAllProducts = true;
    categoryList.hidden = false;
    selectAllCategories();
    updateHeaderWishlistButton();
    updateCatalogShopAllLabel();
    renderCatalogue("all");
  });

  searchPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = productSearch.value.trim();
    if (isProductPage && query) {
      window.location.assign(`shop.html?search=${encodeURIComponent(query)}`);
    }
  });

  headerWishlist.addEventListener("click", () => {
    if (!isShopPage) {
      window.location.href = "shop.html?wishlist=1";
      return;
    }
    showWishlistOnly = !showWishlistOnly;
    showAllProducts = isShopPage || showWishlistOnly;
    productSearch.value = "";
    searchPanel.hidden = true;
    categoryList.hidden = !showAllProducts;
    selectAllCategories();
    headerSearch.setAttribute("aria-expanded", "false");
    updateHeaderSearchButton();
    updateHeaderWishlistButton();
    updateCatalogShopAllLabel();
    renderCatalogue("all");
    document.querySelector("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  headerCart.addEventListener("click", () => { window.location.href = "checkout.html"; });

  headerProfile.addEventListener("click", () => notifyHeaderTool(language === "en"
    ? "Customer accounts aren't available on this site yet."
    : "Akaunti za wateja bado hazipatikani kwenye tovuti hii."));

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    primaryNav.classList.toggle("is-open", !isOpen);
    if (isOpen) closeShopDropdown();
    menuToggle.setAttribute("aria-label", !isOpen
      ? (language === "en" ? "Close navigation" : "Funga menyu")
      : (language === "en" ? "Open navigation" : "Fungua menyu"));
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", language === "en" ? "Open navigation" : "Fungua menyu");
      primaryNav.classList.remove("is-open");
      closeShopDropdown();
    });
  });

  function closeShopDropdown() {
    shopDropdown?.classList.remove("is-open");
    shopDropdownToggle?.setAttribute("aria-expanded", "false");
  }

  shopDropdownToggle?.addEventListener("click", () => {
    const expanded = shopDropdownToggle.getAttribute("aria-expanded") === "true";
    const pointerHovering = window.matchMedia("(hover: hover) and (pointer: fine)").matches
      && shopDropdown.matches(":hover");
    const nextExpanded = pointerHovering || !expanded;
    shopDropdownToggle.setAttribute("aria-expanded", String(nextExpanded));
    shopDropdown.classList.toggle("is-open", nextExpanded);
  });

  shopDropdown?.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    shopDropdown.classList.add("is-open");
    shopDropdownToggle.setAttribute("aria-expanded", "true");
  });

  shopDropdown?.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") closeShopDropdown();
  });

  shopDropdown?.addEventListener("focusout", (event) => {
    if (!shopDropdown.contains(event.relatedTarget)) closeShopDropdown();
  });

  document.addEventListener("pointerdown", (event) => {
    if (shopDropdown && !shopDropdown.contains(event.target)) closeShopDropdown();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !shopDropdown?.classList.contains("is-open")) return;
    closeShopDropdown();
    shopDropdownToggle?.focus();
  });

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      showAllProducts = true;
      showWishlistOnly = false;
      categoryList.hidden = false;
      updateCatalogShopAllLabel();
      updateHeaderWishlistButton();
      categoryButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      if (isShopPage && button.dataset.category === "all") {
        window.history.replaceState(null, "", `${window.location.pathname}#catalog-grid`);
      }
      renderCatalogue(button.dataset.category);
    });
  });

  catalogShopAll?.addEventListener("click", (event) => {
    if (!isShopPage) return;
    event.preventDefault();
    showAllProducts = true;
    showWishlistOnly = false;
    productSearch.value = "";
    if (catalogSearch) catalogSearch.value = "";
    if (catalogMaterial) catalogMaterial.value = "";
    if (catalogAvailability) catalogAvailability.value = "all";
    if (catalogPriceMin) catalogPriceMin.value = "";
    if (catalogPriceMax) catalogPriceMax.value = "";
    if (catalogSort) catalogSort.value = "featured";
    searchPanel.hidden = true;
    categoryList.hidden = false;
    selectAllCategories();
    updateCatalogShopAllLabel();
    updateHeaderSearchButton();
    updateHeaderWishlistButton();
    renderCatalogue("all");
    window.history.replaceState(null, "", `${window.location.pathname}#catalog-grid`);
    document.querySelector("#shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function selectAllCategories() {
    categoryButtons.forEach((button) => {
      const selected = button.dataset.category === "all";
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function updateCatalogShopAllLabel() {
    if (!catalogShopAll) return;
    if (isShopPage) {
      catalogShopAll.textContent = language === "en" ? "Shop all bags" : "Nunua mifuko yote";
      catalogShopAll.setAttribute("aria-expanded", "true");
      return;
    }
    catalogShopAll.textContent = showAllProducts
      ? (language === "en" ? "Show featured" : "Onyesha zilizochaguliwa")
      : (language === "en" ? "Shop all bags" : "Nunua mifuko yote");
    catalogShopAll.setAttribute("aria-expanded", String(showAllProducts));
  }

  function updateHeaderSearchButton() {
    const isOpen = !searchPanel.hidden;
    headerSearch.setAttribute("aria-expanded", String(isOpen));
    headerSearch.setAttribute("aria-label", language === "en"
      ? `${isOpen ? "Close" : "Open"} product search`
      : `${isOpen ? "Funga" : "Fungua"} utafutaji wa bidhaa`);
  }

  productDialog.addEventListener("close", () => {
    activeProduct = null;
    activeVariantId = null;
    unlockPageScroll();
  });

  productDialog.addEventListener("click", (event) => {
    if (event.target === productDialog) productDialog.close();
  });

  reviewsPrevious?.addEventListener("click", () => {
    reviewPage = (reviewPage - 1 + reviewPageCount) % reviewPageCount;
    updateReviewCarouselPage();
    startReviewAutoScroll();
  });
  reviewsNext?.addEventListener("click", () => {
    reviewPage = (reviewPage + 1) % reviewPageCount;
    updateReviewCarouselPage();
    startReviewAutoScroll();
  });
  reviewsSection?.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    reviewPointerPaused = true;
    stopReviewAutoScroll();
  });
  reviewsSection?.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    reviewPointerPaused = false;
    startReviewAutoScroll();
  });
  reviewsSection?.addEventListener("focusin", () => {
    reviewFocusPaused = true;
    stopReviewAutoScroll();
  });
  reviewsSection?.addEventListener("focusout", (event) => {
    if (reviewsSection.contains(event.relatedTarget)) return;
    reviewFocusPaused = false;
    startReviewAutoScroll();
  });

  // Load static catalogue data; on failure the empty-state copy explains that listings did not load.
  async function loadCatalogue() {
    try {
      const response = await fetch("data/catalogue.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Catalogue data unavailable");
      const data = await response.json();
      if (!data || !Array.isArray(data.products)) throw new Error("Catalogue data is invalid");
      products = data.products;
      populateMaterialOptions();
    } catch {
      catalogueLoadFailed = true;
    } finally {
      catalogueLoading = false;
    }
    renderCatalogue();
    renderHomeCategories();
    renderReviewCarousel();
    updateHeroImageAlt();
    renderProductPage();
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
  updateShippingPromo();
  updateHeaderCartCount();
  window.addEventListener("storage", (event) => {
    if (event.key === "aether-cart") updateHeaderCartCount();
  });
  window.addEventListener("aether:cart-updated", updateHeaderCartCount);
  marketChoiceDropdown?.refresh(language);
  languageChoiceDropdown?.refresh(language);

  document.querySelector("#year").textContent = new Date().getFullYear();
  // Open the product and variant assigned to whichever slide is currently visible.
  heroMedia?.querySelector(".hero-product-link")?.addEventListener("click", () => {
    const slide = heroSlides[currentHeroSlideIndex];
    openProduct(slide.productId, slide.variantId);
  });
  initializeScrollReveal();
  initializeActiveNavigation();
  startHeroSlideshow();
  updateHeroImageAlt();
  updateHeaderWishlistButton();
  updateHeaderSearchButton();
  updateCatalogShopAllLabel();
  renderCatalogue();
  setCurrentPageNavigation();
  loadCatalogue();
})();
