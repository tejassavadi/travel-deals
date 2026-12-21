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
    return x.verified ? "read on the official page, " + day(x.as_of) : "from a card blog, " + day(x.as_of) + ": check the bank's page first";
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
    src.appendChild(link(p.source, p.source.indexOf("wikivoyage") >= 0 ? "Wikivoyage" : "the tourism board's page"));
    src.appendChild(document.createTextNode(", checked " + day(p.checked) + "."));
    s.appendChild(src);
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
    var st = d.stays;
    if (!st || !(st.items || []).length) return null;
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

  window.tdaGuide = { load: load, things: things, points: points, programsFor: programsFor, transfersTo: transfersTo,
    rate: rate, ratio: ratio, basis: basis, day: day, el: el, link: link };
})();
