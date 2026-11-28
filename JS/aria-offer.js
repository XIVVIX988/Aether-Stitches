(() => {
  const offerEndsAt = Date.parse("2026-12-06T01:39:00+03:00");
  const seenKey = "aether-aria-black-november-seen";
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
          <img class="aria-offer-combo-image" src="Assets/Aria%20backpack%20x%20pouch.png" alt="Aria Backpack and matching Aria Laptop Pouch" data-alt-en="Aria Backpack and matching Aria Laptop Pouch" data-alt-sw="Aria Backpack na Aria Laptop Pouch inayolingana" width="1180" height="1400">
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
              <img src="Assets/Aria%20backpack.jpeg" alt="Aria Backpack" data-alt-en="Aria Backpack" data-alt-sw="Aria Backpack" width="1160" height="1400" loading="lazy">
              <div><h3 data-en="Aria Backpack" data-sw="Aria Backpack">Aria Backpack</h3><p data-en="KSh 28,000" data-sw="KSh 28,000">KSh 28,000</p></div>
            </article>
            <article class="aria-offer-item">
              <img src="Assets/Tablet%20Pouch.jpeg" alt="Aria Laptop Pouch" data-alt-en="Aria Laptop Pouch" data-alt-sw="Aria Laptop Pouch" width="1536" height="2048" loading="lazy">
              <div><h3 data-en="Aria Laptop Pouch" data-sw="Aria Laptop Pouch">Aria Laptop Pouch</h3><p data-en="13&quot; × 10&quot; · KSh 7,000" data-sw="13&quot; × 10&quot; · KSh 7,000">13&quot; × 10&quot; · KSh 7,000</p></div>
            </article>
          </div>
          <p class="aria-offer-pouch-detail" data-en="The pouch has a padded laptop area on one side and a padded tablet area on the other, sized for a 9&quot; × 7&quot; tablet." data-sw="Pouch ina sehemu yenye padding ya laptop upande mmoja na sehemu yenye padding ya tablet upande mwingine, yenye nafasi ya tablet ya 9&quot; × 7&quot;.">The pouch has a padded laptop area on one side and a padded tablet area on the other, sized for a 9&quot; × 7&quot; tablet.</p>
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
          <a class="button button-gold aria-offer-cta" target="_blank" rel="noopener noreferrer" data-en="Ask about this offer" data-sw="Ulizia kuhusu ofa hii">Ask about this offer</a>
          <p class="aria-offer-note" data-en="Prices are shown in KSh. Message us to confirm availability and offer details." data-sw="Bei zimeonyeshwa kwa KSh. Tutumie ujumbe kuthibitisha upatikanaji na maelezo ya ofa.">Prices are shown in KSh. Message us to confirm availability and offer details.</p>
        </div>
      </div>
    </div>`;

  document.body.append(dialog);
  const closeButton = dialog.querySelector(".aria-offer-close");
  const countdownValues = Object.fromEntries([...dialog.querySelectorAll("[data-countdown-value]")]
    .map((element) => [element.dataset.countdownValue, element]));
  const countdownLabels = { en: "Offer countdown", sw: "Muda uliobaki wa ofa" };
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
  dialog.addEventListener("close", () => window.clearInterval(countdownTimer));

  const languageObserver = new MutationObserver(localizeOffer);
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  localizeOffer();

  const message = encodeURIComponent("Hello Æther Stitches, I would like to ask about the Black November Aria Backpack and Aria Laptop Pouch offer at KSh 30,000. Please confirm availability and offer details.");
  dialog.querySelector(".aria-offer-cta").href = `https://wa.me/254792168578?text=${message}`;

  let countdownTimer = null;
  const maybeShowOffer = () => {
    if (Date.now() >= offerEndsAt) return;
    if (document.querySelector("dialog[open]")) {
      window.setTimeout(maybeShowOffer, 1000);
      return;
    }
    try {
      sessionStorage.setItem(seenKey, "true");
    } catch {
      // Showing the offer does not depend on session storage.
    }
    dialog.showModal();
    closeButton.focus();
    renderCountdown();
    countdownTimer = window.setInterval(renderCountdown, 1000);
  };

  window.setTimeout(maybeShowOffer, 10000);
})();
