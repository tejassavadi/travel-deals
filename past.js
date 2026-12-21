(function () {
  "use strict";
  // The public past-deals page (owner, 21 Dec 2026: people should judge before they pay): every deal of the last 90
  // days from deals.json "past" (tda/public.py past()), gone ones too, with how long each lasted by our checks. The
  // totals are counted from the same list, never typed in. Every value goes in with textContent.
  var $ = function (id) { return document.getElementById(id); };
  var SYM = { USD: "$", EUR: "€", GBP: "£", AED: "AED ", SGD: "S$", CAD: "C$", AUD: "A$" };
  function money(n, cur) {
    cur = cur || "INR";
    if (cur === "INR") return "₹" + Number(n).toLocaleString("en-IN");
    return (SYM[cur] || cur + " ") + Number(n).toLocaleString("en-US");
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function lasted(h) { return h < 1 ? "under an hour" : h < 48 ? h + " h" : Math.round(h / 24) + " days"; }
  var all = [], city = "";
  function draw() {
    var list = all.filter(function (d) { return !city || d.from === city; });
    var sums = $("sums"); sums.textContent = "";
    var inr = list.filter(function (d) { return d.currency === "INR"; });
    var avg = list.length ? Math.round(list.reduce(function (s, d) { return s + d.pct; }, 0) / list.length) : 0;
    var gap = inr.reduce(function (s, d) { return Math.max(s, d.usual - d.price); }, 0);
    [[String(list.length), "deals in 90 days"], [avg + "%", "below usual, on average"], [gap ? money(gap, "INR") : "–", "biggest gap below usual"]]
      .forEach(function (x) { var b = el("div", "sum"); b.appendChild(el("b", null, x[0])); b.appendChild(el("span", null, x[1])); sums.appendChild(b); });
    var body = $("rows"); body.textContent = "";
    list.forEach(function (d) {
      var tr = el("tr", d.gone ? "gone" : "");
      tr.appendChild(el("td", null, (d.first_found || "").slice(0, 10)));
      tr.appendChild(el("td", null, d.from_name + " → " + d.to_name));
      tr.appendChild(el("td", null, (d.ret ? d.out + " – " + d.ret : d.out + ", one way") + (d.cabin !== "economy" ? ", " + d.cabin : "")));
      tr.appendChild(el("td", null, money(d.price, d.currency)));
      tr.appendChild(el("td", null, money(d.usual, d.currency)));
      tr.appendChild(el("td", "pct", d.pct + "%"));
      tr.appendChild(el("td", null, d.gone ? "trip date passed" : lasted(d.lasted_h)));
      body.appendChild(tr);
    });
    Array.prototype.forEach.call($("cities").children, function (b) { b.setAttribute("aria-pressed", b.dataset.c === city ? "true" : "false"); });
  }
  fetch("deals.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
    all = j.past || [];
    var cities = { "": "All cities" };
    all.forEach(function (d) { cities[d.from] = d.from_name; });
    Object.keys(cities).forEach(function (c) {
      var b = el("button", "chip", cities[c]); b.type = "button"; b.dataset.c = c;
      b.onclick = function () { city = c; draw(); };
      $("cities").appendChild(b);
    });
    draw();
  }).catch(function () { $("sums").textContent = "The list could not be loaded. Try again in a minute."; });
})();
