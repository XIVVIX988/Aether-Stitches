(() => {
  const form = document.querySelector("#custom-order-form");
  if (!form) return;

  const panels = [...form.querySelectorAll("[data-step-panel]")];
  const progressButtons = [...form.querySelectorAll("[data-step-link]")];
  const stepStatus = form.querySelector("#custom-step-status");
  const summary = form.querySelector("#custom-order-summary");
  const fileInput = form.querySelector("#custom-reference-images");
  const previews = form.querySelector("#custom-image-previews");
  const feedback = form.querySelector("#custom-submit-feedback");
  const marketSelect = document.querySelector("#market-select");
  let currentStep = 0;
  let highestStep = 0;
  let selectedFiles = [];
  let submitted = false;
  let objectUrls = [];

  const text = {
    en: {
      step: (n) => `Step ${n + 1} of ${panels.length}`,
      required: "Choose an option before continuing.",
      customColour: "Describe the colour you have in mind.",
      emailRequired: "Add an email address if email is your preferred contact method.",
      invalidEmail: "Enter a valid email address.",
      invalidFiles: "Use JPG, PNG or WebP images only. Each image must be 5 MB or less; choose up to 5 images.",
      removeImage: (name) => `Remove ${name}`,
      selectedImages: (count) => `${count} reference image${count === 1 ? "" : "s"} selected for preview only. Attach them separately in WhatsApp if you want to share them.`,
      custom: "Custom colour",
      dimensions: (width, height, depth, unit) => `${width || "—"} × ${height || "—"} × ${depth || "—"} ${unit}`,
      referenceCount: (count) => count ? `${count} reference image${count === 1 ? "" : "s"} selected; attach separately in WhatsApp` : "None selected",
      labels: ["Style", "Material and colour", "Bag details", "Idea and budget", "Contact details"],
      summaryLabels: ["Bag style", "Material", "Colour", "Size", "Dimensions", "Handle / strap", "Compartments", "Closure", "Lining", "Pockets / details", "Personalisation", "Budget guide", "Design description", "Reference images", "Name", "WhatsApp", "Email", "Preferred contact", "Extra instructions", "Market"],
      sent: "Your WhatsApp message draft is ready. Review it and press Send in WhatsApp. The enquiry is not submitted until you send it.",
      openWhatsApp: "Open WhatsApp draft",
      greeting: "Hello Æther Stitches, I’d like to discuss a custom bag.",
    },
    sw: {
      step: (n) => `Hatua ya ${n + 1} kati ya ${panels.length}`,
      required: "Chagua jibu kabla ya kuendelea.",
      customColour: "Eleza rangi unayowazia.",
      emailRequired: "Weka barua pepe ikiwa umechagua barua pepe kama njia unayopendelea.",
      invalidEmail: "Weka anwani sahihi ya barua pepe.",
      invalidFiles: "Tumia picha za JPG, PNG au WebP pekee. Kila picha isizidi MB 5; chagua hadi picha 5.",
      removeImage: (name) => `Ondoa ${name}`,
      selectedImages: (count) => `Picha ${count} zimechaguliwa kwa ajili ya kuonyeshwa hapa pekee. Ziambatishe kando kwenye WhatsApp ikiwa unataka kuzishiriki.`,
      custom: "Rangi maalum",
      dimensions: (width, height, depth, unit) => `${width || "—"} × ${height || "—"} × ${depth || "—"} ${unit}`,
      referenceCount: (count) => count ? `Picha ${count} zimechaguliwa; ziambatishe kando kwenye WhatsApp` : "Hakuna iliyochaguliwa",
      labels: ["Muundo", "Nyenzo na rangi", "Maelezo ya begi", "Wazo na bajeti", "Mawasiliano"],
      summaryLabels: ["Aina ya begi", "Nyenzo", "Rangi", "Ukubwa", "Vipimo", "Vishikio / kamba", "Sehemu", "Kufunga", "Kitambaa cha ndani", "Mifuko / maelezo", "Jina / chapa", "Makadirio ya bajeti", "Maelezo ya muundo", "Picha za mfano", "Jina", "WhatsApp", "Barua pepe", "Njia ya mawasiliano", "Maelekezo mengine", "Soko"],
      sent: "Rasimu ya ujumbe wako wa WhatsApp iko tayari. Ikague kisha bonyeza Tuma ndani ya WhatsApp. Ombi halijatumwa hadi ulibonyeze Tuma.",
      openWhatsApp: "Fungua rasimu ya WhatsApp",
      greeting: "Habari Æther Stitches, ningependa kujadili ombi la begi maalum.",
    },
  };

  const language = () => document.documentElement.lang === "sw" ? "sw" : "en";
  const translateValue = (value) => {
    if (language() !== "sw") return value;
    const translations = {
      "Tote bag": "Begi la tote", "Crossbody bag": "Begi la kuvuka kifua", Backpack: "Mkoba wa mgongoni",
      "Travel duffel": "Begi la safari", "Other / custom design": "Muundo mwingine / maalum",
      "PU leather": "Ngozi ya PU", "Genuine leather": "Ngozi halisi", "Leather and fabric combination": "Mchanganyiko wa ngozi na kitambaa", "Not sure": "Bado sijajua",
      Black: "Nyeusi", Cognac: "Rangi ya cognac", "Olive green": "Kijani cha mzeituni", Tan: "Kahawia hafifu",
      Cream: "Krimu", Burgundy: "Nyekundu iliyokolea", Navy: "Bluu iliyokolea",
      "Custom colour": "Rangi maalum", Compact: "Ndogo", Medium: "Wastani", Large: "Kubwa",
      "Custom dimensions": "Vipimo maalum", Zip: "Zipu", Flap: "Kifuniko", Buckle: "Kifungio cha buckle", Other: "Nyingine",
      "Below KSh 5,000": "Chini ya KSh 5,000", "KSh 5,000–10,000": "KSh 5,000–10,000",
      "KSh 10,000–15,000": "KSh 10,000–15,000", "Above KSh 15,000": "Zaidi ya KSh 15,000",
      "Request a quotation": "Omba makadirio ya bei", WhatsApp: "WhatsApp", Phone: "Simu", Email: "Barua pepe",
    };
    return translations[value] || value;
  };
  const getValue = (name) => form.elements.namedItem(name)?.value?.trim() || "";
  const getChecked = (name) => form.querySelector(`[name="${name}"]:checked`)?.value || "";
  const message = () => text[language()];

  function showStep(index, moveFocus = true) {
    currentStep = Math.max(0, Math.min(index, panels.length - 1));
    highestStep = Math.max(highestStep, currentStep);
    panels.forEach((panel, panelIndex) => {
      panel.hidden = panelIndex !== currentStep;
      panel.setAttribute("aria-hidden", String(panelIndex !== currentStep));
    });
    progressButtons.forEach((button, buttonIndex) => {
      button.disabled = buttonIndex > highestStep;
      if (buttonIndex === currentStep) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    stepStatus.textContent = `${message().step(currentStep)} · ${message().labels[currentStep]}`;
    updateSummary();
    if (moveFocus) {
      const heading = panels[currentStep].querySelector("h3");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      panels[currentStep].scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function validateStep(index) {
    const panel = panels[index];
    const invalid = [...panel.querySelectorAll("input, select, textarea")].find((field) => field.willValidate && !field.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      return false;
    }
    return true;
  }

  function addSummaryRow(container, label, value) {
    if (!value) return;
    const wrapper = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    wrapper.append(term, description);
    container.append(wrapper);
  }

  function updateSummary() {
    if (!summary) return;
    const labels = message().summaryLabels;
    const colour = getChecked("colour") === "Custom colour"
      ? `${message().custom}${getValue("customColour") ? ` — ${getValue("customColour")}` : ""}`
      : translateValue(getChecked("colour"));
    const dimensions = getChecked("size") === "Custom dimensions"
      ? message().dimensions(getValue("width"), getValue("height"), getValue("depth"), getValue("dimensionUnit") || "cm")
      : "";
    const selectedMarket = marketSelect?.selectedOptions?.[0]?.textContent?.trim() || "Kenya";
    const values = [
      translateValue(getChecked("bagStyle")), translateValue(getChecked("material")), colour, translateValue(getChecked("size")), dimensions,
      getValue("handle"), getValue("compartments"), translateValue(getValue("closure")), getValue("lining"),
      getValue("additionalPockets"), getValue("personalisation"), translateValue(getChecked("budget")),
      getValue("description"), message().referenceCount(selectedFiles.length), getValue("customerName"),
      getValue("phone"), getValue("email"), translateValue(getValue("preferredContact")), getValue("instructions"), selectedMarket,
    ];
    summary.replaceChildren();
    values.forEach((value, index) => addSummaryRow(summary, labels[index], value));
  }

  function updateDynamicTranslations() {
    const lang = language();
    form.querySelectorAll("[data-placeholder-en][data-placeholder-sw]").forEach((field) => {
      field.placeholder = field.dataset[`placeholder${lang === "en" ? "En" : "Sw"}`];
    });
    document.querySelectorAll("[data-alt-en][data-alt-sw]").forEach((image) => {
      image.alt = image.dataset[`alt${lang === "en" ? "En" : "Sw"}`];
    });
  }

  function updateConditionalFields() {
    const customColour = getChecked("colour") === "Custom colour";
    const colourInput = form.elements.namedItem("customColour");
    form.querySelector("[data-custom-colour]").hidden = !customColour;
    colourInput.required = customColour;
    colourInput.setCustomValidity(customColour && !getValue("customColour") ? message().customColour : "");
    if (!customColour) colourInput.value = "";

    const customDimensions = getChecked("size") === "Custom dimensions";
    const dimensionGroup = form.querySelector("[data-custom-dimensions]");
    dimensionGroup.hidden = !customDimensions;
    dimensionGroup.querySelectorAll("input").forEach((field) => { field.required = customDimensions; });

    const emailInput = form.elements.namedItem("email");
    emailInput.required = getValue("preferredContact") === "Email";
    emailInput.setCustomValidity(emailInput.required && !getValue("email")
      ? message().emailRequired
      : (getValue("email") && !emailInput.validity.valid ? message().invalidEmail : ""));
  }

  function renderPreviews() {
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
    objectUrls = [];
    previews.replaceChildren();
    selectedFiles.forEach((file, index) => {
      const url = URL.createObjectURL(file);
      objectUrls.push(url);
      const item = document.createElement("figure");
      item.className = "custom-preview-item";
      const image = document.createElement("img");
      image.src = url;
      image.alt = "";
      const caption = document.createElement("figcaption");
      caption.textContent = file.name;
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "custom-preview-remove";
      removeButton.textContent = "×";
      removeButton.setAttribute("aria-label", message().removeImage(file.name));
      removeButton.addEventListener("click", () => {
        selectedFiles.splice(index, 1);
        const transfer = new DataTransfer();
        selectedFiles.forEach((selected) => transfer.items.add(selected));
        fileInput.files = transfer.files;
        renderPreviews();
        updateSummary();
      });
      item.append(image, caption, removeButton);
      previews.append(item);
    });
    if (selectedFiles.length) {
      const note = document.createElement("p");
      note.className = "custom-preview-note";
      note.textContent = message().selectedImages(selectedFiles.length);
      previews.append(note);
    }
  }

  function setFileError(error) {
    let status = form.querySelector("#custom-file-status");
    if (!status) {
      status = document.createElement("p");
      status.id = "custom-file-status";
      status.className = "custom-file-status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      fileInput.insertAdjacentElement("afterend", status);
    }
    status.textContent = error;
  }

  function onFilesChanged() {
    const files = [...(fileInput.files || [])];
    const valid = files.length <= 5 && files.every((file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 5 * 1024 * 1024);
    if (!valid) {
      selectedFiles = [];
      fileInput.value = "";
      setFileError(message().invalidFiles);
      renderPreviews();
      updateSummary();
      return;
    }
    selectedFiles = files;
    setFileError("");
    renderPreviews();
    updateSummary();
  }

  function whatsappMessage() {
    const sw = language() === "sw";
    const labels = sw
      ? ["Ombi maalum la begi", "Jina", "WhatsApp", "Barua pepe", "Njia ya mawasiliano", "Soko", "Aina ya begi", "Nyenzo", "Rangi", "Ukubwa", "Vipimo", "Vishikio/kamba", "Idadi ya sehemu", "Kufunga", "Kitambaa cha ndani", "Mifuko/maelezo", "Jina/chapa", "Makadirio ya bajeti", "Maelezo", "Picha za mfano"]
      : ["Custom bag enquiry", "Name", "WhatsApp", "Email", "Preferred contact", "Market", "Bag style", "Material", "Colour", "Size", "Dimensions", "Handle/strap", "Compartments", "Closure", "Lining", "Pockets/details", "Personalisation", "Budget guide", "Design notes", "Reference images"];
    const colour = getChecked("colour") === "Custom colour"
      ? `${sw ? "Rangi maalum" : "Custom colour"}${getValue("customColour") ? ` — ${getValue("customColour")}` : ""}`
      : translateValue(getChecked("colour"));
    const dimensions = getChecked("size") === "Custom dimensions"
      ? message().dimensions(getValue("width"), getValue("height"), getValue("depth"), getValue("dimensionUnit") || "cm")
      : "";
    const marketName = { KE: "Kenya", UG: "Uganda", TZ: "Tanzania" }[marketSelect?.value] || "Kenya";
    const values = [
      "", getValue("customerName"), getValue("phone"), getValue("email"), getValue("preferredContact"), marketName,
      translateValue(getChecked("bagStyle")), translateValue(getChecked("material")), colour, translateValue(getChecked("size")), dimensions,
      getValue("handle"), getValue("compartments"), translateValue(getValue("closure")), getValue("lining"),
      getValue("additionalPockets"), getValue("personalisation"), translateValue(getChecked("budget")),
      [getValue("description"), getValue("instructions")].filter(Boolean).join("\n"),
      selectedFiles.length ? (sw ? `Picha ${selectedFiles.length} zimechaguliwa; nitaziambatisha kando kwenye WhatsApp.` : `${selectedFiles.length} image(s) selected; I will attach them separately in WhatsApp.`) : "",
    ];
    return [
      message().greeting,
      ...values.slice(1).map((value, index) => value ? `${labels[index + 1]}: ${value}` : "").filter(Boolean),
      sw
        ? "Tafadhali jadili muundo, bei na muda wa uzalishaji nami. Haya ni maelezo ya ombi, si agizo lililothibitishwa."
        : "Please discuss the design, quote and production timing with me. This is an enquiry, not a confirmed order.",
    ].join("\n");
  }

  function submitEnquiry(event) {
    event.preventDefault();
    updateConditionalFields();
    if (!validateStep(4)) return;
    updateSummary();
    if (submitted) return;
    const number = "254792168578";
    const url = `https://wa.me/${number}?text=${encodeURIComponent(whatsappMessage())}`;
    submitted = true;
    const submitButton = form.querySelector(".custom-submit-button");
    submitButton.disabled = true;
    feedback.replaceChildren();
    feedback.hidden = false;
    const statusCopy = document.createElement("p");
    statusCopy.textContent = message().sent;
    const fallback = document.createElement("a");
    fallback.href = url;
    fallback.target = "_blank";
    fallback.rel = "noopener noreferrer";
    fallback.textContent = message().openWhatsApp;
    feedback.append(statusCopy, fallback);
    // Opened without "noopener" features so the call reports whether the tab opened; the opener link is cut right after.
    const whatsappTab = window.open(url, "_blank");
    if (!whatsappTab) {
      // Pop-up blocked: keep the in-page link so the customer can open WhatsApp themselves.
      fallback.focus();
      return;
    }
    whatsappTab.opener = null;
    window.location.assign("thank-you.html?request=custom");
  }

  // Once a draft has been opened, any edit makes it stale: clear the old link and allow a fresh draft.
  function resetSubmission() {
    if (!submitted) return;
    submitted = false;
    form.querySelector(".custom-submit-button").disabled = false;
    feedback.replaceChildren();
    feedback.hidden = true;
  }

  form.querySelectorAll("[data-next]").forEach((button) => button.addEventListener("click", () => {
    if (!validateStep(currentStep)) return;
    showStep(currentStep + 1);
  }));
  form.querySelectorAll("[data-back]").forEach((button) => button.addEventListener("click", () => showStep(currentStep - 1)));
  form.querySelectorAll("[data-step-link]").forEach((button) => button.addEventListener("click", () => {
    const target = Number(button.dataset.stepLink);
    if (target <= highestStep) showStep(target);
  }));
  form.querySelector("[data-edit-idea]")?.addEventListener("click", () => showStep(3));
  form.addEventListener("submit", submitEnquiry);
  form.addEventListener("input", () => {
    resetSubmission();
    updateConditionalFields();
    updateSummary();
  });
  form.addEventListener("change", () => {
    resetSubmission();
    updateConditionalFields();
    updateSummary();
  });
  fileInput?.addEventListener("change", onFilesChanged);
  marketSelect?.addEventListener("change", () => {
    resetSubmission();
    updateSummary();
  });

  const languageObserver = new MutationObserver(() => {
    updateDynamicTranslations();
    stepStatus.textContent = `${message().step(currentStep)} · ${message().labels[currentStep]}`;
    renderPreviews();
    updateSummary();
  });
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  updateDynamicTranslations();
  updateConditionalFields();
  updateSummary();
})();
