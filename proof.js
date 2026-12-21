(function () {
  "use strict";
  // The proof on every deal (owner, 21 Dec 2026: "make those correctly claimed in website so that they don't get a
  // wrong idea. Make sure we don't hide it ... a actual price variation for the last week or the last month ... when
  // the deal was sent out"). From deals.json (tda/public.py): the usual price and how we got it, when we first found
  // the deal and first emailed it, when we last checked that exact trip, and the route's lowest fare each day we looked
  // over the last 30 days. Numbers and dates only; every text goes in with textContent.
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var SYM = { USD: "$", EUR: "€", GBP: "£", AED: "AED ", SGD: "S$", CAD: "C$", AUD: "A$" };
  var NS = "http://www.w3.org/2000/svg";
  function money(n, cur) {
    cur = cur || "INR";
    if (cur === "INR") return "₹" + Number(n).toLocaleString("en-IN");
    return (SYM[cur] || cur + " ") + Number(n).toLocaleString("en-US");
  }
  function when(iso) {   // "21 Dec, 7:12 PM India time"
    if (!iso) return "";
    var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(iso);
    if (!m) return "";
    var h = Number(m[4]), ap = h < 12 ? "AM" : "PM";
    return Number(m[3]) + " " + MONTHS[Number(m[2]) - 1] + ", " + ((h % 12) || 12) + ":" + m[5] + " " + ap + " India time";
  }
  function ago(iso) {
    var h = Math.round((Date.now() - new Date(iso).getTime()) / 3600000);
    return isNaN(h) ? "" : h < 1 ? "under an hour ago" : h < 24 ? h + " h ago" : Math.round(h / 24) + " days ago";
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, String(attrs[k])); });
    return e;
  }

  // The route's lowest fare each day we looked, last `days` days, with the usual price as a dashed line
  function chart(d, days) {
    var since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
    var pts = (d.hist || []).filter(function (p) { return p[0] >= since && Number(p[1]) > 0; });
    var box = el("figure", "hist");
    if (pts.length < 2) {
      box.appendChild(el("figcaption", "muted", pts.length ? "We looked at this route once in the last " + days + " days, at " +
        money(pts[0][1], d.currency) + "." : "We have no other fares for this route in the last " + days + " days yet."));
      return box;
    }
    var W = 300, H = 72, pad = 6, vals = pts.map(function (p) { return Number(p[1]); }).concat([d.usual, d.price]);
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), span = (hi - lo) || 1;
    var t0 = new Date(since).getTime(), t1 = Date.now();
    function x(day) { return pad + (W - 2 * pad) * Math.min(1, Math.max(0, (new Date(day).getTime() - t0) / (t1 - t0))); }
    function y(v) { return pad + (H - 2 * pad) * (1 - (v - lo) / span); }
    var s = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Lowest fare each day on this route" });
    s.appendChild(svg("line", { x1: pad, x2: W - pad, y1: y(d.usual), y2: y(d.usual), "class": "usual" }));
    s.appendChild(svg("polyline", { points: pts.map(function (p) { return x(p[0]).toFixed(1) + "," + y(p[1]).toFixed(1); }).join(" "), "class": "line" }));
    var last = pts[pts.length - 1];
    s.appendChild(svg("circle", { cx: x(last[0]), cy: y(last[1]), r: 3.5, "class": "dot" }));
    box.appendChild(s);
    var low = Math.min.apply(null, pts.map(function (p) { return p[1]; })), high = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
    box.appendChild(el("figcaption", "muted", "Lowest fare each day we looked, any dates, last " + days + " days: from " +
      money(low, d.currency) + " (the lowest we saw) to " + money(high, d.currency) + ". Dashed line: the usual price."));
    return box;
  }

  function short(iso) { var p = String(iso).split("-"); return Number(p[2]) + " " + MONTHS[Number(p[1]) - 1]; }
  // The other date pairs on the same route at about this price (within 10%), from this week's list (Reddit, 21 Dec
  // 2026: "Deal for the flight is on such day or duration, that its difficult to book")
  function otherDates(d, all) {
    return (all || []).filter(function (x) {
      return x !== d && x.from === d.from && x.to === d.to && x.cabin === d.cabin && !!x.ret === !!d.ret &&
        x.currency === d.currency && x.price <= d.price * 1.1;
    }).sort(function (a, b) { return a.out < b.out ? -1 : 1; }).slice(0, 6);
  }

  // The whole proof block: the trip, usual price and how, the 7 / 30 day switch and chart, found, emailed, last
  // checked. `all`: the week's deals, for other dates at about this price.
  window.tdaProof = function (d, all) {
    var box = el("div", "proof");
    var trip = el("ul", "times");
    trip.appendChild(el("li", null, d.ret ? "Dates: " + short(d.out) + " to " + short(d.ret) + (d.nights != null ? ", " + d.nights + " nights" : "")
      : "Date: " + short(d.out) + ", one way"));
    var alts = otherDates(d, all);
    if (alts.length) trip.appendChild(el("li", null, "Also about this price: " + alts.map(function (x) {
      return (x.ret ? short(x.out) + " to " + short(x.ret) : short(x.out)) + " (" + money(x.price, x.currency) + ")"; }).join(", ")));
    trip.appendChild(el("li", null, "Baggage: our fare data doesn't include it. Check the bag allowance on the booking page before you pay."));
    box.appendChild(trip);
    box.appendChild(el("p", "how", "Usual price " + money(d.usual, d.currency) + ": " + (d.usual_how || "the usual fare for this trip") + "."));
    var tabs = el("div", "range"), holder = el("div");
    [7, 30].forEach(function (n) {
      var b = el("button", "chip", "Last " + n + " days");
      b.type = "button";
      b.onclick = function () {
        holder.textContent = ""; holder.appendChild(chart(d, n));
        Array.prototype.forEach.call(tabs.children, function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
      };
      tabs.appendChild(b);
    });
    box.appendChild(tabs); box.appendChild(holder);
    tabs.children[1].onclick();
    var facts = el("ul", "times");
    facts.appendChild(el("li", null, "First found: " + when(d.first_found || d.found)));
    facts.appendChild(el("li", null, d.sent ? "First emailed to members: " + when(d.sent) : "Not emailed yet"));
    facts.appendChild(el("li", null, d.checked ? "Last checked: " + when(d.checked) + " (" + ago(d.checked) + "), " +
      money(d.checked_price, d.currency) : "Last checked: when we found it"));
    box.appendChild(facts);
    return box;
  };
  window.tdaProof.money = money; window.tdaProof.when = when; window.tdaProof.ago = ago;
})();
