(function () {
  "use strict";
  // The photo credits list (credits.html): every photo in photos.js, its place and photographer, with a link to the
  // photo's page on Unsplash. Every value goes in with textContent.
  var P = window.TDA_PHOTOS || {}, box = document.getElementById("credits");
  Object.keys(P).sort(function (a, b) { return P[a].place.localeCompare(P[b].place); }).forEach(function (k) {
    var p = P[k], li = document.createElement("li"), a = document.createElement("a");
    a.href = "https://unsplash.com/photos/" + p.page; a.textContent = p.alt; a.rel = "noopener";
    li.appendChild(a);
    li.appendChild(document.createTextNode(", by " + p.by));
    box.appendChild(li);
  });
})();
