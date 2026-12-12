/* ==========================================================================
   Mint Dentistry Pune - cookie consent + Google Tag Manager loader
   Google Consent Mode v2, "basic" set-up:
   - every consent type starts as denied;
   - Google Tag Manager is NOT loaded until the visitor clicks Accept;
   - Call and WhatsApp links never depend on this script.
   The choice is kept in localStorage ("mint_consent") for 12 months.
   ========================================================================== */
(function () {
  "use strict";

  var GTM_ID = "GTM-NC72HP57";              /* replace with the real container ID */
  var KEY = "mint_consent";
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000; /* 12 months, then ask again */

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag("consent", "default", {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    functionality_storage: "denied",
    personalization_storage: "denied",
    security_storage: "granted"
  });
  gtag("set", "ads_data_redaction", true);

  function readChoice() {
    try {
      var v = JSON.parse(window.localStorage.getItem(KEY));
      if (v && (v.c === "granted" || v.c === "denied") && Date.now() - v.t < MAX_AGE) return v.c;
    } catch (e) { /* storage blocked: treat as no choice */ }
    return null;
  }
  function saveChoice(c) {
    try { window.localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
  }

  var gtmLoaded = false;
  function loadGTM() {
    if (gtmLoaded || !/^GTM-[A-Z0-9]+$/.test(GTM_ID) || GTM_ID.indexOf("XXXX") !== -1) return;
    gtmLoaded = true;
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
    document.head.appendChild(s);
  }

  function grant() {
    gtag("consent", "update", {
      ad_storage: "granted",
      analytics_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "denied"      /* never: no remarketing or personalised ads */
    });
    loadGTM();
  }

  function clearGoogleCookies() {
    var host = window.location.hostname;
    var domains = ["", host, "." + host, "." + host.replace(/^www\./, "")];
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^(_ga|_gid|_gat|_gcl_|_gac_)/.test(name)) {
        domains.forEach(function (d) {
          document.cookie = name + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
        });
      }
    });
  }

  var current = readChoice();

  window.mintConsent = {
    granted: function () { return current === "granted"; }
  };

  /* ---------- Banner ---------- */
  var banner;
  function buildBanner() {
    banner = document.createElement("div");
    banner.className = "consent";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Cookie choice");
    banner.innerHTML =
      '<p class="consent__text">We use cookies for website analytics and to measure our Google ads, ' +
      'only if you accept. Calls and WhatsApp work either way. ' +
      '<a href="/cookie-policy/">Cookie Policy</a></p>' +
      '<div class="consent__btns">' +
      '<button type="button" class="btn btn--ghost" data-consent="denied">Decline</button>' +
      '<button type="button" class="btn btn--primary" data-consent="granted">Accept</button>' +
      "</div>";
    banner.addEventListener("click", function (e) {
      var b = e.target.closest("[data-consent]");
      if (!b) return;
      choose(b.getAttribute("data-consent"));
    });
    document.body.appendChild(banner);
  }
  function showBanner() {
    if (!banner) buildBanner();
    banner.hidden = false;
  }
  function hideBanner() { if (banner) banner.hidden = true; }

  function choose(c) {
    var wasGranted = current === "granted";
    current = c;
    saveChoice(c);
    hideBanner();
    if (c === "granted") {
      grant();
    } else {
      gtag("consent", "update", { ad_storage: "denied", analytics_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      clearGoogleCookies();
      if (wasGranted && gtmLoaded) window.location.reload();   /* stop tags already running */
    }
  }

  function init() {
    if (current === "granted") grant();
    if (!current) showBanner();
    document.addEventListener("click", function (e) {
      var s = e.target.closest("[data-cookie-settings]");
      if (s) { e.preventDefault(); showBanner(); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
