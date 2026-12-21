(function () {
  "use strict";
  // Real photos for the postcards (20 Dec 2026: the owner asked for photogenic pictures "like Pomelo or Going").
  // Every photo is from Unsplash, free to use under the Unsplash License (https://unsplash.com/license), downloaded
  // into site/img/ at 800 x 480 so nothing loads from another site. The photographer is credited on each picture and
  // on credits.html. A place gets its own photo, else its country's (owner, 20 Dec: "for Antalya it should have been
  // Turkey something, not really flight image"), else (India only) its kind of place, else a European street for
  // Europe; anywhere else keeps the drawn scene (scenes.js), never a plane or another country. The scene is also the
  // fallback if a picture fails to load.
  var P = {
    "addisababa": {"by": "Yohannes Minas", "page": "body-of-water-near-city-buildings-during-daytime-YPLosSc3w6A", "alt": "Addis Ababa's towers reflected in a lake", "place": "Addis Ababa"},
    "alps": {"by": "Ricardo Gomez Angel", "page": "mountain-and-houses-58uZCE8zrdk", "alt": "Snow peaks above a mountain lake", "place": "The mountains"},
    "andaman": {"by": "tatonomusic", "page": "green-palm-trees-on-white-sand-beach-during-daytime-60-LviCN4F4", "alt": "Palm trees over a white sand beach in the Andamans", "place": "Andaman Islands"},
    "aurora": {"by": "Lightscape", "page": "northern-lights-over-snow-capped-mountian-LtnPejWDSAY", "alt": "Northern lights over snowy hills", "place": "The far north"},
    "baku": {"by": "Lloyd Alozie", "page": "flame-towers-and-mosque-in-baku-CqwICExDNu4", "alt": "The Flame Towers above Baku", "place": "Baku"},
    "bali": {"by": "Niklas Weiss", "page": "rice-terraces-in-tegelalang-bali--2WlTWZLnRc", "alt": "Rice terraces in Tegallalang, Bali", "place": "Bali"},
    "bali-penida": {"by": "Alfiano Sutianto", "page": "beach-and-limestone-cliffs-in-nusa-penida-exFdOWkYBQw", "alt": "Limestone cliffs over a beach on Nusa Penida", "place": "Bali"},
    "bangkok": {"by": "Alejandro Cartagena", "page": "orange-temples-during-daytime-B64B6-kAWlw", "alt": "Temple roofs in Bangkok", "place": "Bangkok"},
    "bangkok-tuktuk": {"by": "Florian Wehde", "page": "two-auto-rickshaw-on-the-street--y3sidWvDxg", "alt": "Tuk-tuks under neon signs in Bangkok's Chinatown", "place": "Bangkok"},
    "beach-golden": {"by": "Sean Oulashin", "page": "seashore-during-golden-hour-KMn4VEeEPR8", "alt": "Waves on a sandy beach at golden hour", "place": "A beach"},
    "bucharest": {"by": "Alex Stavrică", "page": "brown-concrete-building-near-river-during-daytime-tf0rtCMlQ-4", "alt": "The Palace of Justice on the Dâmbovița river, Bucharest", "place": "Bucharest"},
    "capetown": {"by": "kylefromthenorth", "page": "clifton-beach-and-twelve-apostles-mountains-UrhglJ-2Q8M", "alt": "Clifton beach below the Twelve Apostles, Cape Town", "place": "Cape Town"},
    "cappadocia": {"by": "Timur Garifov", "page": "hot-air-balloons-on-the-sky-during-daytime-p2RbLnqWPVY", "alt": "Hot air balloons over Cappadocia", "place": "Cappadocia"},
    "china-wall": {"by": "Hanson Lu", "page": "great-wall-of-china-china-_8EFj6ISA08", "alt": "The Great Wall of China on a ridge in autumn", "place": "China"},
    "chisinau": {"by": "Dorin Seremet", "page": "white-and-green-dome-building-under-blue-sky-during-daytime-Qhy0SX5vv8w", "alt": "The Nativity Cathedral in Chișinău", "place": "Chișinău"},
    "dubai": {"by": "David Rodrigo", "page": "burj-khalifa-and-highway-in-dubai-Fr6zexbmjmc", "alt": "The Burj Khalifa and Dubai's skyline at dusk", "place": "Dubai"},
    "egypt": {"by": "Jeremy Bishop", "page": "pyramid-of-khafre-HcgK4WoBwzg", "alt": "The Pyramid of Khafre at Giza", "place": "Egypt"},
    "elnido": {"by": "Eibner Saliba", "page": "el-nido-coastal-town-aerial-view-3T9dDY0WqDI", "alt": "El Nido bay from above, Philippines", "place": "The Philippines"},
    "europe-houses": {"by": "Oona Ahonen", "page": "a-row-of-buildings-WgSfhO5FlxM", "alt": "Old town houses in warm evening light", "place": "Europe"},
    "goa-beach": {"by": "alexey turenkov", "page": "blue-body-of-water-under-sunny-sky-bWJiSZjIgTM", "alt": "Turquoise sea and a palm-lined beach in Goa", "place": "Goa"},
    "goa-huts": {"by": "Sumit Sourav", "page": "beach-huts-and-palm-trees-eSRtxPd9q1c", "alt": "Colourful beach huts under palm trees in Goa", "place": "Goa"},
    "hangzhou": {"by": "Luobing", "page": "a-building-sitting-on-top-of-a-lake-next-to-a-forest-42Ah4zCgT-w", "alt": "A pavilion by West Lake, Hangzhou", "place": "Hangzhou"},
    "hongkong": {"by": "Manson", "page": "hong-kong-skyline-across-victoria-harbour-4vf1KEkD7Gc", "alt": "Hong Kong's skyline across Victoria Harbour", "place": "Hong Kong"},
    "jabalpur": {"by": "Ankit Dandhare", "page": "red-boat-on-body-of-water-near-brown-rock-formation-during-daytime-AwF_P5BiJno", "alt": "A boat between the marble rocks of Bhedaghat, Jabalpur", "place": "Jabalpur"},
    "jaipur": {"by": "Aditya Siva", "page": "men-riding-decorated-horses-past-hawa-mahal-6rDbvXzIVpQ", "alt": "Decorated horses passing Hawa Mahal, Jaipur", "place": "Jaipur"},
    "jaipur-amber": {"by": "Meriç Dağlı", "page": "amber-fort-zigzagging-paths-in-jaipur-ZgbzOZW9U3o", "alt": "The zigzag paths up to Amber Fort, Jaipur", "place": "Jaipur"},
    "jaisalmer": {"by": "Hardik Moradiya", "page": "three-camels-are-sitting-in-the-sand-in-the-desert-2E5b80ReS7A", "alt": "Camels resting on the dunes near Jaisalmer", "place": "The Thar desert"},
    "japan-fuji": {"by": "David Edelstein", "page": "mount-fuji-japan-N4DbvTUDikw", "alt": "The Chureito Pagoda below Mount Fuji", "place": "Japan"},
    "japan-kyoto": {"by": "Su San Lee", "page": "pagoda-surrounded-by-trees-E_eWwM29wfU", "alt": "A pagoda above autumn trees in Kyoto", "place": "Japan"},
    "kashmir": {"by": "Praneet Kumar", "page": "brown-horse-on-green-grass-field-near-snow-covered-mountain-during-daytime-H8dcf-v98mA", "alt": "A horse grazing in a Himalayan meadow", "place": "Kashmir"},
    "kashmir-lake": {"by": "Isa", "page": "green-and-brown-wooden-house-on-lake-near-snow-covered-mountain-during-daytime-72GwiojCwoI", "alt": "Houseboats on Dal Lake below the mountains", "place": "Srinagar"},
    "kenya": {"by": "Sergey Pesterev", "page": "mount-kilimanjaro-in-amboseli-national-park-DWXR-nAbxCk", "alt": "Kilimanjaro above the plains of Amboseli, Kenya", "place": "East Africa"},
    "kenya-giraffe": {"by": "Harshil Gudka", "page": "giraffe-behind-acacia-tree-in-landscape-kfxEUCTUeyg", "alt": "A giraffe behind an acacia tree at sunset", "place": "East Africa"},
    "kerala": {"by": "Abhishek Prasad", "page": "houseboat-on-alappuzha-backwaters-ii0oWs5abCo", "alt": "A houseboat on the backwaters of Alappuzha", "place": "Kerala"},
    "kualalumpur": {"by": "Esmonde Yong", "page": "petronas-towers-skyline-in-kuala-lumpur--9B08uduMyY", "alt": "The Petronas Towers at night, Kuala Lumpur", "place": "Malaysia"},
    "ladakh": {"by": "Prabhav Kashyap Godavarthy", "page": "indus-and-zanskar-rivers-at-sangam-XTroPPNq6JA", "alt": "The Indus and Zanskar rivers meeting in Ladakh", "place": "Ladakh"},
    "ladakh-leh": {"by": "Anand Mahajan", "page": "city-nestled-at-the-base-of-snow-capped-mountains-DEnRhOQr9uQ", "alt": "Leh below snow-capped mountains", "place": "Leh"},
    "lagoon": {"by": "Cris Tagupa", "page": "aerial-photo-of-body-of-water-between-mountains-9ZXHUr5aCwM", "alt": "A lagoon between limestone islands, Philippines", "place": "The Philippines"},
    "london": {"by": "Charles Postiaux", "page": "tower-bridge-and-london-skyscrapers-Q6UehpkBSnQ", "alt": "Tower Bridge over the Thames, London", "place": "London"},
    "luxembourg": {"by": "Tobias Reich", "page": "grund-district-cityscape-in-luxembourg-Fo-g4x9Ap_0", "alt": "The Grund district on the Alzette river, Luxembourg City", "place": "Luxembourg City"},
    "mogadishu": {"by": "Mohamed Abukar", "page": "cityscape-with-historic-building-and-lush-trees-RUBQviNc0ko", "alt": "Mogadishu from above, with the old cathedral in Hamar Weyne", "place": "Mogadishu"},
    "munich": {"by": "ian kelsall", "page": "aerial-view-of-city-buildings-during-sunset-MEUvVqkU3QI", "alt": "Munich's old town at sunset", "place": "Munich"},
    "munnar": {"by": "Navi", "page": "tea-plantations-on-rolling-hills-nZniGS757fY", "alt": "Tea hills at sunset", "place": "Tea country"},
    "nepal": {"by": "Sebastian Pena Lambarri", "page": "buddhist-stupa-before-himalayan-peaks-Wj9ELwGXa6c", "alt": "A stupa with prayer flags below Himalayan peaks", "place": "Nepal"},
    "newyork": {"by": "Luca Bravo", "page": "_QdFx92MO2U", "alt": "Manhattan's skyline at dusk, New York", "place": "New York"},
    "oldtown": {"by": "Jahanzeb Ahsan", "page": "a-cobblestone-street-in-a-european-city-5u__PO9hXvA", "alt": "A cobbled street in a European old town", "place": "Europe"},
    "paris": {"by": "Chris Karidis", "page": "eiffel-tower-paris-france-nnzkZNYWHaU", "alt": "The Eiffel Tower over the Seine, Paris", "place": "Paris"},
    "prague": {"by": "William Zhang", "page": "charles-bridge-and-prague-castle-6En4WYsNYXM", "alt": "Charles Bridge and Prague Castle at golden hour", "place": "Prague"},
    "qingdao": {"by": "古 古", "page": "a-city-with-red-roofs-and-a-body-of-water-in-the-background-Fwo8xRfRSfM", "alt": "Red roofs of Qingdao's old town above the sea", "place": "Qingdao"},
    "rome": {"by": "David Köhler", "page": "colosseum-arena-photography-VFRTXGw1VjU", "alt": "The Colosseum, Rome", "place": "Rome"},
    "samarkand": {"by": "Ozodbek Erkinov", "page": "a-large-ornate-building-with-a-dome-hvLu3ABC1n0", "alt": "The Registan's blue domes, Samarkand", "place": "Samarkand"},
    "seoul": {"by": "Yohan Cho", "page": "Mwvhyd22Lyw", "alt": "Seoul at dusk with Namsan Tower", "place": "Seoul"},
    "seychelles": {"by": "Christian Cacciamani", "page": "large-rocks-on-the-island-jPmurJKSL_0", "alt": "Granite boulders and turquoise sea in the Seychelles", "place": "Seychelles"},
    "shanghai": {"by": "Freeman Zhou", "page": "lujiazui-skyline-at-the-bund-shanghai-oV9hp8wXkPE", "alt": "The Lujiazui skyline over the Huangpu River, Shanghai", "place": "Shanghai"},
    "singapore": {"by": "Hu Chen", "page": "marina-bay-sands-singapore-__cBlRzLSTg", "alt": "Marina Bay Sands, Singapore", "place": "Singapore"},
    "singapore-gardens": {"by": "Coleen Rivas", "page": "supertrees-at-gardens-by-the-bay-singapore-OZ2rS2zCjNo", "alt": "The Supertrees at Gardens by the Bay, Singapore", "place": "Singapore"},
    "srilanka": {"by": "Hendrik Cornelissen", "page": "blue-train-on-nine-arches-bridge-jpTT_SAU034", "alt": "A blue train on the Nine Arches Bridge, Ella", "place": "Sri Lanka"},
    "srilanka-sigiriya": {"by": "Dylan Shaw", "page": "sigiriya-rock-fortress-in-sri-lanka-smUAKwMT8XA", "alt": "Sigiriya rock fortress above the forest", "place": "Sri Lanka"},
    "stay-heritage-pool": {"by": "Ish Consul", "page": "a-large-swimming-pool-with-a-lounge-chair-next-to-it-i56w4ah3wAY", "alt": "A heritage hotel's pool in Rajasthan", "place": "Heritage haveli, Rajasthan"},
    "stay-jaisalmer-fort": {"by": "Hotel Lal Garh Fort and Palace", "page": "a-table-and-chairs-on-a-balcony-overlooking-a-city-9hz-7Qpg5wc", "alt": "A terrace table looking over Jaisalmer fort", "place": "Fort-view terrace, Jaisalmer"},
    "stay-maldives": {"by": "Rayyu Maldives", "page": "aerial-photography-of-resort-rooms-and-island-xPsFXsbXJRg", "alt": "Water villas on a Maldives island", "place": "Water villas, Maldives"},
    "stay-udaipur-pool": {"by": "Mufaddal Photowala", "page": "sunset-over-a-luxurious-pool-traditional-architecture-and-distant-mountains-IDzYfgcPz9Q", "alt": "A palace hotel pool at sunset near Udaipur", "place": "Lake palace pool, Udaipur"},
    "sydney": {"by": "Dan Freeman", "page": "sydney-opera-house-during-daytime-7Zb7kUyQg1E", "alt": "Sydney Opera House and the harbour", "place": "Sydney"},
    "tbilisi": {"by": "Neil Sengupta", "page": "city-with-high-rise-buildings-under-orange-skies-emWzYc5XC_A", "alt": "Tbilisi's old town at sunset", "place": "Tbilisi"},
    "telaviv": {"by": "Shai Pal", "page": "aerial-view-photography-of-city-beside-body-of-water-yBJuiaMHlsk", "alt": "Old Jaffa and the Tel Aviv shore", "place": "Tel Aviv"},
    "udaipur": {"by": "Maitree Patel", "page": "city-palace-on-lake-pichola-udaipur-t2x2R0ZpXpw", "alt": "The City Palace on Lake Pichola, Udaipur", "place": "Udaipur"},
    "varanasi": {"by": "Srivatsan Balaji", "page": "boats-on-ganges-river-in-varanasi-T5s48osIQTU", "alt": "Boats before the ghats of Varanasi", "place": "Varanasi"},
    "varanasi-aarti": {"by": "Chandramouli Bakulapally", "page": "ritual-with-oil-lamps-in-varanasi-V3kokTYkDvw", "alt": "Evening aarti with oil lamps by the Ganges", "place": "Varanasi"},
    "vietnam": {"by": "Marina Lobato", "page": "boats-on-turquoise-ha-long-bay-kG7pOXbBfNs", "alt": "Boats among the limestone islands of Ha Long Bay", "place": "Vietnam"},
    "xian": {"by": "Aaron Greenwood", "page": "terracotta-soldiers-xZDWEEMS3sA", "alt": "The Terracotta Army, Xi'an", "place": "Xi'an"}
  };
  // A deal shows a photo only when the photo is of that destination itself, a city or a landmark in it (owner,
  // 21 Dec 2026: "The latest image you sent still had photos which is not matching to city"). No country or kind-of-
  // place stand-ins: a place without its own photo keeps the drawn scene (site) or its name on a band (email). Every
  // photo's location was checked on its Unsplash page, and each file was opened and looked at on the live site
  // (21 Dec 2026). Bhedaghat's marble rocks are 20 km out of Jabalpur, so Jabalpur has no photo of its own yet. Photos kept but not mapped (Japan, Sri Lanka, Seychelles ...)
  // show a place near, not at, an airport we search; they stay credited for later use.
  var BY_CODE = {
    "goa-beach goa-huts": "GOI GOX",
    "udaipur": "UDR",
    "jaipur jaipur-amber": "JAI",
    "jaisalmer": "JSA",
    "ladakh-leh": "IXL",
    "kashmir-lake": "SXR",
    "varanasi varanasi-aarti": "VNS",
    "dubai": "DXB DWC",
    "bangkok bangkok-tuktuk": "BKK DMK",
    "singapore singapore-gardens": "SIN",
    "bali bali-penida": "DPS",
    "elnido": "ENI",
    "cappadocia": "NAV",
    "tbilisi": "TBS",
    "samarkand": "SKD",
    "baku": "GYD",
    "capetown": "CPT",
    "london": "LHR LGW LCY STN LTN",
    "paris": "CDG ORY",
    "rome": "FCO CIA",
    "munich": "MUC",
    "prague": "PRG",
    "luxembourg": "LUX",
    "bucharest": "OTP BBU",
    "chisinau": "RMO",
    "telaviv": "TLV",
    "egypt": "CAI SPX",
    "shanghai": "PVG SHA",
    "qingdao": "TAO",
    "hangzhou": "HGH",
    "xian": "XIY",
    "hongkong": "HKG",
    "seoul": "ICN GMP",
    "kualalumpur": "KUL",
    "vietnam": "VDO",
    "addisababa": "ADD",
    "mogadishu": "MGQ",
    "newyork": "JFK EWR LGA",
    "sydney": "SYD"
  };
  var V = "?v=20261221d";   // a new picture under an old name must not come from a browser's cache
  var code2 = {};
  Object.keys(BY_CODE).forEach(function (k) { BY_CODE[k].split(" ").forEach(function (c) { code2[c] = k; }); });
  function pick(list, code, used) {   // the same place gets the same photo; a photo already on the page is skipped
    var names = list.split(" "), h = 0;
    for (var i = 0; i < String(code).length; i++) h = (h * 31 + String(code).charCodeAt(i)) >>> 0;
    for (var j = 0; j < names.length; j++) {
      var n = names[(h + j) % names.length];
      if (!used || !used[n]) return n;
    }
    return names[h % names.length];
  }
  // tdaPhoto(code, "Place, Country", used) -> {name, src, alt, by, place, link} or null; used: {name: true} of photos
  // already on the page (optional), so a grid doesn't repeat one when the place has another
  window.tdaPhoto = function (code, placeName, used) {
    var list = code2[code];   // this destination's own photos only
    if (!list) return null;   // no photo of this place itself: the drawn scene
    var name = pick(list, code, used), p = P[name];
    if (!p) return null;
    if (used) used[name] = true;
    return { name: name, src: "img/" + name + ".webp" + V, alt: p.alt, by: p.by, place: p.place, link: "https://unsplash.com/photos/" + p.page };
  };
  window.TDA_PHOTOS = P;
})();
