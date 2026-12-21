// Where the live site's sign-ups go: the owner's own Google Form (19 Dec 2026). Not secret: the form's address is
// public by nature. form = the form's ".../formResponse" address; entry = the id of its one paragraph question
// ("entry.123456789"). Empty = the local `tda site` server stores them (POST /api/signup).
window.TDA_SIGNUP = {
  form: "https://docs.google.com/forms/d/e/1FAIpQLSc-TYBmW8wO1aBL_YzS-rJWVPjp_uSPvW6YwrDOH6qAuEuEzA/formResponse",
  entry: "entry.497330293"   // the form's one paragraph question, "Sign-up"
};

// Anonymous visit and click counts (site/stats.js): the owner's Umami Cloud website id. Not secret (it is in every
// page's source by nature). Empty = nothing is counted.
window.TDA_STATS = { umami: "c90c7b4b-2cdc-4d76-80cc-e4c9d755b27d" };

// The live "still there?" check on go.html (21 Dec 2026): the address of the owner's own small check service
// (tools/check-worker, a Cloudflare Worker that holds the fare key). Empty = no live check: the page shows our last
// check and Google Flights' live fare instead. Not secret: the key stays inside the service.
window.TDA_CHECK = { url: "" };
