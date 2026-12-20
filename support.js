// A floating support button on every page. The numbers come from the admin's settings, so a change there
// reaches this page without a new release; the built-in number is used when the API cannot be reached.
(function () {
  var API = "https://rwaqan-backend-production.up.railway.app";
  var FALLBACK = "+201024285147";
  var ar = document.documentElement.lang === "ar";
  var text = ar
    ? { open: "الدعم", title: "تواصل مع دعم العملاء", whatsapp: "واتساب", call: "اتصال", close: "إغلاق" }
    : { open: "Support", title: "Contact customer support", whatsapp: "WhatsApp", call: "Call", close: "Close" };

  var style = document.createElement("style");
  style.textContent =
    ".ama-support{position:fixed;inset-block-end:20px;inset-inline-end:20px;z-index:60;font-family:inherit}" +
    ".ama-support__btn{display:flex;align-items:center;gap:8px;border:0;cursor:pointer;border-radius:999px;padding:12px 18px;" +
    "background:#1F3A68;color:#fff;font-family:inherit;font-weight:600;font-size:15px;line-height:1;box-shadow:0 6px 20px rgba(20,39,72,.35)}" +
    ".ama-support__btn:focus-visible,.ama-support a:focus-visible{outline:3px solid #F5A524;outline-offset:2px}" +
    ".ama-support__panel{position:absolute;inset-block-end:58px;inset-inline-end:0;inline-size:min(260px,calc(100vw - 40px));background:#fff;" +
    "color:#142748;border-radius:16px;padding:16px;box-shadow:0 10px 30px rgba(20,39,72,.3);display:none}" +
    ".ama-support.open .ama-support__panel{display:block}" +
    ".ama-support__panel p{margin:0 0 10px;font-weight:700}" +
    ".ama-support__panel a{display:block;text-align:center;text-decoration:none;font-weight:600;padding:11px;border-radius:12px;margin-top:8px;" +
    "background:#1F3A68;color:#fff}.ama-support__panel a.wa{background:#0B7A3E}";
  document.head.appendChild(style);

  var box = document.createElement("div");
  box.className = "ama-support";
  box.innerHTML =
    '<div class="ama-support__panel" id="ama-support-panel" role="dialog" aria-label="' + text.title + '">' +
    "<p>" + text.title + '</p><a class="wa" rel="noopener"></a><a class="call"></a></div>' +
    '<button type="button" class="ama-support__btn" aria-expanded="false" aria-controls="ama-support-panel">' +
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
    '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>' + text.open + "</span></button>";
  document.body.appendChild(box);

  var wa = box.querySelector("a.wa"), call = box.querySelector("a.call"), btn = box.querySelector("button");
  function digits(n) { return String(n).replace(/\D/g, ""); }
  function set(numbers) {
    wa.href = "https://wa.me/" + digits(numbers.support_whatsapp || FALLBACK);
    wa.textContent = text.whatsapp;
    // A hotline such as 19999 has no country code; a mobile number keeps its +.
    var raw = String(numbers.support_phone || FALLBACK).trim();
    call.href = "tel:" + (raw.charAt(0) === "+" ? "+" : "") + digits(raw);
    call.textContent = text.call;
  }
  set({});
  var timer = new AbortController();
  setTimeout(function () { timer.abort(); }, 4000);
  fetch(API + "/config", { signal: timer.signal })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(set)
    .catch(function () {});

  function toggle(open) { box.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); }
  btn.addEventListener("click", function () { toggle(!box.classList.contains("open")); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });
  document.addEventListener("click", function (e) { if (!box.contains(e.target)) toggle(false); });
})();
