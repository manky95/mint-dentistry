/* ==========================================================================
   Mint Dentistry Pune - cookie notice + Google Tag Manager loader
   REVIEW CONSENT SETUP WITH A LAWYER BY APRIL 2027
   (India's DPDP Rules on notice and consent come into force on 13 May 2027.)
   This set-up was chosen by the clinic's doctors. It is not legal advice.

   How it works (changed 19 December 2026):
   - Visit statistics and Google Ads measurement run from the first page view.
     analytics_storage, ad_storage and ad_user_data start as granted.
     ad_personalization is DENIED AT ALL TIMES (no remarketing, no personalised ads).
   - A short information notice offers "OK" and "Opt out".
   - If a visitor opts out, every consent type is denied, Google cookies are
     deleted, Google Tag Manager is not loaded, and the choice is remembered.
   - Call and WhatsApp links never depend on this script.
   The notice choice is kept in localStorage ("mint_notice") for 12 months.
   The old Accept and Decline banner stored "mint_consent": an old Decline is
   honoured as an opt out; an old Accept sees the new notice once.
   ========================================================================== */
(function () {
  "use strict";

  var GTM_ID = "GTM-NC72HP57";
  var KEY = "mint_notice";
  var OLD_KEY = "mint_consent";
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000; /* 12 months, then the notice shows again */

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  /* ---------- Stored choice ---------- */
  function readJSON(k) {
    try { return JSON.parse(window.localStorage.getItem(k)); } catch (e) { return null; }
  }
  function fresh(v) { return v && typeof v.t === "number" && Date.now() - v.t < MAX_AGE; }
  function saveChoice(optOut, t) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ o: !!optOut, t: t || Date.now() }));
      return true;
    } catch (e) { return false; }   /* storage blocked: the choice lasts for this page view only */
  }

  var acknowledged = false;
  var optedOut = false;
  (function load() {
    var v = readJSON(KEY);
    var old = readJSON(OLD_KEY);
    if (fresh(v) && typeof v.o === "boolean") {
      acknowledged = true; optedOut = v.o;
    } else if (fresh(old) && old.c === "denied") {
      acknowledged = true; optedOut = true;          /* honour an old Decline */
      saveChoice(true, old.t);
    }
    if (old) { try { window.localStorage.removeItem(OLD_KEY); } catch (e) {} }
  })();

  /* ---------- Consent Mode defaults, set before any tag loads ---------- */
  gtag("consent", "default", optedOut ? {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    functionality_storage: "denied",
    personalization_storage: "denied",
    security_storage: "granted"
  } : {
    ad_storage: "granted",
    analytics_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "denied",     /* never: no remarketing or personalised ads */
    functionality_storage: "denied",
    personalization_storage: "denied",
    security_storage: "granted"
  });
  gtag("set", "ads_data_redaction", true);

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

  /* tracking is on unless the visitor has opted out */
  window.mintConsent = {
    granted: function () { return !optedOut; }
  };

  if (!optedOut) loadGTM();

  /* ---------- Notice ---------- */
  var notice;
  function render() {
    if (!notice) {
      notice = document.createElement("div");
      notice.className = "consent";
      notice.setAttribute("role", "region");
      notice.setAttribute("aria-label", "Cookie notice");
      notice.addEventListener("click", function (e) {
        var b = e.target.closest("[data-act]");
        if (!b) return;
        act(b.getAttribute("data-act"));
      });
      document.body.appendChild(notice);
    }
    notice.innerHTML = optedOut
      ? '<p class="consent__text">You have opted out of visit statistics and Google Ads measurement on this device. ' +
        '<a href="/privacy-policy/">Privacy Policy</a></p>' +
        '<div class="consent__btns">' +
        '<button type="button" class="btn btn--primary" data-act="optin">Opt in again</button>' +
        '<button type="button" class="consent__link" data-act="close">Close</button></div>'
      : '<p class="consent__text">We use cookies for visit statistics and to measure whether Google Ads are working. ' +
        '<a href="/privacy-policy/">Privacy Policy</a></p>' +
        '<div class="consent__btns">' +
        '<button type="button" class="btn btn--primary" data-act="ok">OK</button>' +
        '<button type="button" class="consent__link" data-act="optout">Opt out</button></div>';
    notice.hidden = false;
  }
  function hide() { if (notice) notice.hidden = true; }

  function act(a) {
    if (a === "ok") {
      acknowledged = true;
      saveChoice(false);
      hide();
    } else if (a === "close") {
      hide();
    } else if (a === "optout") {
      optedOut = true;
      acknowledged = true;
      var stored = saveChoice(true);
      gtag("consent", "update", { ad_storage: "denied", analytics_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      clearGoogleCookies();
      hide();
      if (gtmLoaded && stored) window.location.reload();   /* stop tags that are already running */
    } else if (a === "optin") {
      optedOut = false;
      acknowledged = true;
      saveChoice(false);
      gtag("consent", "update", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "denied" });
      loadGTM();
      hide();
    }
  }

  function init() {
    if (!acknowledged) render();
    document.addEventListener("click", function (e) {
      var s = e.target.closest("[data-cookie-settings]");
      if (s) { e.preventDefault(); render(); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
