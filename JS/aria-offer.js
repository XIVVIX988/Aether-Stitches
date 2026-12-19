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
    // The spoken name starts with the visible words, so voice-control users can say what they see.
    whatsappContact.setAttribute("aria-label", isSwahili ? "Wasiliana nasi WhatsApp (hufunguka katika kichupo kipya)" : "WhatsApp us (opens in a new tab)");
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
})();
