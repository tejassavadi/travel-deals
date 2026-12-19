(function () {
  "use strict";
  // The full deals list (deals.json), filtered in the page. The filters live in the link (?from=BLR&q=goa), so a
  // search can be shared or bookmarked. Every value from the data goes in with textContent, never as HTML.
  var $ = function (id) { return document.getElementById(id); };
  var form = $("filters"), all = [];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function rupees(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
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
    c.appendChild(el("div", "route", d.from_name + " → " + d.to_name + " (" + d.to + ")"));
    var trip = d.ret ? "Return, " + day(d.out) + " to " + day(d.ret) : "One way, " + day(d.out);
    if (d.cabin && d.cabin !== "economy") trip += ", " + d.cabin;
    c.appendChild(el("div", "muted", trip));
    var p = el("div", "price");
    p.appendChild(el("strong", null, rupees(d.price)));
    p.appendChild(document.createTextNode(" usually " + rupees(d.usual) + " · "));
    p.appendChild(el("span", "pct", d.pct + "% less"));
    c.appendChild(p);
    var stops = d.stops === 0 ? "nonstop" : d.stops + " stop" + (d.stops > 1 ? "s" : "");
    c.appendChild(el("div", "muted", (d.airline ? d.airline + " · " : "") + stops + " · found " + ago(d.found)));
    if (d.note) c.appendChild(el("div", "note", d.note));
    if (/^https:\/\/www\.google\.com\//.test(d.link || "")) {
      var a = el("a", "btn", "See it on Google Flights");
      a.href = d.link; a.target = "_blank"; a.rel = "noopener";
      c.appendChild(a);
    }
    return c;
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

  function show() {
    var v = read(), q = v.q.toLowerCase(), max = Number(v.max) || 0;
    var list = all.filter(function (d) {
      return (!v.from || d.from === v.from) && (!v.where || (v.where === "india") === d.india) &&
        (!q || (d.to_name + " " + d.to).toLowerCase().indexOf(q) >= 0) && (!v.month || d.out.slice(0, 7) === v.month) &&
        (!max || d.price <= max) && (!v.trip || (v.trip === "return") === !!d.ret);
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

  form.addEventListener("input", show);
  form.addEventListener("change", show);
  $("clear").onclick = function () { form.reset(); show(); };
})();
