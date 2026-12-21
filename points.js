// The points and cards guide page (Elite): banks -> programmes with rates, steps per bank, good uses from India and
// the alliances, all from guides.json (config/points.toml). Values go in with textContent; links only to sources.
(function () {
  "use strict";
  var G = window.tdaGuide, el = G.el, $ = function (id) { return document.getElementById(id); };
  var ALLIANCES = ["Star Alliance", "oneworld", "SkyTeam"];

  function bankView(bank, g) {
    var box = $("bank"); box.textContent = "";
    var progs = {}; (g.programs || []).forEach(function (p) { progs[p.id] = p; });
    var rows = (g.transfers || []).filter(function (t) { return t.bank === bank; });
    var how = (g.howto || []).filter(function (h) { return h.bank === bank; });
    how.forEach(function (h) {
      var d = el("div", "way"); d.appendChild(el("h3", null, "How to move " + bank + " points (" + (h.cards || []).join(", ") + ")"));
      var ol = el("ol"); (h.steps || []).forEach(function (s) { ol.appendChild(el("li", null, s)); }); d.appendChild(ol);
      if (h.note) d.appendChild(el("p", "small", h.note));
      var src = el("p", "muted small", G.basis(h) + " · "); src.appendChild(G.link(h.source, "source")); d.appendChild(src);
      box.appendChild(d);
    });
    var wrap = el("div", "scroll"), t = el("table", "pts"), th = el("thead"), tr = el("tr");
    ["Programme", "Cards", "Rate (card : programme)", "Minimum, time, cap", "Where from"].forEach(function (x) { tr.appendChild(el("th", null, x)); });
    th.appendChild(tr); t.appendChild(th);
    var tb = el("tbody");
    rows.sort(function (a, b) { return (progs[a.program].kind + progs[a.program].name).localeCompare(progs[b.program].kind + progs[b.program].name); });
    rows.forEach(function (r) {
      var p = progs[r.program], row = el("tr");
      var c1 = el("td"); c1.appendChild(el("b", null, p.name)); c1.appendChild(el("div", "muted", p.kind === "hotel" ? "Hotel" : (p.alliance === "none" ? "Airline, no alliance" : p.alliance)));
      row.appendChild(c1);
      row.appendChild(el("td", null, (r.cards || []).join(", ")));
      var c3 = el("td", null, G.rate(r));
      if (r.until && r.then && new Date().toISOString().slice(0, 10) <= r.until) c3.appendChild(el("div", "muted", "until " + G.day(r.until) + ", then " + r.then[0] + " : " + r.then[1]));
      row.appendChild(c3);
      row.appendChild(el("td", "small", [r.minimum, r.time, r.cap].filter(Boolean).join(" · ") || "Not stated"));
      var c5 = el("td", "small", G.basis(r) + " · "); c5.appendChild(G.link(r.source, "source"));
      if (r.note) c5.appendChild(el("div", "muted", r.note));
      row.appendChild(c5);
      tb.appendChild(row);
    });
    t.appendChild(tb); wrap.appendChild(t); box.appendChild(wrap);
  }

  G.load().then(function (g) {
    $("state").textContent = "Last checked " + G.day(g.checked) + ". " + (g.transfers || []).length + " card-to-programme rates from " +
      Object.keys((g.transfers || []).reduce(function (m, t) { m[t.bank] = 1; return m; }, {})).length + " banks.";
    var banks = Object.keys((g.transfers || []).reduce(function (m, t) { m[t.bank] = (m[t.bank] || 0) + 1; return m; }, {}));
    var counts = (g.transfers || []).reduce(function (m, t) { m[t.bank] = (m[t.bank] || 0) + 1; return m; }, {});
    banks.sort(function (a, b) { return counts[b] - counts[a]; });
    var chips = $("banks");
    banks.forEach(function (b, i) {
      var c = el("button", "chip", b); c.type = "button"; c.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      c.onclick = function () {
        Array.prototype.forEach.call(chips.children, function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
        bankView(b, g);
      };
      chips.appendChild(c);
    });
    if (banks.length) bankView(banks[0], g);

    var progs = {}; (g.programs || []).forEach(function (p) { progs[p.id] = p; });
    (g.sweet_spots || []).forEach(function (s) {
      var li = el("li"); li.appendChild(el("b", null, s.title));
      li.appendChild(document.createTextNode(": " + s.points + (s.cash_note ? ", " + s.cash_note : "") + ". " + s.why));
      var need = G.pointsNeeded(s.points), bp = G.buyPrice(s.program, g);
      if (need && bp) li.appendChild(el("div", "small", "To buy " + need.toLocaleString("en-IN") + " points: about " + G.rupees(need * bp.inr) +
        (bp.row.kind === "sale" ? " in the sale until " + G.day(bp.row.ends) : " at the normal price") + ", plus the award's taxes."));
      var src = el("div", "muted small", (progs[s.program] || {}).name + " · " + G.basis(s) + " · "); src.appendChild(G.link(s.source, "source"));
      li.appendChild(src); $("spots").appendChild(li);
    });

    var sales = G.liveSales(g), ul = $("sales");
    if (!sales.length) ul.appendChild(el("li", "muted", "No points sale on our list is running today."));
    sales.forEach(function (b) {
      var li = el("li"); li.appendChild(el("b", null, (progs[b.program] || {}).name + ": "));
      li.appendChild(document.createTextNode(b.what + ", until " + G.day(b.ends) + ". About " + G.rupees(G.inr(b, g) * 1000) + " per 1,000 points" +
        (b.currency === "USD" ? " (US$" + (b.price_per_point * 1000).toFixed(2) + ")" : "") + (b.max_points ? ". Limit: " + b.max_points : "") + "."));
      var src = el("div", "muted small", G.basis(b) + " · "); src.appendChild(G.link(b.source, "source")); li.appendChild(src);
      ul.appendChild(li);
    });
    if ((g.fx || {}).usd_inr) $("fx").textContent = "Rupee prices use US$1 = ₹" + g.fx.usd_inr + " (RBI reference rate, " + G.day(g.fx.as_of) + "); your card adds its own exchange fee.";

    var tb = $("alliances").querySelector("tbody");
    ALLIANCES.concat(["none"]).forEach(function (al) {
      var airlines = Object.keys(g.airlines || {}).filter(function (k) { return g.airlines[k].alliance === al; });
      var reach = (g.programs || []).filter(function (p) {
        return p.kind === "airline" && (al === "none" ? airlines.some(function (k) { return g.airlines[k].program === p.id; }) : p.alliance === al);
      });
      var row = el("tr");
      row.appendChild(el("td", null, al === "none" ? "No alliance (own programme only)" : al));
      row.appendChild(el("td", "small", airlines.join(", ")));
      row.appendChild(el("td", "small", reach.map(function (p) { return p.name; }).join(", ") || "None on our list"));
      tb.appendChild(row);
    });
  }).catch(function () { $("state").textContent = "We couldn't load the guide just now. Try again in a minute."; });
})();
