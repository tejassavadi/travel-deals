// The plans (owner, 20 Dec 2026: "the first tier will be 1,000 per year for just economic flights. Second will be
// 2,000 for economic flight and hotels deals, and 3,000 or 5,000 it will be for business flights as well, and boutique
// hotels will also be in the 2,000 thing"). One place for the names, prices and what each holds: the home page's plan
// cards and the sign-up's plan question are drawn from it. `later` lines are not built yet (shown as "at launch").
// 21 Dec 2026 (owner: "build that within next 2-3 days"): stays, things to do and points moved from later to has.
// Elite is ₹5,000 (owner, 20 Dec 2026: "for business class make it as 5,000 a year"). Nobody pays during
// the test month; the sign-up only asks which plan they would choose.
// Prices by home region (owner, 20 Dec 2026: "if they are doing in US, the rate would be maybe $30 for economy, plus
// will be $50 and $100 for elite, and Europe will be accordingly same"). A member's region comes from their home city;
// `price` in each plan below is India's, in rupees. Europe at €30 / €50 / €100 is Claude's reading of "the same".
window.TDA_REGIONS = {
  IN: { name: "India", currency: "INR", prices: { free: 0, economy: 1000, plus: 2000, elite: 5000 } },
  US: { name: "USA", currency: "USD", prices: { free: 0, economy: 30, plus: 50, elite: 100 } },
  EU: { name: "Europe", currency: "EUR", prices: { free: 0, economy: 30, plus: 50, elite: 100 } }
};
// home airports outside India -> region (the hubs abroad in config; more as they are added)
window.TDA_REGION_OF = { JFK: "US", EWR: "US", LGA: "US", SFO: "US", SJC: "US", OAK: "US", LAX: "US", SEA: "US",
  ORD: "US", BOS: "US", IAD: "US", DCA: "US", ATL: "US", DFW: "US", IAH: "US", MIA: "US", RNO: "US", SMF: "US",
  LHR: "EU", LGW: "EU", CDG: "EU", FRA: "EU", MUC: "EU", AMS: "EU", MAD: "EU", BCN: "EU", FCO: "EU", ZRH: "EU", DUB: "EU" };
window.TDA_PLANS = [
  { id: "free", name: "Free", price: 0, per: "Always free",
    has: ["A weekly email with a few of the best deals from your city", "Economy deals, India and abroad"], later: [] },
  { id: "economy", name: "Economy", price: 1000, per: "About ₹83 a month",
    has: ["Every economy deal from your city, the day we find it", "India and abroad, one way and return",
      "Your own places, tier 2 cities too", "Rare fares 30 to 60% below normal, checked before they go out"],
    later: ["Bank and card offers that cut the fare"] },
  { id: "plus", name: "Plus", price: 2000, per: "About ₹167 a month", pick: "Most trips",
    has: ["Everything in Economy", "Stays for each deal's dates: best value, top rated, boutique or heritage",
      "Things to do at each deal's destination, picked by hand",
      "Towns with no airport, like Hampi or Munnar: where to fly, and how to go on by train or road"],
    later: ["Hotel price drops in the places you pick"] },
  { id: "elite", name: "Elite", price: 5000, per: "About ₹417 a month", top: true,
    has: ["Everything in Plus", "Business class deals from your city",
      "Pay with points on every deal: the programmes that book its airline and the cards that feed them",
      "The points guide: rates for 10 Indian banks' cards, step-by-step moves, best uses from India",
      "Points sales on now, and whether buying points beats the cash fare"],
    later: ["Premium economy deals", "First look: Elite alerts go out first", "Seats for points on your routes"] }
];
