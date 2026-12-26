// The hand-kept guides beside a deal (owner, 20 Dec 2026: "hotel, points based travel, credit card based travel,
// airline points based travel, how to convert ... experiences based on the trip they're selecting"). Data: guides.json,
// built from config/points.toml and config/experiences.toml (tools/build_guides.py). No search, nothing sent.
// window.tdaGuide.load() fetches it once; .things(d, g) and .points(d, g) give a section for a deal, or null.
// Every value goes in with textContent; links only to a row's own https source.
(function () {
  "use strict";
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var ALLIANCES = ["Star Alliance", "oneworld", "SkyTeam"];
  var cache = null;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function link(href, text) {
    var a = el("a", null, text);
    if (/^https:\/\//.test(href || "")) { a.href = href; a.rel = "noopener nofollow"; a.target = "_blank"; }
    return a;
  }
  function day(iso) {   // "2026-12-21 (read)" or "2026-12" -> "21 Dec 2026" / "Dec 2026"
    var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(String(iso || ""));
    if (!m) return String(iso || "");
    return (m[3] ? Number(m[3]) + " " : "") + MONTHS[Number(m[2]) - 1] + " " + m[1];
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function ratio(t, on) {   // a row with `until` switches to `then` the day after
    if (t.until && t.then && t.then.length === 2 && (on || today()) > t.until) return t.then;
    return [t.bank_points, t.partner_points];
  }
  function rate(t, on) { var r = ratio(t, on); return r[0] + " : " + r[1]; }
  // "Read on the bank's or programme's own page" vs "from a card blog": every number says which (never a guess as fact)
  function basis(x) {
    return x.verified ? "read on the official page, " + day(x.as_of) : "from a blog, " + day(x.as_of) + ": check the " + (x.bank ? "bank's" : "programme's") + " page first";
  }

  function load() {
    if (!cache) cache = fetch("guides.json", { cache: "no-store" }).then(function (r) { return r.json(); });
    return cache;
  }

  function airlineOf(name, g) {   // the first airline on our list in the deal's text; the longer name wins at a tie
    var low = String(name || "").toLowerCase(), best = null;
    Object.keys(g.airlines || {}).forEach(function (k) {
      var i = low.indexOf(k.toLowerCase());
      if (i < 0) return;
      if (!best || i < best.i || (i === best.i && k.length > best.k.length)) best = { i: i, k: k };
    });
    return best ? { name: best.k, a: g.airlines[best.k] } : null;
  }
  function programsFor(airline, g) {
    var hit = airlineOf(airline, g);
    if (!hit) return [];
    var progs = (g.programs || []).filter(function (p) { return p.kind === "airline"; });
    var out = [], seen = {};
    progs.forEach(function (p) {
      if (p.id === hit.a.program) {
        out.push({ p: p, why: p.name.toLowerCase().indexOf(hit.name.toLowerCase()) >= 0 ? "its own programme" : hit.name + "'s own programme" });
        seen[p.id] = 1;
      }
    });
    if (ALLIANCES.indexOf(hit.a.alliance) >= 0) progs.forEach(function (p) {
      if (!seen[p.id] && p.alliance === hit.a.alliance) { out.push({ p: p, why: hit.a.alliance + ", like " + hit.name }); seen[p.id] = 1; }
    });
    progs.forEach(function (p) {
      if (!seen[p.id] && (p.partners || []).some(function (x) { return x.toLowerCase() === hit.name.toLowerCase(); })) {
        out.push({ p: p, why: "a partner of " + hit.name }); seen[p.id] = 1;
      }
    });
    return out;
  }
  function transfersTo(id, g) {   // official-page rows first, then the most partner points per card point
    return (g.transfers || []).filter(function (t) { return t.program === id; }).sort(function (a, b) {
      if (!!a.verified !== !!b.verified) return a.verified ? -1 : 1;
      var ra = ratio(a), rb = ratio(b);
      return rb[1] / rb[0] - ra[1] / ra[0];
    });
  }


  // Buying points (config/points.toml [[buy_points]]): a live sale or the standard price, in rupees a point
  var EUROPE = ["United Kingdom", "France", "Germany", "Netherlands", "Italy", "Spain", "Portugal", "Switzerland",
    "Austria", "Belgium", "Luxembourg", "Ireland", "Denmark", "Norway", "Sweden", "Finland", "Iceland", "Poland",
    "Czechia", "Czech Republic", "Greece", "Malta", "Cyprus", "Hungary", "Croatia", "Romania", "Moldova", "Turkey"];
  function inr(row, g) { return row.price_per_point * (row.currency === "USD" ? ((g.fx || {}).usd_inr || 0) : 1); }
  function liveSales(g, on) {
    on = on || today();
    return (g.buy_points || []).filter(function (b) { return b.kind === "sale" && b.ends >= on && (!b.starts || b.starts <= on); })
      .sort(function (a, b) { return a.ends < b.ends ? -1 : 1; });
  }
  function buyPrice(id, g, on) {
    var live = liveSales(g, on), rows = (g.buy_points || []).filter(function (b) {
      return b.program === id && (b.kind === "standard" || live.indexOf(b) >= 0); });
    if (!rows.length) return null;
    var best = rows.reduce(function (a, b) { return inr(b, g) < inr(a, g) ? b : a; });
    return { row: best, inr: inr(best, g) };
  }
  function pointsNeeded(text) {
    var t = String(text || ""); if (/^dynamic/i.test(t)) return null;
    var m = /(\d{1,3}(?:,\d{2,3})+|\d{4,})/.exec(t); return m ? Number(m[1].replace(/,/g, "")) : null;
  }
  function spotFor(d, id, g) {   // a good-value redemption on this deal's route and cabin, for this programme
    var country = String(d.to_name || "").split(", ").pop();
    return (g.sweet_spots || []).filter(function (s) {
      if (s.program !== id || (s.cabin !== (d.cabin || "economy")) || (s.from || []).indexOf(d.from) < 0) return false;
      return (s.to || []).some(function (t) { return t === d.to || (t === "domestic" && d.india) || (t === "Europe" && EUROPE.indexOf(country) >= 0); });
    })[0] || null;
  }
  function rupees(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  function buyLine(id, g) {   // "Buying them: sale until 31 Dec, about ₹1,280 per 1,000 (80% bonus)"
    var bp = buyPrice(id, g); if (!bp) return null;
    var r = bp.row, e = el("li", "small");
    e.appendChild(el("b", null, r.kind === "sale" ? "Points sale on now: " : "Buying the points: "));
    e.appendChild(document.createTextNode((r.kind === "sale" ? r.what + ", until " + day(r.ends) + ". " : "") +
      "About " + rupees(bp.inr * 1000) + " per 1,000" + (r.currency === "USD" ? " (US$" + (r.price_per_point * 1000).toFixed(2) + ")" : "") + "."));
    var n = el("span", "muted", " " + basis(r) + " · "); n.appendChild(link(r.source, "source")); e.appendChild(n);
    return e;
  }
  function versus(d, id, g) {   // points against cash for this deal, where a listed redemption fits its route
    var sp = spotFor(d, id, g), need = sp && pointsNeeded(sp.points), bp = buyPrice(id, g);
    if (!need || !bp || (d.currency && d.currency !== "INR")) return null;
    var n = d.ret ? need * 2 : need, cost = n * bp.inr, e = el("li", "small"), least = /\bfrom\b/i.test(sp.points);
    e.appendChild(el("b", null, "Points or cash? "));
    e.appendChild(document.createTextNode("This route is " + (least ? "at least " : "about ") + n.toLocaleString("en-IN") + " points" +
      (d.ret ? " return" : " one way") + " (" + sp.points + "). Bought at " + rupees(bp.inr * 1000) + " per 1,000 that is " +
      (least ? "at least " : "about ") + rupees(cost) + " plus the award's taxes, against " + rupees(d.price) + " cash: " +
      (cost >= d.price ? "cash is cheaper." : least ? "points can be cheaper; check the seat's points price first." : "points look cheaper if you find a seat.")));
    var nn = el("span", "muted", " " + basis(sp) + " · "); nn.appendChild(link(sp.source, "source")); e.appendChild(nn);
    return e;
  }

  // "While you're there": 3-4 things at the deal's destination (Plus)
  function things(d, g) {
    var code = (g.aliases || {})[d.to] || d.to, p = (g.places || {})[code] || (g.places || {})[d.to];
    if (!p) return null;
    var s = el("section", "guide");
    var h = el("h2", null, "While you're there"); h.appendChild(el("span", "tag", "Plus")); s.appendChild(h);
    var ul = el("ul", "things");
    p.items.forEach(function (i) {
      var li = el("li"); li.appendChild(el("b", null, i.name)); li.appendChild(document.createTextNode(": " + i.what));
      if (i.when) li.appendChild(el("span", "muted", " (" + i.when + ")"));
      ul.appendChild(li);
    });
    s.appendChild(ul);
    if (p.veg) s.appendChild(el("p", "small", "Food: " + p.veg));
    var src = el("p", "muted small", "Picked by hand for " + p.name + " from ");
    src.appendChild(link(p.source, p.source.indexOf("wikivoyage") >= 0 ? "Wikivoyage" : p.source.indexOf("wikipedia") >= 0 ? "Wikipedia" : "the tourism board's page"));
    src.appendChild(document.createTextNode(", checked " + day(p.checked) + "."));
    s.appendChild(src);
    return s;
  }

  // "On by train or bus" (config/laststretch.toml, Plus): towns with no useful airport near this deal's airport. How to
  // go on and when train bookings open for this trip; never a fare or a time (we don't have them).
  var RAIL_DAYS = 60;   // trains open for booking 60 days before the journey
  function onward(d, g) {
    var list = (g.towns || []).filter(function (t) { return t.airports.indexOf(d.to) >= 0; });
    if (!list.length) return null;
    var s = el("section", "guide"), h = el("h2", null, "Going further by train or bus"), ul = el("ul", "things"), rail = false;
    h.appendChild(el("span", "tag", "Plus")); s.appendChild(h);
    list.forEach(function (t) {
      var li = el("li"); li.appendChild(el("b", null, t.name));
      li.appendChild(document.createTextNode(": " + t.known_for + ". " + t.how + "." + (t.station ? " Railway station: " + t.station + "." : "") + " "));
      li.appendChild(link(t.source, "source"));
      rail = rail || !!t.station; ul.appendChild(li);
    });
    s.appendChild(ul);
    if (rail && /^\d{4}-\d\d-\d\d$/.test(d.out || "")) {
      var open = new Date(Date.parse(d.out + "T00:00:00Z") - RAIL_DAYS * 864e5).toISOString().slice(0, 10);
      var p = el("p", "small", open <= today() ? "Train seats for your dates are open now: book early. " :
        "Trains open " + RAIL_DAYS + " days ahead: from " + day(open) + " for this trip. ");
      p.appendChild(link("https://www.irctc.co.in/", "IRCTC, the railway's own booking site")); s.appendChild(p);
    }
    s.appendChild(el("p", "muted small", "We don't sell or price trains and buses. Check times before you book the flight."));
    return s;
  }

  // "Pay with points": which programmes can book this airline and which cards move points there (Elite)
  function points(d, g) {
    var ways = programsFor(d.airline, g).map(function (w) {
      var seen = {}, banks = transfersTo(w.p.id, g).filter(function (t) { if (seen[t.bank]) return false; seen[t.bank] = 1; return true; });
      return { p: w.p, why: w.why, banks: banks.slice(0, 3) };
    }).filter(function (w) { return w.banks.length; }).slice(0, 2);
    if (!ways.length) return null;
    var s = el("section", "guide");
    var h = el("h2", null, "Pay with points instead"); h.appendChild(el("span", "tag", "Elite")); s.appendChild(h);
    s.appendChild(el("p", "soft", "The fare above is cash. Seats for points are fewer and priced differently, so look for an award seat on the programme's site before you move any points: a move can't be undone."));
    ways.forEach(function (w) {
      var box = el("div", "way");
      var t = el("h3", null, w.p.name); t.appendChild(el("span", "muted", " · " + w.why)); box.appendChild(t);
      var ul = el("ul");
      w.banks.forEach(function (b) {
        var li = el("li"), r = ratio(b);
        li.appendChild(el("b", null, b.bank));
        li.appendChild(document.createTextNode(" (" + (b.cards || []).join(", ") + "): " + r[0] + " card point" + (r[0] > 1 ? "s" : "") + " → " + r[1] + " " + (r[1] > 1 ? "points" : "point")));
        if (b.until && b.then && today() <= b.until) li.appendChild(document.createTextNode(" until " + day(b.until) + ", then " + b.then[0] + " : " + b.then[1]));
        var note = el("span", "muted small", " · " + basis(b) + " · ");
        note.appendChild(link(b.source, "source"));
        li.appendChild(note);
        ul.appendChild(li);
      });
      [buyLine(w.p.id, g), versus(d, w.p.id, g)].forEach(function (x) { if (x) ul.appendChild(x); });
      box.appendChild(ul);
      s.appendChild(box);
    });
    var more = el("p", "small");
    var a = el("a", null, "How to move points, step by step, and the best uses from India"); a.href = "points.html";
    more.appendChild(a); s.appendChild(more);
    return s;
  }

  // "Stays for these dates" (Plus): from one Google Hotels search for the deal's own dates, when the job made one
  // (deals.json `stays`; a few deals a week on the free search plan). Boutique only where the listing says so.
  function money(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
  window.tdaStays = function (d) {
    var st = d.stays, place = String(d.to_name || d.to || "").split(", ")[0];
    if (!st || !(st.items || []).length) {   // no hotel search for this deal yet: a free link to look yourself
      if (!place) return null;
      var f = el("section", "guide");
      var fh = el("h2", null, "Stays for these dates"); fh.appendChild(el("span", "tag", "Plus")); f.appendChild(fh);
      var fp = el("p", null, "");
      fp.appendChild(link("https://www.google.com/travel/search?q=" + encodeURIComponent("hotels in " + place), "Look up hotels in " + place + " on Google Hotels"));
      fp.appendChild(document.createTextNode(", and set " + day(d.out) + (d.ret ? " to " + day(d.ret) : "") + " there."));
      f.appendChild(fp);
      f.appendChild(el("p", "muted small", "We search stays for a few new deals each day; this one doesn't have them yet."));
      return f;
    }
    var s = el("section", "guide");
    var h = el("h2", null, "Stays for these dates"); h.appendChild(el("span", "tag", "Plus")); s.appendChild(h);
    var ul = el("ul", "things");
    st.items.forEach(function (i) {
      var li = el("li");
      li.appendChild(el("b", null, i.label + ": "));
      li.appendChild(/^https:\/\//.test(i.link || "") ? link(i.link, i.name) : el("span", null, i.name));
      li.appendChild(document.createTextNode(", " + money(i.night) + " a night" +
        (i.stars ? ", " + i.stars + "-star" : "") + (i.rating ? ", rated " + i.rating + "/5" + (i.reviews ? " by " + Number(i.reviews).toLocaleString("en-IN") : "") : "")));
      if (i.under) li.appendChild(el("span", "muted", " · " + i.under));
      ul.appendChild(li);
    });
    s.appendChild(ul);
    s.appendChild(el("p", "muted small", "A night for 2 adults, " + day(st.check_in) + " to " + day(st.check_out) + ", as Google Hotels showed it on " + day(st.searched) + " (taxes may be extra). Hotel prices move: check before you book."));
    return s;
  };

  window.tdaGuide = { onward: onward, liveSales: liveSales, buyPrice: buyPrice, pointsNeeded: pointsNeeded, inr: inr, rupees: rupees, load: load, things: things, points: points, programsFor: programsFor, transfersTo: transfersTo,
    rate: rate, ratio: ratio, basis: basis, day: day, el: el, link: link };
})();
