(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  window.tdaTrack = window.tdaTrack || function () {};   // stats.js missing: no counting, nothing breaks
  var chosen = {}, bases = {};
  var SYM = { USD: "$", EUR: "€", GBP: "£", AED: "AED ", SGD: "S$", CAD: "C$", AUD: "A$" };
  function money(n, cur) {   // a price in its own currency (INR: Indian grouping)
    cur = cur || "INR";
    if (cur === "INR") return "₹" + Number(n).toLocaleString("en-IN");
    return (SYM[cur] || cur + " ") + Number(n).toLocaleString("en-US");
  }
  var EMAIL = /^[^@\s]{1,64}@[^@\s]+\.[^@\s]{2,}$/;
  var PAY = { "0": "no", "499": "₹499 a year", "999": "₹999 a year", "1999": "₹1,999 a year" };
  function chip(name, box) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = name; b.setAttribute("aria-pressed", "false");
    b.onclick = function () {
      var on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) chosen[name] = true; else delete chosen[name];
    };
    box.appendChild(b);
  }
  function addRange() {
    if ($("ranges").children.length >= 3) return;
    var d = document.createElement("div"); d.className = "range";
    d.innerHTML = "<input type='date' aria-label='From'><input type='date' aria-label='To'>";
    $("ranges").appendChild(d);
  }
  fetch("places.json").then(function (r) { return r.json(); }).then(function (p) {
    var abroad = p.bases_abroad || {};   // home cities outside India, once those hubs are on
    bases = Object.assign({}, p.bases, abroad);
    var codes = Object.keys(p.bases), outside = Object.keys(abroad);
    function opts(list) { return list.map(function (c) { return "<option value='" + c + "'>" + bases[c] + "</option>"; }).join(""); }
    $("home_base").innerHTML = "<option value=''>Choose…</option>" + opts(codes) + (outside.length ? "<optgroup label='Outside India'>" + opts(outside) + "</optgroup>" : "") +
      "<option value='OTHER'>Somewhere else (outside India)</option>";
    $("extra_base").innerHTML = "<option value=''>None</option>" + opts(codes.concat(outside));
    Object.keys(p.india).forEach(function (n) { chip(n, $("india")); });
    Object.keys(p.abroad).forEach(function (n) { chip(n, $("abroad")); });
  });
  $("home_base").onchange = function () { $("otherbox").hidden = this.value !== "OTHER"; };

  // "Add anything else" (owner, 20 Dec 2026: any destination, small airports too, e.g. Mumbai to Hubli or Belgaum):
  // search every airport (airports.json, loaded on first use: "CODE|City|Country|old names"), add it as "City (CODE)"
  var airports = null, MAX_OWN = 10;
  function own(name) { return /^[^,()]{1,60} \([A-Z]{3}\)$/.test(name); }
  function ownCount() { return Object.keys(chosen).filter(own).length; }
  function addOwn(code, city) {
    var name = city.replace(/[,()]/g, " ").replace(/\s+/g, " ").trim() + " (" + code + ")";
    if (chosen[name]) { $("placemsg").textContent = name + " is already added."; return; }
    if (ownCount() >= MAX_OWN) { $("placemsg").textContent = "You can add up to " + MAX_OWN + " places of your own."; return; }
    chosen[name] = true;
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", "true");
    b.textContent = name + " ✕"; b.title = "Tap to remove";
    b.onclick = function () { delete chosen[name]; b.parentNode.removeChild(b); };
    $("own").appendChild(b);
    $("placeq").value = ""; $("placehits").textContent = "";
    $("placemsg").textContent = "Added " + name + ". Add another, or carry on below.";
    window.tdaTrack("add-place", { code: code });
  }
  function hits(q) {
    q = q.toLowerCase();
    var up = q.toUpperCase(), out = [];
    airports.forEach(function (row, i) {
      var f = row.split("|"), city = f[1].toLowerCase(), alias = (f[3] || "").toLowerCase(), score;
      if (f[0] === up) score = 0;
      else if (city.indexOf(q) === 0 || (" " + alias).indexOf(" " + q) >= 0) score = 1;
      else if (city.indexOf(q) > 0 || f[2].toLowerCase().indexOf(q) === 0) score = 2;
      else return;
      out.push([score, i, f]);   // ties: India first, then by city (the file's own order)
    });
    return out.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, 8).map(function (x) { return x[2]; });
  }
  function showHits() {
    var q = $("placeq").value.trim(), box = $("placehits");
    box.textContent = ""; $("placemsg").textContent = "";
    if (q.length < 2 || !airports) return;
    var list = hits(q);
    if (!list.length) { $("placemsg").textContent = "Nothing found. Try the nearest airport's town or its 3-letter code."; return; }
    list.forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = "+ " + f[1] + ", " + f[2] + " (" + f[0] + ")";
      b.onclick = function () { addOwn(f[0], f[1]); };
      box.appendChild(b);
    });
  }
  $("addplace").onclick = function () {
    $("placebox").hidden = false; $("placeq").focus();
    if (airports) return;
    $("placemsg").textContent = "Loading the airport list…";
    fetch("airports.json").then(function (r) { return r.json(); })
      .then(function (a) { airports = a; $("placemsg").textContent = ""; showHits(); })
      .catch(function () { $("placemsg").textContent = "Could not load the airport list. Check your connection and tap again."; });
  };
  $("placeq").oninput = showHits;
  $("placeq").onkeydown = function (ev) {   // Enter adds the first match, never sends the form
    if (ev.key !== "Enter") return;
    ev.preventDefault();
    var first = $("placehits").querySelector("button");
    if (first) first.click();
  };

  // the best few deals, each a link into the full list (deals.html) filtered to that place
  fetch("deals.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
    var list = (j.deals || []).slice().sort(function (a, b) { return b.pct - a.pct; }).slice(0, 6), box = $("deals");
    box.textContent = "";
    if (!list.length) { var e = document.createElement("li"); e.className = "muted"; e.textContent = "No deals this week yet."; box.appendChild(e); }
    list.forEach(function (d) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = "deals.html?from=" + encodeURIComponent(d.from) + "&q=" + encodeURIComponent(d.to);
      a.addEventListener("click", function () { window.tdaTrack("top-deal-click", { route: d.from + "-" + d.to, pct: d.pct }); });
      var b = document.createElement("strong"); b.textContent = d.from_name + " → " + d.to_name;
      a.appendChild(b);
      a.appendChild(document.createTextNode(": " + money(d.price, d.currency) + ", " + d.pct + "% less than usual" + (d.ret ? " (return)" : " (one way)")));
      li.appendChild(a); box.appendChild(li);
    });
    $("all").textContent = "See all " + (j.count || 0) + " deals we found, and search them →";
    $("all").addEventListener("click", function () { window.tdaTrack("see-all-deals"); });
  }).catch(function () { $("deals").textContent = ""; });
  $("addrange").onclick = addRange;

  function asText(b) {   // one readable block per sign-up (the Google Form's single paragraph answer)
    var home = b.home_base === "OTHER" ? "other: " + b.other_base : (bases[b.home_base] || "") + " (" + b.home_base + ")";
    var dates = b.date_ranges.filter(function (r) { return r.from || r.to; }).map(function (r) { return r.from + " to " + (r.to || r.from); });
    return ["email: " + b.email, "home: " + home, "second city: " + (b.extra_base || "-"),
      "places: " + (b.places.join(", ") || "anywhere cheap"), "dates: " + (dates.join("; ") || "any"),
      "trip length: " + (b.trip_length || "any"), "cabin: " + b.cabin, "would pay: " + (PAY[b.would_pay] || "-"),
      "consent: yes, " + new Date().toISOString(), "form: v3"].join("\n");   // read back by tda/members.py parse_signup
  }
  function check(b) {
    if (!EMAIL.test(b.email)) return "Please enter a valid email address.";
    if (!b.home_base) return "Please choose your home city.";
    if (b.home_base === "OTHER" && !b.other_base) return "Please type your city or nearest airport.";
    if (!b.consent) return "Please tick the box to agree to receive deal emails.";
    return "";
  }
  $("f").onsubmit = function (ev) {
    ev.preventDefault();
    var f = ev.target, v = function (n) { return f.elements[n].value.trim(); };
    var ranges = Array.prototype.map.call($("ranges").children, function (d) {
      var i = d.querySelectorAll("input"); return { from: i[0].value, to: i[1].value };
    });
    var body = {
      home_base: v("home_base"), other_base: v("other_base"), extra_base: v("extra_base"), places: Object.keys(chosen),
      date_ranges: ranges, trip_length: v("trip_length"), cabin: f.elements.cabin.value, email: v("email").toLowerCase(),
      would_pay: f.elements.would_pay.value, consent: f.elements.consent.checked   // only the email: no name or phone (owner, 19 Dec 2026)
    };
    var bad = check(body);
    if (bad) { $("err").textContent = bad; return; }
    var cfg = window.TDA_SIGNUP || {};
    if (cfg.form && cfg.entry) {   // the live site: the owner's Google Form (its answer cannot be read: no-cors)
      var data = new URLSearchParams(); data.append(cfg.entry, asText(body));
      window.tdaTrack("sign-up", { home: body.home_base === "OTHER" ? "outside India" : body.home_base,
        places: body.places.length, cabin: body.cabin, would_pay: body.would_pay || "-" });
      fetch(cfg.form, { method: "POST", mode: "no-cors", body: data })
        .then(function () { setTimeout(function () { location.href = "thanks.html"; }, 300); })
        .catch(function () { $("err").textContent = "Could not send it. Check your connection and try again."; });
      return;
    }
    fetch("/api/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j.ok) location.href = "thanks.html"; else $("err").textContent = j.error || "Something went wrong."; })
      .catch(function () { $("err").textContent = "Sign-ups open later today. Please try again soon."; });
  };
})();
