(function () {
  "use strict";
  // Colour options to compare (owner, 20 Dec 2026: "why did you choose this color combination? Give me some other
  // option"). Only a private preview (config.js `preview: true`) shows the switcher; the live site keeps the default.
  if (!(window.TDA_SIGNUP || {}).preview) return;
  // 20 Dec 2026, owner: "sunset coral is the one that is little nice ... monsoon teal is good ... tone it down ... make
  // a new one"; Marigold and Midnight gold dropped. All three are light, warm-paper backgrounds.
  var OPTS = [
    { id: "", name: "Soft coral", bg: "#c4472d", why: "Sunset coral, toned down: warm and holiday-like on a paper-white background, coral kept for buttons." },
    { id: "teal", name: "Monsoon teal", bg: "#1b6f68", why: "Calm sea-green on a cool white: careful and trusted, the quieter of the two." }
  ];
  var root = document.documentElement, cur = "";
  try { cur = localStorage.getItem("tda-palette") || ""; } catch (e) { cur = ""; }
  if (!OPTS.some(function (o) { return o.id === cur; })) cur = "";   // an old pick (marigold, midnight, indigo) is gone
  function set(id) {
    cur = id;
    if (id) root.setAttribute("data-palette", id); else root.removeAttribute("data-palette");
    try { localStorage.setItem("tda-palette", id); } catch (e) { /* no storage: this page only */ }
    var bar = document.getElementById("swatches");
    if (!bar) return;
    Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b.dataset.id === id ? "true" : "false"); });
    bar.querySelector("p").textContent = OPTS.filter(function (o) { return o.id === id; })[0].why;
  }
  set(cur);
  function draw() {
    var bar = document.createElement("div"); bar.id = "swatches"; bar.className = "swatches";
    bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Colour options (preview only)");
    OPTS.forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.dataset.id = o.id; b.textContent = o.name;
      b.style.background = o.bg; if (o.fg) b.style.color = o.fg; b.onclick = function () { set(o.id); };
      bar.appendChild(b);
    });
    bar.appendChild(document.createElement("p"));
    document.body.appendChild(bar);
    document.body.style.paddingBottom = "110px";
    set(cur);
  }
  if (document.body) draw(); else document.addEventListener("DOMContentLoaded", draw);
})();
