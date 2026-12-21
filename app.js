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
  if ((window.TDA_SIGNUP || {}).preview && $("previewnote")) $("previewnote").hidden = false;
  var EMAIL = /^[^@\s]{1,64}@[^@\s]+\.[^@\s]{2,}$/;
  // the plan they would pick (plans.js; owner, 20 Dec 2026), priced for their home region: sent as "would pay: Plus,
  // ₹2,000 a year" (value "2000") or "would pay: Plus, $50 a year" (value "USD50"); tda/members.py PAY_LABELS reads both
  var PLANS = window.TDA_PLANS || [], REG = window.TDA_REGIONS || { IN: { currency: "INR", prices: {} } }, PAY = {};
  var region = ((location.search.match(/[?&]region=([A-Z]{2})/) || [])[1]) || "IN";
  if (!REG[region]) region = "IN";
  function priceOf(p, rid) { var r = REG[rid]; return r.prices[p.id] != null ? r.prices[p.id] : p.price; }
  function payValue(p, rid) { var n = priceOf(p, rid), cur = REG[rid].currency; return !n ? "0" : cur === "INR" ? String(n) : cur + n; }
  Object.keys(REG).forEach(function (rid) {
    PLANS.forEach(function (p) { var n = priceOf(p, rid); PAY[payValue(p, rid)] = n ? p.name + ", " + money(n, REG[rid].currency) + " a year" : "Free plan"; });
  });
  function drawPlanPick() {
    var box = $("planpick"), want = (location.search.match(/[?&]plan=([a-z]+)/) || [])[1];
    if (!box) return;
    var was = (box.querySelector("input:checked") || {}).id;
    box.textContent = "";
    PLANS.forEach(function (p) {
      var l = document.createElement("label"), i = document.createElement("input"), t = document.createElement("div");
      l.className = "choice"; i.type = "radio"; i.name = "would_pay"; i.value = payValue(p, region); i.id = "plan-" + p.id;
      if (was ? was === i.id : p.id === want) i.checked = true;
      var n = priceOf(p, region);
      var b = document.createElement("b"); b.textContent = p.name + (n ? ", " + money(n, REG[region].currency) + " a year" : ", free");
      var d = document.createElement("span"); d.textContent = p.has.concat(p.later).slice(0, 3).join(" · ");
      t.appendChild(b); t.appendChild(d); l.appendChild(i); l.appendChild(t); box.appendChild(l);
    });
  }
  function regionOf(code) { return (window.TDA_REGION_OF || {})[code] || ""; }
  drawPlanPick();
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
      "<option value='OTHER'>Somewhere else (any airport in the world)</option>";
    $("extra_base").innerHTML = "<option value=''>None</option>" + opts(codes.concat(outside)) +
      "<option value='OTHER'>Somewhere else (any airport in the world)</option>";
    Object.keys(p.india).forEach(function (n) { chip(n, $("india")); });
    Object.keys(p.abroad).forEach(function (n) { chip(n, $("abroad")); });
  });
  $("home_base").onchange = function () {
    $("otherbox").hidden = this.value !== "OTHER";
    if (this.value === "OTHER") { $("home_q").focus(); loadAirports(); }
    var r = this.value === "OTHER" ? "" : regionOf(this.value) || "IN";   // a home city abroad prices the plans there
    if (r && r !== region) { region = r; drawPlanPick(); }
  };
  $("extra_base").onchange = function () {
    $("extrabox").hidden = this.value !== "OTHER";
    if (this.value === "OTHER") { $("extra_q").focus(); loadAirports(); }
  };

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
      b.type = "button"; b.className = "chip";
      b.textContent = "+ " + f[1] + ", " + f[2] + " (" + f[0] + ")" + (f[4] === "x" ? " · no flights now" : "");
      b.onclick = function () { addOwn(f[0], f[1]); };
      box.appendChild(b);
    });
  }
  var waiting = [];
  function loadAirports(done) {   // airports.json once, for the destination picker and both home-city pickers
    if (airports) { if (done) done(); return; }
    waiting.push(done || function () {});
    if (waiting.length > 1) return;
    fetch("airports.json").then(function (r) { return r.json(); })
      .then(function (a) { airports = a; waiting.splice(0).forEach(function (f) { f(); }); })
      .catch(function () { waiting.splice(0); ["placemsg", "home_msg", "extra_msg"].forEach(function (id) {
        $(id).textContent = "Could not load the airport list. Check your connection and try again."; }); });
  }
  $("addplace").onclick = function () {
    $("placebox").hidden = false; $("placeq").focus();
    if (airports) return;
    $("placemsg").textContent = "Loading the airport list…";
    loadAirports(function () { $("placemsg").textContent = ""; showHits(); });
  };
  // Home city and second city "Somewhere else" (owner, 21 Dec 2026: "give an option of adding another city that is
  // outside of India"): any airport in the world, picked from airports.json, sent as "City (CODE)". A city we don't
  // search from yet is saved and the member is told we'll start from there soon (nothing silently dropped).
  function cityPicker(key, select) {
    var q = $(key + "_q"), box = $(key + "_hits"), msg = $(key + "_msg"), out = $(key === "home" ? "other_base" : "extra_other");
    function pick(f) {
      var code = f[0], name = f[1].replace(/[,()]/g, " ").replace(/\s+/g, " ").trim() + " (" + code + ")";
      box.textContent = "";
      if (bases[code]) {   // a city on the list: choose it there
        select.value = code; out.value = ""; select.onchange(); msg.textContent = "";
        return;
      }
      out.value = name; q.value = name;
      msg.textContent = "Picked " + name + ". We don't search fares from there yet. We've saved it and will start soon; until then your emails cover your other choices.";
      if (key === "home") { var r = regionOf(code); if (r && r !== region) { region = r; drawPlanPick(); } }
      window.tdaTrack("add-home", { code: code });
    }
    function show() {
      var t = q.value.trim();
      out.value = ""; box.textContent = ""; msg.textContent = "";
      if (t.length < 2) return;
      if (!airports) { msg.textContent = "Loading the airport list…"; loadAirports(show); return; }
      var list = hits(t);
      if (!list.length) { msg.textContent = "Nothing found. Try the nearest airport's town or its 3-letter code."; return; }
      list.forEach(function (f) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "chip";
        b.textContent = "+ " + f[1] + ", " + f[2] + " (" + f[0] + ")";
        b.onclick = function () { pick(f); };
        box.appendChild(b);
      });
    }
    q.oninput = show;
    q.onkeydown = function (ev) {
      if (ev.key !== "Enter") return;
      ev.preventDefault();
      var first = box.querySelector("button");
      if (first) first.click();
    };
  }
  cityPicker("home", $("home_base"));
  cityPicker("extra", $("extra_base"));
  $("placeq").oninput = showHits;
  $("placeq").onkeydown = function (ev) {   // Enter adds the first match, never sends the form
    if (ev.key !== "Enter") return;
    ev.preventDefault();
    var first = $("placehits").querySelector("button");
    if (first) first.click();
  };

  $("addrange").onclick = addRange;

  function asText(b) {   // one readable block per sign-up (the Google Form's single paragraph answer)
    var home = b.home_base === "OTHER" ? "other: " + b.other_base : (bases[b.home_base] || "") + " (" + b.home_base + ")";
    var dates = b.date_ranges.filter(function (r) { return r.from || r.to; }).map(function (r) { return r.from + " to " + (r.to || r.from); });
    return ["email: " + b.email, "home: " + home, "second city: " + (b.extra_base === "OTHER" ? b.extra_other : b.extra_base || "-"),
      "places: " + (b.places.join(", ") || "anywhere cheap"), "dates: " + (dates.join("; ") || "any"),
      "trip length: " + (b.trip_length || "any"), "cabin: " + b.cabin, "would pay: " + (PAY[b.would_pay] || "-"),
      "invite: " + (b.invite || "-"), "consent: yes, " + new Date().toISOString(), "form: v6"].join("\n");   // read back by tda/members.py parse_signup
  }
  function check(b) {
    if (!EMAIL.test(b.email)) return "Please enter a valid email address.";
    if (!b.home_base) return "Please choose your home city.";
    if (b.home_base === "OTHER" && !b.other_base) return "Please type your city or nearest airport, then tap it in the list.";
    if (b.extra_base === "OTHER" && !b.extra_other) return "Please type your second city, then tap it in the list (or choose None).";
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
      home_base: v("home_base"), other_base: v("other_base"), extra_base: v("extra_base"), extra_other: v("extra_other"), places: Object.keys(chosen),
      date_ranges: ranges, trip_length: v("trip_length"), cabin: f.elements.cabin.value, email: v("email").toLowerCase(),
      would_pay: f.elements.would_pay.value, consent: f.elements.consent.checked,   // only the email: no name or phone (owner, 19 Dec 2026)
      invite: f.elements.invite ? v("invite").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 14) : ""   // invite only (21 Dec 2026)
    };
    var bad = check(body);
    if (bad) { $("err").textContent = bad; return; }
    var cfg = window.TDA_SIGNUP || {};
    if (cfg.preview) {   // a private preview of the pages: nothing is sent anywhere
      $("err").textContent = "Preview: this sign-up was not sent. On the live site it goes to the sign-up form.";
      return;
    }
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
