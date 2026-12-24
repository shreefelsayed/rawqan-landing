(function () {
  "use strict";

  var PLAY_BASE = "https://play.google.com/store/apps/details?id=com.rwaqan.customer";
  var IOS_URL = "https://apps.apple.com/eg/app/rwaqan/id6739463193";
  var BASE = "https://rawqan-landing.vercel.app";

  var i18n = {
    en: {
      eyebrow: "Supermarket on AMA",
      defaultTitle: "Add this supermarket in the app",
      subtitle: "Get the AMA app to order from this supermarket: delivery or pickup, paid in cash.",
      openApp: "Open in AMA",
      getItOn: "Get it on",
      downloadOn: "Download on the",
      aboutLink: "What is AMA?",
      playAria: "Get AMA on Google Play",
      iosAria: "Download AMA on the App Store",
      missingTitle: "Store unavailable",
      missingSub: "This store link is missing or no longer available. Ask your supermarket for its current QR code.",
      metaId: "Store ID: {id}",
      pageTitle: "{name} — AMA",
      unnamedTitle: "A supermarket on AMA",
      unnamedSub: "Open the AMA app to add it. If you are installing the app now, scan the code again afterwards.",
      copiedHint: "After installing, scan the code again",
      scanAgain: "On iPhone, scan the code again with your camera and AMA opens. Or type this code in the app: {id}"
    },
    ar: {
      eyebrow: "سوبر ماركت على AMA",
      defaultTitle: "ضيف السوبر ماركت ده في التطبيق",
      subtitle: "حمّل تطبيق AMA واطلب من السوبر ماركت ده: توصيل أو استلام، والدفع كاش.",
      openApp: "افتح في AMA",
      getItOn: "احصل عليه من",
      downloadOn: "حمّله من",
      aboutLink: "ما هو AMA؟",
      playAria: "حمّل AMA من Google Play",
      iosAria: "حمّل AMA من App Store",
      missingTitle: "المتجر غير متاح",
      missingSub: "رابط المتجر غير موجود أو لم يعد متاحًا. اطلب من السوبر ماركت الكود الحالي.",
      metaId: "معرّف المتجر: {id}",
      pageTitle: "{name} — AMA",
      unnamedTitle: "سوبر ماركت على AMA",
      unnamedSub: "افتح تطبيق AMA عشان تضيفه. ولو بتنزّل التطبيق دلوقتي، امسح الكود تاني بعدها.",
      copiedHint: "بعد التثبيت امسح الكود تاني",
      scanAgain: "على الآيفون، امسح الكود تاني بالكاميرا وAMA هيفتح. أو اكتب الكود ده في التطبيق: {id}"
    }
  };

  function parseStoreId() {
    var parts = window.location.pathname.replace(/\/+$/, "").split("/");
    var idx = parts.indexOf("b");
    if (idx >= 0 && parts[idx + 1]) {
      return decodeURIComponent(parts[idx + 1]).trim();
    }
    return "";
  }

  function qs(name) {
    try {
      return new URLSearchParams(window.location.search).get(name) || "";
    } catch (e) {
      return "";
    }
  }

  function applyLang(lang) {
    var dict = i18n[lang] || i18n.en;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      if (dict[key]) el.setAttribute("aria-label", dict[key]);
    });
    var toggle = document.getElementById("langToggle");
    if (toggle) {
      toggle.innerHTML = lang === "ar"
        ? "<b>عربي</b> · <span>EN</span>"
        : "<b>EN</b> · <span>عربي</span>";
    }
    return dict;
  }

  function detectLang() {
    var saved = "";
    try { saved = localStorage.getItem("rwaqan_store_lang") || ""; } catch (e) {}
    if (saved === "ar" || saved === "en") return saved;
    var nav = (navigator.language || "").toLowerCase();
    return nav.indexOf("ar") === 0 ? "ar" : "en";
  }

  function playUrlForStore(id) {
    if (!id) return PLAY_BASE;
    var referrer = "utm_source=qr&utm_medium=store&utm_content=" + encodeURIComponent(id);
    return PLAY_BASE + "&referrer=" + encodeURIComponent(referrer);
  }

  function stashClipboard(url) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(function () {});
      }
    } catch (e) {}
  }

  function showCopiedHint(dict) {
    var hint = document.getElementById("storeCopiedHint");
    if (!hint) return;
    hint.hidden = false;
    hint.textContent = dict.copiedHint;
  }

  var storeId = parseStoreId();
  var previewName = qs("n").trim();
  var previewCover = qs("c").trim();
  var lang = detectLang();
  var dict = applyLang(lang);

  var nameEl = document.getElementById("storeName");
  var subEl = document.getElementById("storeSub");
  var metaEl = document.getElementById("storeMeta");
  var coverEl = document.getElementById("storeCover");
  var cardEl = document.getElementById("storeCard");
  var openBtn = document.getElementById("openAppBtn");

  if (!storeId) {
    cardEl.classList.add("is-missing");
    nameEl.textContent = dict.missingTitle;
    subEl.textContent = dict.missingSub;
    openBtn.href = "../#download";
    openBtn.textContent = dict.openApp;
  } else {
    var deepLink = BASE + "/b/" + encodeURIComponent(storeId);
    var displayName = previewName || dict.unnamedTitle;
    nameEl.textContent = displayName;
    document.title = dict.pageTitle.replace("{name}", previewName || "AMA");
    if (!previewName) {
      subEl.textContent = dict.unnamedSub;
    }
    metaEl.hidden = false;
    metaEl.textContent = dict.metaId.replace("{id}", storeId);

    if (previewCover && /^https?:\/\//i.test(previewCover) && previewCover.length < 2000) {
      // Safe-ish CSS url: strip quotes/parens only; https already required.
      coverEl.classList.add("has-image");
      coverEl.style.backgroundImage = 'url("' + previewCover.replace(/["'()\\]/g, "") + '")';
    }

    // M1b: stash store URL so a fresh install can resume after download.
    stashClipboard(deepLink);

    document.querySelectorAll('a[href*="play.google.com"]').forEach(function (a) {
      a.href = playUrlForStore(storeId);
      a.addEventListener("click", function () {
        stashClipboard(deepLink);
        showCopiedHint(dict);
      });
    });
    document.querySelectorAll('a[href*="apps.apple.com"]').forEach(function (a) {
      a.href = IOS_URL;
      a.addEventListener("click", function () {
        stashClipboard(deepLink);
        showCopiedHint(dict);
      });
    });

    // A page cannot open an app through a link to its own address: the browser just loads the page again.
    // Set after the store badges above, which are found by the Play address this one also carries.
    // Android can be told which app to open; an iPhone needs the code scanned (or typed) again.
    var android = /Android/i.test(navigator.userAgent);
    openBtn.href = android
      ? deepLink.replace("https:", "intent:") + "#Intent;scheme=https;package=com.rwaqan.customer;S.browser_fallback_url=" +
        encodeURIComponent(playUrlForStore(storeId)) + ";end"
      : deepLink;

    openBtn.addEventListener("click", function (e) {
      stashClipboard(deepLink);
      if (android) return;
      e.preventDefault();
      showCopiedHint({ copiedHint: dict.scanAgain.replace("{id}", storeId) });
    });

    // Do NOT auto-navigate to the same HTTPS URL — when App Links are unverified
    // that reloads this interstitial in a loop. Rely on the Open CTA + badges.
  }

  document.getElementById("langToggle").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    try { localStorage.setItem("rwaqan_store_lang", lang); } catch (e) {}
    dict = applyLang(lang);
    if (!storeId) {
      nameEl.textContent = dict.missingTitle;
      subEl.textContent = dict.missingSub;
    } else if (previewName) {
      nameEl.textContent = previewName;
      document.title = dict.pageTitle.replace("{name}", previewName);
      subEl.textContent = dict.subtitle;
    } else {
      nameEl.textContent = dict.unnamedTitle;
      subEl.textContent = dict.unnamedSub;
      document.title = dict.pageTitle.replace("{name}", "AMA");
    }
    if (storeId) {
      metaEl.textContent = dict.metaId.replace("{id}", storeId);
    }
  });

  if (!storeId) {
    document.querySelectorAll('a[href*="play.google.com"]').forEach(function (a) {
      a.href = PLAY_BASE;
    });
    document.querySelectorAll('a[href*="apps.apple.com"]').forEach(function (a) {
      a.href = IOS_URL;
    });
  }
})();
