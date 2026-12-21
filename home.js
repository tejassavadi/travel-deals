(function () {
  "use strict";
  // The home page: postcards for this week's best deals (deals.json), one live sentence and the plan cards
  // (plans.js). Every value from the data goes in with textContent, never as HTML.
  var $ = function (id) { return document.getElementById(id); };
  window.tdaTrack = window.tdaTrack || function () {};   // stats.js missing: no counting, nothing breaks
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var SYM = { USD: "$", EUR: "€", GBP: "£", AED: "AED ", SGD: "S$", CAD: "C$", AUD: "A$" };
  function money(n, cur) {
    cur = cur || "INR";
    if (cur === "INR") return "₹" + Number(n).toLocaleString("en-IN");
    return (SYM[cur] || cur + " ") + Number(n).toLocaleString("en-US");
  }
  function day(iso) { var p = String(iso).split("-"); return Number(p[2]) + " " + MONTHS[Number(p[1]) - 1]; }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  
  var usedPhotos = {};   // photos already on the page, so the grid doesn't show one twice (photos.js)
  function postcard(d, big) {   // a postcard: the place's photo (photos.js; the drawn scene if it fails), the route, the price and a stamp
    var a = el("a", "postcard" + (big ? " big" : ""));
    a.href = "deals.html?from=" + encodeURIComponent(d.from) + "&q=" + encodeURIComponent(d.to);
    a.addEventListener("click", function () { window.tdaTrack("top-deal-click", { route: d.from + "-" + d.to, pct: d.pct }); });
    var pic = el("div", "pic");
    var scene = window.tdaScene ? window.tdaScene(d.to, d.to_name) : "";   // a fixed drawing, no data in it
    var ph = window.tdaPhoto ? window.tdaPhoto(d.to, d.to_name, usedPhotos) : null;
    if (ph) {
      var img = el("img");
      img.src = ph.src; img.alt = ph.alt; img.width = 800; img.height = 480; img.decoding = "async";
      if (big) img.setAttribute("fetchpriority", "high"); else img.loading = "lazy";
      img.onerror = function () { pic.removeChild(img); pic.removeChild(credit); pic.insertAdjacentHTML("afterbegin", scene); };
      pic.appendChild(img);
      // what the photo shows and who took it (owner, 21 Dec 2026: "How do I get to know if the image from the same
      // place"): a country's photo on a city's deal reads as the country; the full list with links: credits.html
      var credit = el("span", "credit", (ph.place ? ph.place + " · " : "") + "Photo: " + ph.by + " / Unsplash");
      pic.appendChild(credit);
    } else {
      pic.innerHTML = scene;
    }
    var stamp = el("div", "stamp");
    stamp.appendChild(el("b", null, d.pct + "%"));
    stamp.appendChild(el("span", null, "below usual"));
    pic.appendChild(stamp);
    a.appendChild(pic);
    var body = el("div", "body");
    body.appendChild(el("div", "place", String(d.to_name).split(",")[0]));
    body.appendChild(el("div", "from", "from " + d.from_name + " · " + d.from + " to " + d.to));
    var when = d.ret ? day(d.out) + " – " + day(d.ret) + ", return" : day(d.out) + ", one way";
    if (d.cabin && d.cabin !== "economy") when += ", " + d.cabin;
    body.appendChild(el("div", "when", when + (d.airline ? " · " + d.airline : "")));
    var pr = el("div", "fare");
    pr.appendChild(el("strong", null, money(d.price, d.currency)));
    pr.appendChild(el("s", null, money(d.usual, d.currency)));
    body.appendChild(pr);
    a.appendChild(body);
    return a;
  }

  // plan cards, priced for the region chosen above them (plans.js TDA_REGIONS; India first)
  var REG = window.TDA_REGIONS || { IN: { name: "India", currency: "INR", prices: {} } };
  function monthly(n, cur) { var m = n / 12; return "About " + (cur === "INR" ? money(Math.round(m), cur) : money(Math.round(m * 100) / 100, cur)) + " a month"; }
  function drawPlans(rid) {
    var box = $("plancards"), r = REG[rid] || REG.IN; box.textContent = "";
    (window.TDA_PLANS || []).forEach(function (p) {
      var price = r.prices[p.id] != null ? r.prices[p.id] : p.price, cur = r.currency;
      var c = el("div", "plan" + (p.top ? " top" : ""));
      if (p.pick || p.top) c.appendChild(el("span", "pick", p.pick || "For business class"));
      c.appendChild(el("h3", null, p.name));
      var pr = el("div", "price", price ? money(price, cur) : money(0, cur));
      pr.appendChild(el("small", null, price ? " a year" : ""));
      c.appendChild(pr);
      c.appendChild(el("div", "per", price ? monthly(price, cur) : "Always free"));
      var ul = el("ul");
      p.has.forEach(function (t) { ul.appendChild(el("li", null, t)); });
      p.later.forEach(function (t) { var li = el("li", "later", t); li.appendChild(el("em", null, "at launch")); ul.appendChild(li); });
      c.appendChild(ul);
      var b = el("a", "btn " + (p.top ? "coral" : "dark"), "Join free");
      b.href = "join.html?plan=" + encodeURIComponent(p.id) + "&region=" + rid;
      b.addEventListener("click", function () { window.tdaTrack("plan-click", { plan: p.id, region: rid }); });
      c.appendChild(b);
      box.appendChild(c);
    });
    Array.prototype.forEach.call($("regions").children, function (b) { b.setAttribute("aria-pressed", b.dataset.r === rid ? "true" : "false"); });
  }
  Object.keys(REG).forEach(function (rid) {
    var b = el("button", "chip", REG[rid].name + " (" + REG[rid].currency + ")");
    b.type = "button"; b.dataset.r = rid; b.onclick = function () { drawPlans(rid); };
    $("regions").appendChild(b);
  });
  drawPlans("IN");

  fetch("deals.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
    var all = j.deals || [];
    var best = all.slice().sort(function (a, b) { return b.pct - a.pct; });
    var abroad = best.filter(function (d) { return !d.india; }), india = best.filter(function (d) { return d.india; });
    var hero = abroad[0] || best[0];
    if (hero) $("hero").appendChild(postcard(hero, true));
    best.filter(function (d) { return d !== hero; }).slice(0, 6).forEach(function (d) { $("deals").appendChild(postcard(d)); });
    if (!all.length) { $("deals").appendChild(el("p", "soft", "No deals this week yet.")); return; }
    var avg = Math.round(all.reduce(function (s, d) { return s + d.pct; }, 0) / all.length);
    var homes = []; all.forEach(function (d) { if (homes.indexOf(d.from_name) < 0) homes.push(d.from_name); });
    var line = $("sentence"); line.textContent = "This week we found ";
    line.appendChild(el("em", null, (j.count || all.length) + " fares"));
    line.appendChild(document.createTextNode(", on average "));
    line.appendChild(el("em", null, avg + "% below"));
    line.appendChild(document.createTextNode(" their usual price, from " + homes.slice(0, -1).join(", ") + (homes.length > 1 ? " and " : "") + homes.slice(-1) + ". "));
    var a = el("a", null, "See them all"); a.href = "deals.html"; line.appendChild(a); line.appendChild(document.createTextNode("."));
    $("all").textContent = "See all " + (j.count || all.length) + " deals we found, and search them";
  }).catch(function () { /* the sentence keeps its fixed words */ });
})();
