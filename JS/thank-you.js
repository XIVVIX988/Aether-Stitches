// Thank-you page: shows the next steps for the request just sent.
// checkout.js links here with ?request=order and custom-order.js with ?request=custom.
(() => {
  const type = new URLSearchParams(window.location.search).get("request");
  const steps = document.querySelector(`[data-request="${type === "custom" ? "custom" : "order"}"]`);
  // Visiting the page directly (no request type) shows the general message only.
  if (steps && (type === "order" || type === "custom")) steps.hidden = false;

  // "Go back to your request" returns to the form when there is one to return to; otherwise it goes home.
  document.querySelector("[data-history-back]")?.addEventListener("click", () => {
    if (document.referrer && new URL(document.referrer).origin === window.location.origin) window.history.back();
    else window.location.assign("index.html");
  });
})();
