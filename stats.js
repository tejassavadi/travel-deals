(function () {
  "use strict";
  // Anonymous visit and click counts (owner, 19 Dec 2026: "track if somebody actually used the app, like clicked on a
  // link ... if people are actually opening the stuff and actually liking it"). Umami Cloud, no cookies. Off until
  // config.js has the owner's Umami website id. Events carry deal and page facts only: never an email, a name or a
  // phone number. Only the live site counts (data-domains), so a test on this computer adds nothing.
  var cfg = window.TDA_STATS || {}, pending = [];
  window.tdaTrack = function (name, data) {
    if (!cfg.umami) return;
    if (window.umami && window.umami.track) window.umami.track(name, data || {});
    else pending.push([name, data || {}]);
  };
  if (!cfg.umami) return;
  var s = document.createElement("script");
  s.defer = true;
  s.src = "https://cloud.umami.is/script.js";
  s.setAttribute("data-website-id", cfg.umami);
  s.setAttribute("data-domains", "tejassavadi.github.io");
  s.setAttribute("data-exclude-hash", "true");   // a member's "change your choices" link keeps its details after the #
  s.onload = function () {
    pending.splice(0).forEach(function (e) { window.umami && window.umami.track(e[0], e[1]); });
  };
  document.head.appendChild(s);
})();
