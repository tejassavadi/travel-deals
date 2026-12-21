(function () {
  "use strict";
  // Colour options were compared in private previews (20 Dec 2026). The owner's choice (21 Dec 2026): one palette with
  // coral and monsoon teal together ("a website which is both coral and ... monsoon teal"), in style.css. Nothing to
  // switch any more; this file stays so a cached page that still loads it finds it.
  if (!(window.TDA_SIGNUP || {}).preview) return;
  try { localStorage.removeItem("tda-palette"); } catch (e) { /* no storage */ }
  document.documentElement.removeAttribute("data-palette");
})();
