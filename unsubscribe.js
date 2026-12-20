(function () {
  "use strict";
  // A member's stop link (tda/alerts.py stop_url): unsubscribe.html?c=<code>. The code names the member without
  // showing the email. A tap posts "stop: <code>" to the sign-up form; the PC reads it within hours, deletes the
  // member's details and their form answers (tda/members.py import_responses). A button, not the link alone, so a mail
  // scanner opening the link stops nobody.
  var $ = function (id) { return document.getElementById(id); };
  var code = (new URLSearchParams(location.search).get("c") || "").toLowerCase().replace(/[^0-9a-f]/g, "").slice(0, 32);
  if (!code) {
    $("ask").hidden = true;
    $("err").textContent = "This link is incomplete. Reply STOP to any of our emails instead.";
    return;
  }
  $("stop").onclick = function () {
    var cfg = window.TDA_SIGNUP || {};
    if (!cfg.form || !cfg.entry) {
      $("err").textContent = "Stopping by link is not open yet. Reply STOP to any of our emails instead.";
      return;
    }
    var data = new URLSearchParams();
    data.append(cfg.entry, "stop: " + code + "\nform: stop-v1");
    $("stop").disabled = true;
    fetch(cfg.form, { method: "POST", mode: "no-cors", body: data })
      .then(function () { $("ask").hidden = true; $("done").hidden = false; })
      .catch(function () {
        $("stop").disabled = false;
        $("err").textContent = "Could not send it. Check your connection and try again, or reply STOP to any of our emails.";
      });
  };
})();
