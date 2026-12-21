(function () {
  "use strict";
  // Postcard pictures for deal cards (20 Dec 2026: the owner asked for pictures of the places). Drawn here as flat
  // travel-poster scenes, so nothing is copied from anyone and nothing loads from another site. One scene per kind of
  // place; a deal picks its scene by airport code, then by country, else a city skyline. Real photos can replace a
  // scene later (docs/LAUNCH.md "Pictures").
  var S = {
    beach: '<rect width="400" height="240" fill="#ffd9a6"/><circle cx="300" cy="92" r="38" fill="#ff8b3d"/>' +
      '<rect y="128" width="400" height="44" fill="#2a8a99"/><rect y="150" width="400" height="10" fill="#57b3bd"/>' +
      '<path d="M0 172h400v68H0z" fill="#f2cf94"/><path d="M0 182c80-14 170-12 260 2s110 8 140 2v10H0z" fill="#e7bd7c"/>' +
      '<path d="M86 236c-6-50 4-96 28-132" fill="none" stroke="#6b4426" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M114 104c-30-10-56-2-72 18 22-6 46-6 72-18zm0 0c26-16 54-14 74 2-24 0-48 0-74-2zm0 0c-12-24-34-34-58-30 18 10 38 18 58 30zm0 0c14-22 38-30 62-24-20 8-42 14-62 24zm0 0c-4 24-16 42-34 52 10-20 22-36 34-52z" fill="#2f6b45"/>',
    mountains: '<rect width="400" height="240" fill="#cfe2f3"/><path d="M0 170 70 92l46 44 64-82 70 86 40-38 110 92v46H0z" fill="#8ea7c9"/>' +
      '<path d="M180 54l-26 34 14-4 12 12 14-16 14 6z" fill="#fff"/><path d="M70 92l-18 20 12-2 8 8 10-10z" fill="#fff"/>' +
      '<path d="M0 240V186l90-48 60 40 80-70 90 66 80-40v106z" fill="#4c5f80"/><path d="M230 108l-22 20 12-2 10 10 12-12 10 4z" fill="#fff"/>' +
      '<path d="M40 150 330 118" stroke="#5a4a3a" stroke-width="1.5"/>' +
      '<path d="M60 148l10 10 8-12zM100 144l10 10 8-12zM140 139l10 10 8-12zM180 135l10 10 8-12zM220 131l10 10 8-12zM260 126l10 10 8-12zM300 122l10 10 8-12z" fill="#e94b3c"/>' +
      '<path d="M80 146l10 10 8-12zM120 142l10 10 8-12zM160 137l10 10 8-12zM200 133l10 10 8-12zM240 128l10 10 8-12zM280 124l10 10 8-12z" fill="#2f7fd6"/>',
    palace: '<rect width="400" height="240" fill="#ffd08f"/><circle cx="90" cy="70" r="26" fill="#fff1c9"/>' +
      '<path d="M0 150h400v90H0z" fill="#4f8fb0"/><path d="M0 170h400M0 192h400M0 214h400" stroke="#7cb2cc" stroke-width="3" stroke-dasharray="30 22"/>' +
      '<path d="M120 150V98h160v52z" fill="#f6e8d0"/><path d="M150 98V78h100v20z" fill="#f6e8d0"/>' +
      '<path d="M160 78a20 20 0 0 1 40 0zm40 0a20 20 0 0 1 40 0zM120 98a14 14 0 0 1 28 0zm124 0a14 14 0 0 1 28 0zm8 0" fill="#f6e8d0"/>' +
      '<path d="M134 150v-22a8 8 0 0 1 16 0v22zm28 0v-22a8 8 0 0 1 16 0v22zm28 0v-22a8 8 0 0 1 16 0v22zm28 0v-22a8 8 0 0 1 16 0v22zm28 0v-22a8 8 0 0 1 16 0v22z" fill="#c98f5c"/>' +
      '<path d="M120 150h160l-8 16H128z" fill="#a9cbe0"/>',
    desert: '<rect width="400" height="240" fill="#ffe2bd"/><circle cx="110" cy="80" r="30" fill="#ff9f4a"/>' +
      '<path d="M284 170V40l6-20 6 20v130z" fill="#7a5a48"/><path d="M262 170V92h16v78zm40 0V104h14v66zm26 0v-46h12v46z" fill="#8c6a55"/>' +
      '<path d="M0 176c60-26 130-30 210-8s140 18 190-6v78H0z" fill="#e9a862"/><path d="M0 206c90-24 180-20 260 2s110 10 140 0v32H0z" fill="#d98c45"/>' +
      '<path d="M70 192c4-10 12-14 18-10s4 12 10 12 8-8 14-6l-4 10-34 2z" fill="#6b4426"/>',
    ghats: '<rect width="400" height="240" fill="#ffb978"/><circle cx="320" cy="64" r="24" fill="#ffe7b3"/>' +
      '<path d="M40 122V70l20-30 20 30v52zm60 0V82l16-24 16 24v40zm170 0V76l18-28 18 28v46z" fill="#8a4b2f"/>' +
      '<path d="M0 122h400v18H0z" fill="#b8704a"/><path d="M0 140h400v12H0z" fill="#cf8a5d"/><path d="M0 152h400v10H0z" fill="#dfa274"/>' +
      '<path d="M0 162h400v78H0z" fill="#3e6f8e"/><path d="M30 186h80M180 204h110M300 178h60" stroke="#ffcf8a" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M150 182h70l-10 12h-50z" fill="#5a3320"/><path d="M184 182v-18" stroke="#5a3320" stroke-width="3"/>' +
      '<circle cx="70" cy="132" r="3" fill="#ffd25a"/><circle cx="210" cy="131" r="3" fill="#ffd25a"/><circle cx="330" cy="133" r="3" fill="#ffd25a"/>',
    tea: '<rect width="400" height="240" fill="#d7ecef"/><path d="M60 60c10-12 30-12 40 0 14-4 24 6 20 14H52c-8-6 0-16 8-14zm220 20c8-10 24-10 32 0 12-2 18 6 16 12h-54c-6-6 0-14 6-12z" fill="#fff"/>' +
      '<path d="M0 140c70-40 150-50 230-20s120 20 170 0v120H0z" fill="#5f9e66"/><path d="M0 180c90-36 180-40 260-14s100 16 140 6v68H0z" fill="#3f7f4f"/>' +
      '<path d="M20 160c60-20 120-24 180-12M30 196c80-26 160-28 240-10M200 132c50-6 100 0 160-4" stroke="#8cc28f" stroke-width="5" stroke-linecap="round" fill="none" stroke-dasharray="2 12"/>' +
      '<path d="M0 222c100-18 220-16 400 0v18H0z" fill="#2f6040"/>',
    backwaters: '<rect width="400" height="240" fill="#ffe0b0"/><circle cx="96" cy="74" r="28" fill="#ff9a50"/>' +
      '<path d="M0 140h400v100H0z" fill="#2f7d72"/><path d="M0 160h400M0 186h400M0 212h400" stroke="#53a596" stroke-width="3" stroke-dasharray="40 26"/>' +
      '<path d="M120 170h150l-18 22H140z" fill="#7a4a22"/><path d="M140 170c4-22 18-34 56-34s56 12 60 34z" fill="#c99a52"/><path d="M152 170v-18m24 18v-24m24 24v-24m24 24v-18" stroke="#7a4a22" stroke-width="3"/>' +
      '<path d="M330 140c-4-36 2-66 18-92" fill="none" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M348 48c-24-8-44 0-56 14 18-4 36-4 56-14zm0 0c20-12 42-10 56 2-18 0-36 0-56-2zm0 0c-8-18-26-26-44-22 14 8 30 14 44 22zm0 0c10-16 30-22 48-18-16 6-32 10-48 18z" fill="#2f6b45"/>',
    city: '<rect width="400" height="240" fill="#c9d8fb"/><path d="M40 60c80-30 200-30 330 10" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="10 8"/>' +
      '<path d="M360 66l18 4-6-8z" fill="#3b4a7a"/>' +
      '<path d="M20 240V130h40v110zm50 0V96h46v144zm56 0v-80h34v80zm44 0V112h38v128zm48 0V80h30v160zm40 0v-96h44v96zm54 0v-64h36v64z" fill="#3c4b7c"/>' +
      '<path d="M0 240v-40h400v40z" fill="#2a3560"/>' +
      '<path d="M82 110h8v8h-8zm16 0h8v8h-8zm-16 20h8v8h-8zm16 20h8v8h-8zm136-56h6v8h-6zm12 22h6v8h-6zm-12 22h6v8h-6zm90 32h8v8h-8zm16 20h8v8h-8z" fill="#ffd25a"/>'
  };
  var BY_CODE = {
    beach: "GOI GOX IXZ AGX MPH DPS HKT USM KBV MLE CMB IXE CCJ CNN PNY VTZ MRU SEZ LGK DAD CXR NHA PQC USM BKI",
    backwaters: "COK TRV CJB",
    mountains: "IXL SXR KUU DHM SLV IXJ PYG DED PGH KTM PBH TBS GYD EVN ALA FRU ZRH GVA INN",
    palace: "UDR JAI JDH",
    desert: "JSA BHJ BKB DXB DWC AUH SHJ DOH MCT RUH JED DMM BAH KWI CAI AMM RKT",
    ghats: "VNS IXD AYJ GAY KBK IXM TIR BBI HJR",
    tea: "JRH DIB IXB GAU IXS IMF SHL DMU AJL IXA TEZ IXI HGI"
  };
  var BY_COUNTRY = { Maldives: "beach", Philippines: "beach", "Sri Lanka": "beach", Mauritius: "beach", Seychelles: "beach",
    Indonesia: "beach", Georgia: "mountains", Azerbaijan: "mountains", Armenia: "mountains", Nepal: "mountains",
    Bhutan: "mountains", Kazakhstan: "mountains", Kyrgyzstan: "mountains", Switzerland: "mountains",
    "United Arab Emirates": "desert", Qatar: "desert", Oman: "desert", "Saudi Arabia": "desert", Bahrain: "desert",
    Kuwait: "desert", Egypt: "desert", Jordan: "desert" };
  var kind = {};
  Object.keys(BY_CODE).forEach(function (k) { BY_CODE[k].split(" ").forEach(function (c) { kind[c] = k; }); });
  window.tdaSceneKind = function (code, placeName) {   // the kind of place (photos.js picks a photo by it)
    var country = String(placeName || "").split(", ").pop();
    return kind[code] || BY_COUNTRY[country] || "city";
  };
  window.tdaScene = function (code, placeName) {   // an SVG string: fixed drawings, no data inside
    var k = window.tdaSceneKind(code, placeName);
    return '<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">' + S[k] + "</svg>";
  };
})();
