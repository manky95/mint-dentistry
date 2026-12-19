/* ==========================================================================
   Mint Dentistry Pune - click tracking and WhatsApp ref codes
   - Pushes click_to_call and click_whatsapp to the dataLayer, unless the
     visitor has opted out (see consent.js). Review consent setup with a
     lawyer by April 2027.
   - Writes the WhatsApp ref code into links marked data-wa-msg.
     The code comes from ?ref= only if it is on the allow-list below;
     otherwise the page's own default (body data-ref-default) is used.
   No personal data is read or sent.
   ========================================================================== */
(function () {
  "use strict";

  var CODES = ["GADS-KOTH-KIDS", "GADS-KOTH-IMPL", "GADS-KOTH-BRAND", "GADS-KOTH-GEN", "WEB-KOTH"];
  var body = document.body;

  function pageVariant() {
    var v = body.getAttribute("data-variant");
    if (v) return v;
    var p = window.location.pathname.replace(/index\.html$/, "");
    return (p === "/" || p === "") ? "home" : "other";
  }

  var pageDefault = body.getAttribute("data-ref-default");
  var ref = "none";
  if (pageDefault) {
    var fromUrl = null;
    try { fromUrl = new URLSearchParams(window.location.search).get("ref"); } catch (e) {}
    ref = (fromUrl && CODES.indexOf(fromUrl) !== -1) ? fromUrl : pageDefault;
    if (CODES.indexOf(ref) === -1) ref = "WEB-KOTH";

    document.querySelectorAll("a[data-wa-msg]").forEach(function (a) {
      var num = a.getAttribute("data-wa-number") || "919005168008";
      if (!/^91\d{10}$/.test(num)) return;
      var msg = a.getAttribute("data-wa-msg") + " Ref: " + ref;
      a.href = "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
    });
  }

  function ctaLocation(el) {
    var tagged = el.closest("[data-cta]");
    if (tagged) return tagged.getAttribute("data-cta");
    if (el.closest(".dock")) return "sticky_bar";
    if (el.closest(".hero")) return "hero";
    if (el.closest(".footer, .cta-band")) return "footer";
    if (el.closest("#locations")) return "locations";
    if (el.closest(".site-header, .nav__drawer")) return "header";
    return "other";
  }

  function clinicFor(href) {
    if (href.indexOf("9005168008") !== -1) return "kothrud";
    if (href.indexOf("7709686905") !== -1) return "sadashiv_peth";
    return "unknown";
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="tel:"], a[href*="wa.me/"]');
    if (!a) return;
    if (!(window.mintConsent && window.mintConsent.granted())) return;
    var href = a.getAttribute("href") || "";
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: href.indexOf("tel:") === 0 ? "click_to_call" : "click_whatsapp",
      cta_location: ctaLocation(a),
      page_variant: pageVariant(),
      clinic: clinicFor(href),
      ref: ref
    });
  });
})();
