(function () {
  "use strict";
  // The full deals list (deals.json), filtered in the page. The filters live in the link (?from=BLR&q=goa), so a
  // search can be shared or bookmarked. Every value from the data goes in with textContent, never as HTML.
  var $ = function (id) { return document.getElementById(id); };
  window.tdaTrack = window.tdaTrack || function () {};   // stats.js missing: no counting, nothing breaks
  var form = $("filters"), all = [];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  var SYM = { USD: "$", EUR: "€", GBP: "£", AED: "AED ", SGD: "S$", CAD: "C$", AUD: "A$" };
  function money(n, cur) {   // a price in its own currency (INR: Indian grouping)
    cur = cur || "INR";
    if (cur === "INR") return "₹" + Number(n).toLocaleString("en-IN");
    return (SYM[cur] || cur + " ") + Number(n).toLocaleString("en-US");
  }
  function day(iso) { var p = iso.split("-"); return Number(p[2]) + " " + MONTHS[Number(p[1]) - 1] + " " + p[0]; }
  function ago(iso) {
    var h = Math.round((Date.now() - new Date(iso).getTime()) / 3600000);
    return h < 1 ? "just now" : h < 24 ? h + " h ago" : Math.round(h / 24) + " days ago";
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function card(d) {
    var c = el("div", "card" + (d.grade === "great" ? " great" : ""));
    var pic = window.tdaPicture ? window.tdaPicture(d.to, d.to_name) : null;   // only ever of the destination (photos.js)
    if (pic) c.appendChild(pic);
    c.appendChild(el("div", "route", d.from_name + " → " + d.to_name + " (" + d.to + ")"));
    var trip = d.ret ? "Return, " + day(d.out) + " to " + day(d.ret) : "One way, " + day(d.out);
    if (d.cabin && d.cabin !== "economy") trip += ", " + d.cabin;
    c.appendChild(el("div", "muted", trip));
    var p = el("div", "price");
    p.appendChild(el("strong", null, money(d.price, d.currency)));
    p.appendChild(document.createTextNode(" usually " + money(d.usual, d.currency) + " · "));
    p.appendChild(el("span", "pct", d.pct + "% less"));
    c.appendChild(p);
    var stops = d.stops_text || (d.stops === 0 ? "nonstop" : d.stops + " stop" + (d.stops > 1 ? "s" : ""));
    c.appendChild(el("div", "muted", (d.airline ? d.airline + " · " : "") + stops + " · found " + ago(d.first_found || d.found) +
      (d.checked ? " · last checked " + ago(d.checked) : "")));
    if (d.long_wait) c.appendChild(el("div", "note", "⚠ Long wait at a stop: check the times before you book."));
    if (d.note) c.appendChild(el("div", "note", d.note));
    var facts = { deal: key(d), route: d.from + "-" + d.to, pct: d.pct, price: d.price };
    if (window.tdaProof) {   // the proof (proof.js, 21 Dec 2026): open, not hidden
      var more = el("details", "proofbox");
      more.appendChild(el("summary", null, "Price history and when we checked"));
      more.addEventListener("toggle", function () { if (more.open && more.children.length === 1) more.appendChild(window.tdaProof(d, all)); }, { once: false });
      c.appendChild(more);
    }
    if (/^https:\/\/www\.google\.com\/travel\//.test(d.link || "")) {
      // our "still there?" page first (go.html: the last check and, where it is set up, a live one), then Google Flights
      var a = el("a", "btn", "Check it's still there");
      a.href = "go.html?" + new URLSearchParams({ d: d.key || key(d) + "-" + (d.cabin || "economy"), src: "site", to: d.link }).toString();   // the key as tda/models.py Query.key
      a.addEventListener("click", function () { window.tdaTrack("deal-click", facts); });
      c.appendChild(a);
    }
    c.appendChild(votes(facts));
    return c;
  }

  // "Good deal?" 👍 / 👎: one vote per deal on this phone (kept in this browser only), counted anonymously
  function key(d) { return d.from + "-" + d.to + "-" + d.out + "-" + (d.ret || "ow"); }
  function votes(facts) {
    var box = el("div", "votes"), saved = {};
    if (!(window.TDA_STATS || {}).umami) return box;   // no counting set up: no buttons that would record nothing
    try { saved = JSON.parse(localStorage.getItem("tda.votes") || "{}"); } catch (e) { saved = {}; }
    function done(v) { box.textContent = ""; box.appendChild(el("span", "muted", v === "up" ? "👍 Thanks: noted." : "👎 Thanks: noted.")); }
    if (saved[facts.deal]) { done(saved[facts.deal]); return box; }
    box.appendChild(el("span", "muted", "Good deal for you? "));
    [["up", "👍"], ["down", "👎"]].forEach(function (v) {
      var b = el("button", "vote", v[1]);
      b.type = "button"; b.setAttribute("aria-label", v[0] === "up" ? "Yes, good deal" : "Not for me");
      b.onclick = function () {
        saved[facts.deal] = v[0];
        try { localStorage.setItem("tda.votes", JSON.stringify(saved)); } catch (e) { /* private mode: still counted */ }
        window.tdaTrack("deal-vote", { deal: facts.deal, route: facts.route, vote: v[0] });
        done(v[0]);
      };
      box.appendChild(b);
    });
    return box;
  }

  function read() {
    var v = {};
    Array.prototype.forEach.call(form.elements, function (e) { if (e.name) v[e.name] = e.value.trim(); });
    return v;
  }
  function toLink(v) {
    var q = Object.keys(v).filter(function (k) { return v[k] && !(k === "sort" && v[k] === "saving"); })
      .map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(v[k]); }).join("&");
    history.replaceState(null, "", q ? "?" + q : location.pathname);
  }
  function fromLink() {
    new URLSearchParams(location.search).forEach(function (val, k) { if (form.elements[k]) form.elements[k].value = val; });
  }

  function cityCurrency(code) {   // the currency of the chosen home city's deals (INR when none is chosen)
    for (var i = 0; i < all.length; i++) if (all[i].from === code) return all[i].currency || "INR";
    return "INR";
  }
  function show() {
    var v = read(), q = v.q.toLowerCase(), max = Number(v.max) || 0, cur = cityCurrency(v.from);
    $("maxlabel").textContent = "Up to (" + (cur === "INR" ? "₹" : (SYM[cur] || cur).trim()) + ")";
    var list = all.filter(function (d) {
      return (!v.from || d.from === v.from) && (!v.where || (v.where === "india") === d.india) &&
        (!q || (d.to_name + " " + d.to).toLowerCase().indexOf(q) >= 0) && (!v.month || d.out.slice(0, 7) === v.month) &&
        (!max || ((d.currency || "INR") === cur && d.price <= max)) && (!v.trip || (v.trip === "return") === !!d.ret);
    });
    var by = {
      saving: function (a, b) { return b.pct - a.pct; }, price: function (a, b) { return a.price - b.price; },
      date: function (a, b) { return a.out < b.out ? -1 : a.out > b.out ? 1 : 0; },
      "new": function (a, b) { return a.found < b.found ? 1 : a.found > b.found ? -1 : 0; }
    }[v.sort] || function () { return 0; };
    list.sort(by);
    $("count").textContent = list.length + " of " + all.length + " deals";
    var box = $("list");
    box.textContent = "";
    if (!list.length) box.appendChild(el("p", "muted", "Nothing matches. Clear a filter, or sign up and we will email you when there is."));
    list.forEach(function (d) { box.appendChild(card(d)); });
    toLink(v);
  }

  fetch("deals.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
    all = j.deals || [];
    $("updated").textContent = "Updated " + ago(j.updated) + " · " + all.length + " deals";
    var cities = {}, months = {};
    all.forEach(function (d) { cities[d.from] = d.from_name; months[d.out.slice(0, 7)] = true; });
    Object.keys(cities).sort().forEach(function (c) { $("from").appendChild(new Option(cities[c], c)); });
    Object.keys(months).sort().forEach(function (m) {
      $("month").appendChild(new Option(MONTHS[Number(m.slice(5)) - 1] + " " + m.slice(0, 4), m));
    });
    fromLink();
    show();
  }).catch(function () { $("updated").textContent = "The list could not be loaded. Try again in a minute."; });

  var searchTimer;
  function searched() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      var v = read(), used = {};
      Object.keys(v).forEach(function (k) { if (v[k] && !(k === "sort" && v[k] === "saving")) used[k] = v[k].slice(0, 40); });
      if (Object.keys(used).length) window.tdaTrack("deal-search", used);
    }, 2000);
  }
  form.addEventListener("input", function () { show(); searched(); });
  form.addEventListener("change", function () { show(); searched(); });
  $("clear").onclick = function () { form.reset(); show(); };
  $("more").onclick = function () {   // phones show two filters until this is tapped (style.css, 20 Dec 2026)
    var open = form.classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
    this.textContent = open ? "Fewer filters" : "More filters";
  };
})();
