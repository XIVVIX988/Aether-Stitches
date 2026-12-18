(() => {
  const languageSelect = document.querySelector("#language-select");
  const marketSelect = document.querySelector("#market-select");
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-nav");
  const shopDropdown = document.querySelector("#shop-dropdown");
  const shopDropdownToggle = shopDropdown?.querySelector(".nav-dropdown-toggle");
  const wishlistBadge = document.querySelector("#header-wishlist-count");
  const cartBadge = document.querySelector("#header-cart-count");
  const header = document.querySelector(".site-header");
  const status = document.querySelector("#header-tool-message");
  const languageNames = {
    en: { menuOpen: "Open navigation", menuClose: "Close navigation", search: "Opening product search", wishlist: "Open Shop bags to view your wishlist.", profile: "Customer accounts aren't available on this site yet." },
    sw: { menuOpen: "Fungua menyu", menuClose: "Funga menyu", search: "Inafungua utafutaji wa bidhaa", wishlist: "Tembelea ukurasa wa mifuko ili kuona orodha yako ya vipendwa.", profile: "Akaunti za wateja bado hazipatikani kwenye tovuti hii." },
  };
  const marketCopy = {
    KE: { en: "Kenya: delivery rate depends on order total · prices in KSh · payments aren't available on this site yet", sw: "Kenya: gharama ya usafirishaji hutegemea jumla ya oda · bei kwa KSh · malipo bado hayapatikani kwenye tovuti hii" },
    UG: { en: "Uganda: delivery rate depends on order total · prices in UGX · payments aren't available on this site yet", sw: "Uganda: gharama ya usafirishaji hutegemea jumla ya oda · bei kwa UGX · malipo bado hayapatikani kwenye tovuti hii" },
    TZ: { en: "Tanzania: delivery rate depends on order total · prices in TSh · payments aren't available on this site yet", sw: "Tanzania: gharama ya usafirishaji hutegemea jumla ya oda · bei kwa TSh · malipo bado hayapatikani kwenye tovuti hii" },
  };
  const shippingThresholds = { KE: { currency: "KSh", amount: 15000 }, UG: { currency: "UGX", amount: 420000 }, TZ: { currency: "TSh", amount: 330000 } };
  const titles = {
    "custom-made.html": { en: "Custom Made | Æther Stitches", sw: "Utengenezaji Maalum | Æther Stitches" },
    "our-story.html": { en: "Our Story | Æther Stitches", sw: "Kuhusu Sisi | Æther Stitches" },
    "collaborate.html": { en: "Collaborate | Æther Stitches", sw: "Shirikiana Nasi | Æther Stitches" },
    "contact.html": { en: "Contact | Æther Stitches", sw: "Wasiliana Nasi | Æther Stitches" },
    "delivery-care.html": { en: "Delivery & Care | Æther Stitches", sw: "Usafirishaji na Huduma | Æther Stitches" },
    "checkout.html": { en: "Your Cart | Æther Stitches", sw: "Kikapu Chako | Æther Stitches" },
  };
  let language = languageSelect?.value || "en";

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
      refresh(activeLanguage) {
        const selected = select.options[select.selectedIndex];
        current.textContent = selected?.textContent || "";
        toggle.setAttribute("aria-label", `${labels[activeLanguage]}: ${current.textContent}`);
        menu.setAttribute("aria-label", labels[activeLanguage]);
        optionButtons.forEach((item) => item.setAttribute("aria-checked", String(item.dataset.value === select.value)));
      },
    };
  }

  function setStatus(message) {
    if (!status) return;
    status.textContent = message;
    status.hidden = false;
    window.setTimeout(() => { status.hidden = true; }, 3500);
  }

  function updateMarketNotice() {
    const message = document.querySelector("[data-market-note]");
    if (message && marketSelect) message.textContent = marketCopy[marketSelect.value][language];
  }

  function updateShippingPromo() {
    const message = document.querySelector("[data-shipping-promo]");
    const selected = marketSelect && shippingThresholds[marketSelect.value];
    if (!message || !selected) return;
    const amount = new Intl.NumberFormat(language === "sw" ? "sw-KE" : "en-KE").format(selected.amount);
    message.textContent = language === "en"
      ? `Complimentary shipping on orders above ${selected.currency} ${amount}`
      : `Usafirishaji wa bure kwa oda zinazozidi ${selected.currency} ${amount}`;
  }

  function applyLanguage(nextLanguage) {
    language = nextLanguage;
    document.documentElement.lang = language;
    document.querySelectorAll("[data-en][data-sw]").forEach((element) => {
      element.innerHTML = element.dataset[language];
    });
    document.querySelectorAll("[data-aria-en][data-aria-sw]").forEach((element) => {
      element.setAttribute("aria-label", element.dataset[`aria${language === "en" ? "En" : "Sw"}`]);
    });
    document.querySelectorAll("img[data-alt-en][data-alt-sw]").forEach((image) => {
      image.alt = image.dataset[`alt${language === "en" ? "En" : "Sw"}`];
    });
    // WhatsApp links carry a pre-filled message in both languages.
    document.querySelectorAll("a[data-whatsapp-en][data-whatsapp-sw]").forEach((link) => {
      const text = link.dataset[`whatsapp${language === "en" ? "En" : "Sw"}`];
      link.href = `https://wa.me/254792168578?text=${encodeURIComponent(text)}`;
    });
    if (languageSelect) languageSelect.value = language;
    if (menuButton) menuButton.setAttribute("aria-label", languageNames[language][menuButton.getAttribute("aria-expanded") === "true" ? "menuClose" : "menuOpen"]);
    const filename = window.location.pathname.split("/").pop() || "index.html";
    if (titles[filename]) document.title = titles[filename][language];
    updateMarketNotice();
    updateShippingPromo();
    marketChoiceDropdown?.refresh(language);
    languageChoiceDropdown?.refresh(language);
  }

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

  languageSelect?.addEventListener("change", () => applyLanguage(languageSelect.value));

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      navigation.classList.toggle("is-open", !expanded);
      menuButton.setAttribute("aria-label", languageNames[language][expanded ? "menuOpen" : "menuClose"]);
    });
    navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
      menuButton.setAttribute("aria-label", languageNames[language].menuOpen);
      closeShopDropdown();
    }));
  }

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

  const currentFile = window.location.pathname.split("/").pop() || "index.html";
  navigation?.querySelectorAll("a").forEach((link) => {
    const destination = new URL(link.href, window.location.href);
    if (destination.pathname.split("/").pop() === currentFile && destination.search === window.location.search) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (currentFile === "shop.html" || currentFile === "custom-made.html") shopDropdownToggle?.setAttribute("aria-current", "page");
  else shopDropdownToggle?.removeAttribute("aria-current");

  marketSelect?.addEventListener("change", () => {
    try { localStorage.setItem("aether-market", marketSelect.value); } catch { /* Keep selection active for this visit. */ }
    updateMarketNotice();
    updateShippingPromo();
    marketChoiceDropdown?.refresh(language);
  });

  let savedMarket = null;
  try { savedMarket = localStorage.getItem("aether-market"); } catch { /* Market selection still works without saved preference. */ }
  if (savedMarket && marketSelect?.querySelector(`option[value="${savedMarket}"]`)) marketSelect.value = savedMarket;
  updateMarketNotice();
  updateShippingPromo();
  marketChoiceDropdown?.refresh(language);
  languageChoiceDropdown?.refresh(language);

  let savedWishlist = [];
  try {
    const value = JSON.parse(localStorage.getItem("aether-wishlist") || "[]");
    if (Array.isArray(value)) savedWishlist = value.filter((id) => typeof id === "string");
  } catch { /* Keep the header usable when saved wishlist data cannot be read. */ }
  if (wishlistBadge) {
    wishlistBadge.textContent = savedWishlist.length > 99 ? "99+" : String(savedWishlist.length);
    wishlistBadge.hidden = savedWishlist.length === 0;
  }

  function updateCartBadge() {
    if (!cartBadge) return;
    let quantity = 0;
    try {
      const cart = JSON.parse(localStorage.getItem("aether-cart") || "[]");
      if (Array.isArray(cart)) quantity = cart.reduce((sum, entry) => sum + (Number.isInteger(entry?.quantity) && entry.quantity > 0 ? entry.quantity : 0), 0);
    } catch { /* Keep the header available when browser storage is blocked. */ }
    cartBadge.textContent = quantity > 99 ? "99+" : String(quantity);
    cartBadge.hidden = quantity === 0;
  }
  updateCartBadge();
  window.addEventListener("storage", (event) => { if (event.key === "aether-cart") updateCartBadge(); });
  window.addEventListener("aether:cart-updated", updateCartBadge);

  document.querySelector("#header-search")?.addEventListener("click", () => { window.location.href = "shop.html"; });
  document.querySelector("#header-wishlist")?.addEventListener("click", () => { window.location.href = "shop.html?wishlist=1"; });
  document.querySelector("#header-cart")?.addEventListener("click", () => { window.location.href = "checkout.html"; });
  document.querySelector("#header-profile")?.addEventListener("click", () => setStatus(languageNames[language].profile));
  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
