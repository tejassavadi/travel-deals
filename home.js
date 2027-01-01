(function () {
  "use strict";
  // The home page: the billboard (top destination, top hotel, top fare in India, cheapest trip abroad), the hotels we
  // checked this week, postcards for this week's best deals (deals.json), one live sentence and the plan cards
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
  function postcard(d) {   // a postcard: the place's photo (photos.js; the drawn scene if it fails), the route, the price and a stamp
    var a = el("a", "postcard");
    a.href = "deals.html?from=" + encodeURIComponent(d.from) + "&q=" + encodeURIComponent(d.to);
    a.addEventListener("click", function () { window.tdaTrack("top-deal-click", { route: d.from + "-" + d.to, pct: d.pct }); });
    var pic = el("div", "pic");
    var scene = window.tdaScene ? window.tdaScene(d.to, d.to_name) : "";   // a fixed drawing, no data in it
    var ph = window.tdaPhoto ? window.tdaPhoto(d.to, d.to_name, usedPhotos) : null;
    if (ph) {
      var img = el("img");
      img.src = ph.src; img.alt = ph.alt; img.width = 800; img.height = 480; img.decoding = "async";
      img.loading = "lazy";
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

  // The billboard (owner, 31 Dec 2026: "instead of scrolling list, like something like an advertising board which has
  // ... what is the top hotel, what is the top destination ... clearly visible rather than hiding it at the bottom").
  // Only what deals.json holds now, each tile saying what it is and when we saw it; no invented urgency, no old fares.
  function ahead(iso) { return String(iso) > new Date().toLocaleDateString("en-CA"); }
  function span(a, b) { return b ? day(a) + " to " + day(b) : day(a) + ", one way"; }
  function bestHotel(hotels) {
    // a hotel for a trip whose flight deal is still listed comes first, then any of the week's; among them 5-star, then
    // 4-star, then the rest; then the guests' rating, from 100 reviews or more
    var all = [];
    hotels.forEach(function (h) { h.items.forEach(function (i) { if (i.reviews >= 100 && i.rating >= 4.3) all.push({ h: h, i: i }); }); });
    function cls(x) { return x.i.stars >= 4 ? x.i.stars : 0; }
    all.sort(function (a, b) { return (b.h.deal ? 1 : 0) - (a.h.deal ? 1 : 0) || cls(b) - cls(a) || b.i.rating - a.i.rating || b.i.reviews - a.i.reviews; });
    return all[0] || null;
  }
  window.tdaBoardPicks = function (j, now) {   // what goes on each tile (tests/test_board.py runs this on its own)
    var old = !j.updated || (now || Date.now()) - new Date(j.updated).getTime() > 72 * 3600e3;   // our own limit for a fare
    var deals = old ? [] : (j.deals || []).filter(function (d) { return ahead(d.out); }).sort(function (a, b) { return b.pct - a.pct; });
    var hotels = (j.hotels || (j.deals || []).filter(function (d) { return d.stays; }).map(function (d) {   // a list from before 31 Dec 2026
      return { to: d.to, place: d.to_name, deal: d.key, searched: d.stays.searched, check_in: d.stays.check_in, check_out: d.stays.check_out, items: d.stays.items };
    })).filter(function (h) { return ahead(h.check_in) && (h.items || []).length &&
      (now || Date.now()) - new Date(h.searched).getTime() < 7.5 * 86400e3; });
    var out = { hotels: hotels, hotel: bestHotel(hotels) }, used = [];
    function take(d) { if (d) used.push(d.to); return d || null; }
    function first(list) { return take(list.filter(function (d) { return used.indexOf(d.to) < 0; })[0]); }
    out.top = take(deals[0]);
    out.india = first(deals.filter(function (d) { return d.india; }));
    out.abroad = first(deals.filter(function (d) { return !d.india && (d.currency || "INR") === "INR"; }).sort(function (a, b) { return a.price - b.price; }));
    return out;
  };
  function picture(box, code, name, big) {   // the place's own photo with its credit, else the drawn scene
    var ph = window.tdaPhoto ? window.tdaPhoto(code, name, usedPhotos) : null, scene = window.tdaScene ? window.tdaScene(code, name) : "";
    if (!ph) { box.innerHTML = scene; return; }   // a fixed drawing, no data in it
    var img = el("img"), credit = el("span", "credit", (ph.place ? ph.place + " · " : "") + "Photo: " + ph.by + " / Unsplash");
    img.src = ph.src; img.alt = ph.alt; img.width = 800; img.height = 480; img.decoding = "async";
    if (big) img.setAttribute("fetchpriority", "high"); else img.loading = "lazy";
    img.onerror = function () { box.textContent = ""; box.innerHTML = scene; };
    box.appendChild(img); box.appendChild(credit);
  }
  function dealPage(key) { return "go.html?" + new URLSearchParams({ d: key, src: "board" }).toString(); }
  function fareTile(cls, label, d) {
    var a = el("a", "tile " + cls); a.href = dealPage(d.key);
    a.addEventListener("click", function () { window.tdaTrack("board-tile", { tile: cls, route: d.from + "-" + d.to }); });
    var pic = el("div", "pic"); picture(pic, d.to, d.to_name, cls === "top"); a.appendChild(pic);
    var t = el("div", "say"), head = el("div", "head");
    head.appendChild(el("span", "label", label));
    head.appendChild(el("span", "off", d.pct + "% below usual"));
    a.appendChild(head);
    var name = String(d.to_name).split(", ");
    t.appendChild(el("b", "what", name[0]));
    var f = el("span", "cost"); f.appendChild(el("strong", null, money(d.price, d.currency)));
    f.appendChild(el("span", null, d.ret ? " return" : " one way")); t.appendChild(f);
    t.appendChild(el("span", "line", (cls === "top" && name[1] ? name.slice(1).join(", ") + ", from " : "From ") + d.from_name + ", " + (d.ret ? span(d.out, d.ret) : day(d.out)) +
      (d.cabin && d.cabin !== "economy" ? ", " + d.cabin : "")));
    a.appendChild(t);
    return a;
  }
  function starred(i) { return i.stars ? i.stars + "-star" : ""; }
  function hotelHref(i, h) { return /^https:\/\//.test(i.link || "") ? i.link : "https://www.google.com/travel/search?q=" + encodeURIComponent(i.name + " " + h.place); }
  function hotelTile(x) {
    var a = el("a", "tile hotel"), i = x.i, h = x.h; a.href = hotelHref(i, h); a.rel = "noopener";
    a.addEventListener("click", function () { window.tdaTrack("board-tile", { tile: "hotel", place: h.to }); });
    var head = el("div", "head"); head.appendChild(el("span", "label", "Top hotel"));
    if (i.stars) { var st = el("span", "stars", "★★★★★".slice(0, i.stars)); st.setAttribute("role", "img"); st.setAttribute("aria-label", starred(i)); head.appendChild(st); }
    a.appendChild(head);
    a.appendChild(el("b", "what", i.name));
    a.appendChild(el("span", "line", h.place));
    var f = el("span", "cost"); f.appendChild(el("strong", null, money(i.night))); f.appendChild(el("span", null, " a night for 2")); a.appendChild(f);
    a.appendChild(el("span", "line", "Guests give it " + i.rating + " out of 5 in " + Number(i.reviews).toLocaleString("en-IN") + " reviews"));
    a.appendChild(el("span", "line small", "Google Hotels on " + day(h.searched.slice(0, 10)) + ", for " + span(h.check_in, h.check_out)));
    return a;
  }
  function lookupTile(d) {   // no hotel looked up this week: say so, and give the free look-up for the top trip
    var a = el("a", "tile hotel"); a.href = "https://www.google.com/travel/search?q=" + encodeURIComponent("hotels in " + d.to_name); a.rel = "noopener";
    var head = el("div", "head"); head.appendChild(el("span", "label", "Hotels")); a.appendChild(head);
    a.appendChild(el("b", "what", "Look up hotels in " + String(d.to_name).split(",")[0]));
    a.appendChild(el("span", "line", "We have no hotel prices from this week yet. This opens Google Hotels; set " + span(d.out, d.ret) + " there."));
    return a;
  }
  function drawBoard(j) {
    var p = window.tdaBoardPicks(j), box = $("board"), tiles = [];
    if (p.top) tiles.push(fareTile("top", "Top destination", p.top));
    if (p.hotel) tiles.push(hotelTile(p.hotel)); else if (p.top) tiles.push(lookupTile(p.top));
    if (p.india) tiles.push(fareTile("india", "Top fare in India", p.india));
    if (p.abroad) tiles.push(fareTile("abroad", "Cheapest trip abroad", p.abroad));
    if (tiles.length) { box.textContent = ""; box.className = "tiles n" + tiles.length; tiles.forEach(function (t) { box.appendChild(t); }); }
    else { box.className = "tiles none"; box.firstElementChild.firstChild.textContent = "No fare on our list is low enough for the board right now. "; }
    if (p.top) $("boardwhen").textContent = "Fares from our check on " + (window.tdaProof ? window.tdaProof.when(j.updated) : day(j.updated.slice(0, 10)));
    return p;
  }
  function drawHotels(list, deals) {
    if (!list.length) return;
    var box = $("hotellist"); box.textContent = "";
    list.slice(0, 6).forEach(function (h) {
      var c = el("article", "hotelcard"), pic = el("div", "pic"); picture(pic, h.to, h.place); c.appendChild(pic);
      var b = el("div", "body"); b.appendChild(el("h3", null, h.place));
      b.appendChild(el("p", "muted", span(h.check_in, h.check_out) + ", prices seen " + day(h.searched.slice(0, 10))));
      var ul = el("ul");
      h.items.forEach(function (i) {
        var li = el("li"), a = el("a", null, i.name); a.href = hotelHref(i, h); a.rel = "noopener";
        a.addEventListener("click", function () { window.tdaTrack("hotel-click", { place: h.to }); });
        var l = el("span", "l"); l.appendChild(a);
        l.appendChild(el("span", "muted", [i.label, starred(i), i.rating ? i.rating + "/5 from " + Number(i.reviews).toLocaleString("en-IN") + " reviews" : ""].filter(Boolean).join(" · ")));
        li.appendChild(l); li.appendChild(el("strong", null, money(i.night))); ul.appendChild(li);
      });
      b.appendChild(ul);
      var d = deals.filter(function (x) { return h.deal && x.key === h.deal; })[0];
      if (d) { var f = el("a", "more", "Fly from " + d.from_name + " for " + money(d.price, d.currency) + ", " + d.pct + "% below usual"); f.href = dealPage(d.key); b.appendChild(f); }
      else b.appendChild(el("p", "muted", "The low fare we saw for this trip is gone."));
      c.appendChild(b); box.appendChild(c);
    });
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
    var all = j.deals || [], board = drawBoard(j), onBoard = [board.top, board.india, board.abroad].filter(Boolean);
    drawHotels(board.hotels, all);
    var best = all.slice().sort(function (a, b) { return b.pct - a.pct; });
    var rest = best.filter(function (d) { return onBoard.indexOf(d) < 0; });
    (rest.length >= 3 ? rest : best).slice(0, 6).forEach(function (d) { $("deals").appendChild(postcard(d)); });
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
  }).catch(function () { if ($("board").className === "tiles") $("board").className = "tiles none"; /* the page keeps its fixed words */ });
})();
