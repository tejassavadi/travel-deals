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
    "abudhabi": {"by": "David Rodrigo", "page": "sheikh-zayed-grand-mosque-in-abu-dhabi-kZ1zThg6G40", "alt": "The Sheikh Zayed Grand Mosque at dusk, Abu Dhabi", "place": "Abu Dhabi"},
    "addisababa": {"by": "Yohannes Minas", "page": "body-of-water-near-city-buildings-during-daytime-YPLosSc3w6A", "alt": "Addis Ababa's towers reflected in a lake", "place": "Addis Ababa"},
    "ahmedabad": {"by": "Karan Suthar", "page": "a-bridge-over-a-body-of-water-with-buildings-in-the-background-GIXSkQ6lrwI", "alt": "The Atal Bridge over the Sabarmati, Ahmedabad", "place": "Ahmedabad"},
    "alps": {"by": "Ricardo Gomez Angel", "page": "mountain-and-houses-58uZCE8zrdk", "alt": "Snow peaks above a mountain lake", "place": "The mountains"},
    "amritsar": {"by": "Laurentiu Morariu", "page": "golden-temple-in-amritsar-rmvKPryg47I", "alt": "The Golden Temple and its pool, Amritsar", "place": "Amritsar"},
    "amsterdam": {"by": "Adrien Olichon", "page": "boats-on-canal-in-amsterdam-QRtym77B6xk", "alt": "Boats on a canal in Amsterdam", "place": "Amsterdam"},
    "andaman": {"by": "tatonomusic", "page": "green-palm-trees-on-white-sand-beach-during-daytime-60-LviCN4F4", "alt": "Palm trees over a white sand beach in the Andamans", "place": "Andaman Islands"},
    "ankara": {"by": "Shah Zaman Khan", "page": "anitkabir-mausoleum-in-ankara-VlrNwQ8yJZc", "alt": "Anıtkabir, Ankara", "place": "Ankara"},
    "antalya": {"by": "Sergei Chyrkov", "page": "a-view-of-a-town-with-a-body-of-water-in-the-background-s9LGmt07atA", "alt": "Old town roofs above the sea, Antalya", "place": "Antalya"},
    "aurangabad": {"by": "Jayanth Muppaneni", "page": "a-large-white-building-with-a-dome-on-top-of-it-5ScfLBFI4yc", "alt": "Bibi Ka Maqbara, Chhatrapati Sambhajinagar", "place": "Chhatrapati Sambhajinagar"},
    "aurora": {"by": "Lightscape", "page": "northern-lights-over-snow-capped-mountian-LtnPejWDSAY", "alt": "Northern lights over snowy hills", "place": "The far north"},
    "ayodhya": {"by": "Shivam Tiwari", "page": "a-large-building-with-a-domed-roof-nJSrCrD3QPw", "alt": "The river ghats at Ayodhya", "place": "Ayodhya"},
    "baku": {"by": "Lloyd Alozie", "page": "flame-towers-and-mosque-in-baku-CqwICExDNu4", "alt": "The Flame Towers above Baku", "place": "Baku"},
    "bali": {"by": "Niklas Weiss", "page": "rice-terraces-in-tegelalang-bali--2WlTWZLnRc", "alt": "Rice terraces in Tegallalang, Bali", "place": "Bali"},
    "bali-penida": {"by": "Alfiano Sutianto", "page": "beach-and-limestone-cliffs-in-nusa-penida-exFdOWkYBQw", "alt": "Limestone cliffs over a beach on Nusa Penida", "place": "Bali"},
    "bangkok": {"by": "Alejandro Cartagena", "page": "orange-temples-during-daytime-B64B6-kAWlw", "alt": "Temple roofs in Bangkok", "place": "Bangkok"},
    "bangkok-tuktuk": {"by": "Florian Wehde", "page": "two-auto-rickshaw-on-the-street--y3sidWvDxg", "alt": "Tuk-tuks under neon signs in Bangkok's Chinatown", "place": "Bangkok"},
    "beach-golden": {"by": "Sean Oulashin", "page": "seashore-during-golden-hour-KMn4VEeEPR8", "alt": "Waves on a sandy beach at golden hour", "place": "A beach"},
    "beirut": {"by": "Michael Wave", "page": "a-rocky-cliff-next-to-a-body-of-water-a_jnJwL5dTU", "alt": "The Pigeon Rocks off Raouché, Beirut", "place": "Beirut"},
    "bengaluru": {"by": "Jayanth Muppaneni", "page": "ornate-building-with-dome-against-clear-blue-sky-wKbkirQg6TE", "alt": "The Vidhana Soudha, Bengaluru", "place": "Bengaluru"},
    "bordeaux": {"by": "Wojciech Rzepka", "page": "a-large-building-with-a-large-body-of-water-in-front-of-it-ZtrpZX8ZGx8", "alt": "Place de la Bourse and its water mirror, Bordeaux", "place": "Bordeaux"},
    "brunei": {"by": "Jie Yeu Teoh", "page": "a-boat-that-is-sitting-in-the-water-41dRc0wHnsM", "alt": "The Omar Ali Saifuddien Mosque and its stone boat, Bandar Seri Begawan", "place": "Bandar Seri Begawan"},
    "bucharest": {"by": "Alex Stavrică", "page": "brown-concrete-building-near-river-during-daytime-tf0rtCMlQ-4", "alt": "The Palace of Justice on the Dâmbovița river, Bucharest", "place": "Bucharest"},
    "capetown": {"by": "kylefromthenorth", "page": "clifton-beach-and-twelve-apostles-mountains-UrhglJ-2Q8M", "alt": "Clifton beach below the Twelve Apostles, Cape Town", "place": "Cape Town"},
    "cappadocia": {"by": "Timur Garifov", "page": "hot-air-balloons-on-the-sky-during-daytime-p2RbLnqWPVY", "alt": "Hot air balloons over Cappadocia", "place": "Cappadocia"},
    "catania": {"by": "Cyril", "page": "catania-rooftops-with-mount-etna-qaIFbEB9mw0", "alt": "Catania's roofs below Mount Etna", "place": "Catania"},
    "chennai": {"by": "Abhishek Koli", "page": "brown-and-blue-concrete-building-under-blue-sky-during-daytime-GNs2DsNStbc", "alt": "A temple tower in Chennai", "place": "Chennai"},
    "china-wall": {"by": "Hanson Lu", "page": "great-wall-of-china-china-_8EFj6ISA08", "alt": "The Great Wall of China on a ridge in autumn", "place": "China"},
    "chisinau": {"by": "Dorin Seremet", "page": "white-and-green-dome-building-under-blue-sky-during-daytime-Qhy0SX5vv8w", "alt": "The Nativity Cathedral in Chișinău", "place": "Chișinău"},
    "colombo": {"by": "Thilina Alagiyawanna", "page": "lotus-tower-above-street-in-colombo-MZ7-KEF_3b0", "alt": "The Lotus Tower above a street in Colombo", "place": "Colombo"},
    "delhi": {"by": "shalender kumar", "page": "india-gate-war-memorial-in-new-delhi-XjKaPInYVCM", "alt": "India Gate under a pink sky, New Delhi", "place": "Delhi"},
    "dharamshala": {"by": "Aditya Chache", "page": "a-city-with-mountains-in-the-background-nGp7qL9N8bY", "alt": "McLeod Ganj below the mountains, Dharamshala", "place": "Dharamshala"},
    "dubai": {"by": "David Rodrigo", "page": "burj-khalifa-and-highway-in-dubai-Fr6zexbmjmc", "alt": "The Burj Khalifa and Dubai's skyline at dusk", "place": "Dubai"},
    "durban": {"by": "Thokozani Nkala", "page": "a-white-car-driving-down-a-street-next-to-a-tall-building-F0VuQXCKqQA", "alt": "The Moses Mabhida Stadium, Durban", "place": "Durban"},
    "egypt": {"by": "Jeremy Bishop", "page": "pyramid-of-khafre-HcgK4WoBwzg", "alt": "The Pyramid of Khafre at Giza", "place": "Egypt"},
    "elnido": {"by": "Eibner Saliba", "page": "el-nido-coastal-town-aerial-view-3T9dDY0WqDI", "alt": "El Nido bay from above, Philippines", "place": "The Philippines"},
    "europe-houses": {"by": "Oona Ahonen", "page": "a-row-of-buildings-WgSfhO5FlxM", "alt": "Old town houses in warm evening light", "place": "Europe"},
    "frankfurt": {"by": "Matthias Münning", "page": "city-skyline-under-white-clouds-during-daytime-1xMO86Kejmg", "alt": "Frankfurt's towers behind the old town", "place": "Frankfurt"},
    "gdansk": {"by": "Sebastian Huber", "page": "aerial-view-of-city-buildings-during-daytime-oUrM2wOYmBQ", "alt": "Gdańsk's old town from above", "place": "Gdańsk"},
    "geneva": {"by": "Meizhi Lang", "page": "a-large-fountain-in-the-middle-of-a-body-of-water-with-jet-deau-in-the-background-dhRPNu1lnQw", "alt": "The Jet d'Eau on Lake Geneva", "place": "Geneva"},
    "goa-beach": {"by": "alexey turenkov", "page": "blue-body-of-water-under-sunny-sky-bWJiSZjIgTM", "alt": "Turquoise sea and a palm-lined beach in Goa", "place": "Goa"},
    "goa-huts": {"by": "Sumit Sourav", "page": "beach-huts-and-palm-trees-eSRtxPd9q1c", "alt": "Colourful beach huts under palm trees in Goa", "place": "Goa"},
    "hangzhou": {"by": "Luobing", "page": "a-building-sitting-on-top-of-a-lake-next-to-a-forest-42Ah4zCgT-w", "alt": "A pavilion by West Lake, Hangzhou", "place": "Hangzhou"},
    "hanoi": {"by": "Harrisun S", "page": "turtle-tower-in-hanoi-2J4xx58FtHs", "alt": "The Turtle Tower on Hoan Kiem Lake, Hanoi", "place": "Hanoi"},
    "helsinki": {"by": "András Rátonyi", "page": "white-and-brown-concrete-building-near-body-of-water-during-daytime-1cFHG4g7sQc", "alt": "Helsinki Cathedral above the harbour", "place": "Helsinki"},
    "hongkong": {"by": "Manson", "page": "hong-kong-skyline-across-victoria-harbour-4vf1KEkD7Gc", "alt": "Hong Kong's skyline across Victoria Harbour", "place": "Hong Kong"},
    "hyderabad": {"by": "Kanishq Kancharla", "page": "charminar-in-hyderabad-india-stands-tall-pWH7AigRk18", "alt": "The Charminar, Hyderabad", "place": "Hyderabad"},
    "istanbul": {"by": "Ibrahim Uzun", "page": "suleymaniye-mosque-skyline-in-istanbul-2uemAqyp9rk", "alt": "The Süleymaniye Mosque above the Golden Horn, Istanbul", "place": "Istanbul"},
    "izmir": {"by": "Hilmi Can Taşkıran", "page": "a-clock-tower-in-izmir-clock-tower-RIFa_fRu60o", "alt": "The Clock Tower on Konak Square, İzmir", "place": "İzmir"},
    "jabalpur": {"by": "Ankit Dandhare", "page": "red-boat-on-body-of-water-near-brown-rock-formation-during-daytime-AwF_P5BiJno", "alt": "A boat between the marble rocks of Bhedaghat, Jabalpur", "place": "Jabalpur"},
    "jaipur": {"by": "Aditya Siva", "page": "men-riding-decorated-horses-past-hawa-mahal-6rDbvXzIVpQ", "alt": "Decorated horses passing Hawa Mahal, Jaipur", "place": "Jaipur"},
    "jaipur-amber": {"by": "Meriç Dağlı", "page": "amber-fort-zigzagging-paths-in-jaipur-ZgbzOZW9U3o", "alt": "The zigzag paths up to Amber Fort, Jaipur", "place": "Jaipur"},
    "jaisalmer": {"by": "Hardik Moradiya", "page": "three-camels-are-sitting-in-the-sand-in-the-desert-2E5b80ReS7A", "alt": "Camels resting on the dunes near Jaisalmer", "place": "The Thar desert"},
    "japan-fuji": {"by": "David Edelstein", "page": "mount-fuji-japan-N4DbvTUDikw", "alt": "The Chureito Pagoda below Mount Fuji", "place": "Japan"},
    "japan-kyoto": {"by": "Su San Lee", "page": "pagoda-surrounded-by-trees-E_eWwM29wfU", "alt": "A pagoda above autumn trees in Kyoto", "place": "Japan"},
    "jodhpur": {"by": "Vishal Gehlot", "page": "U2Ji6d9CEGM", "alt": "Mehrangarh Fort above Jodhpur's old city", "place": "Jodhpur"},
    "johannesburg": {"by": "Simon Hurry", "page": "a-view-of-a-city-with-tall-buildings-LuiwD6fnKM8", "alt": "Hillbrow Tower over Johannesburg", "place": "Johannesburg"},
    "kaohsiung": {"by": "Jonathan Ikemura", "page": "colorful-tiger-and-dragon-statues-with-a-pagoda-over-water-J_Fz8bn9od0", "alt": "The Dragon and Tiger Pagodas on Lotus Pond, Kaohsiung", "place": "Kaohsiung"},
    "kashmir": {"by": "Praneet Kumar", "page": "brown-horse-on-green-grass-field-near-snow-covered-mountain-during-daytime-H8dcf-v98mA", "alt": "A horse grazing in a Himalayan meadow", "place": "Kashmir"},
    "kashmir-lake": {"by": "Isa", "page": "green-and-brown-wooden-house-on-lake-near-snow-covered-mountain-during-daytime-72GwiojCwoI", "alt": "Houseboats on Dal Lake below the mountains", "place": "Srinagar"},
    "kathmandu": {"by": "Edmund Lou", "page": "a-large-white-stupa-with-prayer-flags-and-buildings-79mSoVDybGQ", "alt": "Boudhanath Stupa, Kathmandu", "place": "Kathmandu"},
    "kenya": {"by": "Sergey Pesterev", "page": "mount-kilimanjaro-in-amboseli-national-park-DWXR-nAbxCk", "alt": "Kilimanjaro above the plains of Amboseli, Kenya", "place": "East Africa"},
    "kenya-giraffe": {"by": "Harshil Gudka", "page": "giraffe-behind-acacia-tree-in-landscape-kfxEUCTUeyg", "alt": "A giraffe behind an acacia tree at sunset", "place": "East Africa"},
    "kerala": {"by": "Abhishek Prasad", "page": "houseboat-on-alappuzha-backwaters-ii0oWs5abCo", "alt": "A houseboat on the backwaters of Alappuzha", "place": "Kerala"},
    "kochi": {"by": "Sathyaraj Natarajan", "page": "a-large-white-church-with-a-clock-on-its-side-d6ar7QaEDTs", "alt": "St Francis Church, Fort Kochi", "place": "Kochi"},
    "kolkata": {"by": "Arijit Golui", "page": "n4rIocNsiw4", "alt": "The Victoria Memorial and its lawns, Kolkata", "place": "Kolkata"},
    "kualalumpur": {"by": "Esmonde Yong", "page": "petronas-towers-skyline-in-kuala-lumpur--9B08uduMyY", "alt": "The Petronas Towers at night, Kuala Lumpur", "place": "Malaysia"},
    "ladakh": {"by": "Prabhav Kashyap Godavarthy", "page": "indus-and-zanskar-rivers-at-sangam-XTroPPNq6JA", "alt": "The Indus and Zanskar rivers meeting in Ladakh", "place": "Ladakh"},
    "ladakh-leh": {"by": "Anand Mahajan", "page": "city-nestled-at-the-base-of-snow-capped-mountains-DEnRhOQr9uQ", "alt": "Leh below snow-capped mountains", "place": "Leh"},
    "lagoon": {"by": "Cris Tagupa", "page": "aerial-photo-of-body-of-water-between-mountains-9ZXHUr5aCwM", "alt": "A lagoon between limestone islands, Philippines", "place": "The Philippines"},
    "larnaca": {"by": "Hert Niks", "page": "people-on-beach-during-daytime-PDoWMD5cy9I", "alt": "The palm-lined Finikoudes promenade, Larnaca", "place": "Larnaca"},
    "london": {"by": "Charles Postiaux", "page": "tower-bridge-and-london-skyscrapers-Q6UehpkBSnQ", "alt": "Tower Bridge over the Thames, London", "place": "London"},
    "losangeles": {"by": "Venti Views", "page": "downtown-los-angeles-skyline-at-sunrise-y9eP8uxD4Io", "alt": "Downtown Los Angeles at sunrise", "place": "Los Angeles"},
    "luxembourg": {"by": "Tobias Reich", "page": "grund-district-cityscape-in-luxembourg-Fo-g4x9Ap_0", "alt": "The Grund district on the Alzette river, Luxembourg City", "place": "Luxembourg City"},
    "madinah": {"by": "Tibvia", "page": "mosque-with-green-dome-and-tall-minarets-under-blue-sky-rxk0urG5ZLc", "alt": "The green dome of the Prophet's Mosque, Madinah", "place": "Madinah"},
    "male": {"by": "Ishan", "page": "aerial-photo-of-city-beside-sea-M_6qjGIQaJ8", "alt": "Malé from the air, Maldives", "place": "Malé"},
    "malta": {"by": "Micaela Parente", "page": "brown-concrete-dome-building-near-body-of-water--Jd2XVXLQ0U", "alt": "Valletta at sunset, Malta", "place": "Malta"},
    "mauritius": {"by": "Xavier Coiffic", "page": "aerial-photography-of-island-beside-body-of-water-ByAHlRiTQjo", "alt": "Le Morne and its lagoon, Mauritius", "place": "Mauritius"},
    "melbourne": {"by": "Denise Jans", "page": "white-bridge-across-city-buildings--gmtAa0Q5MI", "alt": "Princes Bridge over the Yarra, Melbourne", "place": "Melbourne"},
    "mogadishu": {"by": "Mohamed Abukar", "page": "cityscape-with-historic-building-and-lush-trees-RUBQviNc0ko", "alt": "Mogadishu from above, with the old cathedral in Hamar Weyne", "place": "Mogadishu"},
    "mumbai": {"by": "Renzo D'souza", "page": "gateway-of-india-and-taj-mahal-MxabbMSLr_M", "alt": "The Gateway of India from the sea, Mumbai", "place": "Mumbai"},
    "munich": {"by": "ian kelsall", "page": "aerial-view-of-city-buildings-during-sunset-MEUvVqkU3QI", "alt": "Munich's old town at sunset", "place": "Munich"},
    "munnar": {"by": "Navi", "page": "tea-plantations-on-rolling-hills-nZniGS757fY", "alt": "Tea hills at sunset", "place": "Tea country"},
    "nanjing": {"by": "Kenneth Yang", "page": "brown-pagoda-temple-during-daytime-lJWJLkwIsng", "alt": "Jiming Temple in the snow, Nanjing", "place": "Nanjing"},
    "nepal": {"by": "Sebastian Pena Lambarri", "page": "buddhist-stupa-before-himalayan-peaks-Wj9ELwGXa6c", "alt": "A stupa with prayer flags below Himalayan peaks", "place": "Nepal"},
    "newyork": {"by": "Luca Bravo", "page": "_QdFx92MO2U", "alt": "Manhattan's skyline at dusk, New York", "place": "New York"},
    "oldtown": {"by": "Jahanzeb Ahsan", "page": "a-cobblestone-street-in-a-european-city-5u__PO9hXvA", "alt": "A cobbled street in a European old town", "place": "Europe"},
    "osaka": {"by": "Michael Geyer", "page": "osaka-castle-with-a-clear-blue-sky-3z2oLW2wSFk", "alt": "Osaka Castle under a clear sky", "place": "Osaka"},
    "oslo": {"by": "Dominik Mattern", "page": "oslo-opera-house-on-blue-water-MYdSk6iuT_w", "alt": "The white roof of the Oslo Opera House", "place": "Oslo"},
    "paris": {"by": "Chris Karidis", "page": "eiffel-tower-paris-france-nnzkZNYWHaU", "alt": "The Eiffel Tower over the Seine, Paris", "place": "Paris"},
    "phuket": {"by": "Aleksandr Galichkin", "page": "large-white-buddha-statue-overlooking-tropical-island-landscape-uMDf0epSpjY", "alt": "The Big Buddha above Phuket's coast", "place": "Phuket"},
    "poznan": {"by": "Bradley Leftley", "page": "a-city-square-with-a-clock-tower-in-the-background-Drv0dfAKiig", "alt": "Poznań Town Hall on the Old Market Square", "place": "Poznań"},
    "prague": {"by": "William Zhang", "page": "charles-bridge-and-prague-castle-6En4WYsNYXM", "alt": "Charles Bridge and Prague Castle at golden hour", "place": "Prague"},
    "qingdao": {"by": "古 古", "page": "a-city-with-red-roofs-and-a-body-of-water-in-the-background-Fwo8xRfRSfM", "alt": "Red roofs of Qingdao's old town above the sea", "place": "Qingdao"},
    "reykjavik": {"by": "Einar H. Reynis", "page": "aerial-view-of-city-buildings-during-daytime-geYUKmAKZp0", "alt": "Hallgrímskirkja above the roofs of Reykjavík", "place": "Reykjavík"},
    "rome": {"by": "David Köhler", "page": "colosseum-arena-photography-VFRTXGw1VjU", "alt": "The Colosseum, Rome", "place": "Rome"},
    "saigon": {"by": "Peter Nguyen", "page": "high-rise-building-near-body-of-water-during-daytime-soYzQJvctKI", "alt": "Ho Chi Minh City and the Saigon River", "place": "Ho Chi Minh City"},
    "samarkand": {"by": "Ozodbek Erkinov", "page": "a-large-ornate-building-with-a-dome-hvLu3ABC1n0", "alt": "The Registan's blue domes, Samarkand", "place": "Samarkand"},
    "sanfrancisco": {"by": "Maarten van den Heuvel", "page": "golden-gate-bridge-during-daytime-gZXx8lKAb7Y", "alt": "The Golden Gate Bridge, San Francisco", "place": "San Francisco"},
    "saopaulo": {"by": "Raphael Nogueira", "page": "a-river-running-through-a-city-next-to-tall-buildings-0phxYpfFHpg", "alt": "The Ponte Estaiada over the Pinheiros river, São Paulo", "place": "São Paulo"},
    "seattle": {"by": "Thom Milkovic", "page": "space-needle-and-seattle-skyline-skUTVJi8-jc", "alt": "The Space Needle and Mount Rainier, Seattle", "place": "Seattle"},
    "seoul": {"by": "Yohan Cho", "page": "Mwvhyd22Lyw", "alt": "Seoul at dusk with Namsan Tower", "place": "Seoul"},
    "seychelles": {"by": "Christian Cacciamani", "page": "large-rocks-on-the-island-jPmurJKSL_0", "alt": "Granite boulders and turquoise sea in the Seychelles", "place": "Seychelles"},
    "shanghai": {"by": "Freeman Zhou", "page": "lujiazui-skyline-at-the-bund-shanghai-oV9hp8wXkPE", "alt": "The Lujiazui skyline over the Huangpu River, Shanghai", "place": "Shanghai"},
    "shenzhen": {"by": "Robert Bye", "page": "landscape-photo-of-a-city-skyline-xQdUIo_MSQ4", "alt": "Shenzhen's skyline with the Civic Center", "place": "Shenzhen"},
    "singapore": {"by": "Hu Chen", "page": "marina-bay-sands-singapore-__cBlRzLSTg", "alt": "Marina Bay Sands, Singapore", "place": "Singapore"},
    "singapore-gardens": {"by": "Coleen Rivas", "page": "supertrees-at-gardens-by-the-bay-singapore-OZ2rS2zCjNo", "alt": "The Supertrees at Gardens by the Bay, Singapore", "place": "Singapore"},
    "srilanka": {"by": "Hendrik Cornelissen", "page": "blue-train-on-nine-arches-bridge-jpTT_SAU034", "alt": "A blue train on the Nine Arches Bridge, Ella", "place": "Sri Lanka"},
    "srilanka-sigiriya": {"by": "Dylan Shaw", "page": "sigiriya-rock-fortress-in-sri-lanka-smUAKwMT8XA", "alt": "Sigiriya rock fortress above the forest", "place": "Sri Lanka"},
    "stay-heritage-pool": {"by": "Ish Consul", "page": "a-large-swimming-pool-with-a-lounge-chair-next-to-it-i56w4ah3wAY", "alt": "A heritage hotel's pool in Rajasthan", "place": "Heritage haveli, Rajasthan"},
    "stay-jaisalmer-fort": {"by": "Hotel Lal Garh Fort and Palace", "page": "a-table-and-chairs-on-a-balcony-overlooking-a-city-9hz-7Qpg5wc", "alt": "A terrace table looking over Jaisalmer fort", "place": "Fort-view terrace, Jaisalmer"},
    "stay-maldives": {"by": "Rayyu Maldives", "page": "aerial-photography-of-resort-rooms-and-island-xPsFXsbXJRg", "alt": "Water villas on a Maldives island", "place": "Water villas, Maldives"},
    "stay-udaipur-pool": {"by": "Mufaddal Photowala", "page": "sunset-over-a-luxurious-pool-traditional-architecture-and-distant-mountains-IDzYfgcPz9Q", "alt": "A palace hotel pool at sunset near Udaipur", "place": "Lake palace pool, Udaipur"},
    "stockholm": {"by": "Ana Bórquez", "page": "white-boat-on-water-near-city-buildings-during-daytime-uF4PfwZPOR8", "alt": "Riddarholmen and its church across the water, Stockholm", "place": "Stockholm"},
    "sydney": {"by": "Dan Freeman", "page": "sydney-opera-house-during-daytime-7Zb7kUyQg1E", "alt": "Sydney Opera House and the harbour", "place": "Sydney"},
    "tashkent": {"by": "Dmitriy Efimov", "page": "a-large-building-with-a-dome-roof-IyeWrvpt7sQ", "alt": "The Barakhan Madrasa, Tashkent", "place": "Tashkent"},
    "tbilisi": {"by": "Neil Sengupta", "page": "city-with-high-rise-buildings-under-orange-skies-emWzYc5XC_A", "alt": "Tbilisi's old town at sunset", "place": "Tbilisi"},
    "telaviv": {"by": "Shai Pal", "page": "aerial-view-photography-of-city-beside-body-of-water-yBJuiaMHlsk", "alt": "Old Jaffa and the Tel Aviv shore", "place": "Tel Aviv"},
    "tokyo": {"by": "Diego Padilla", "page": "tokyo-tower-in-tokyo-urban-skyline-ExuxwWB6hfY", "alt": "Tokyo Tower at sunset", "place": "Tokyo"},
    "trivandrum": {"by": "Sreehari Devadas", "page": "brown-and-white-concrete-building-near-body-of-water-during-daytime-isweodFH4Nw", "alt": "Padmanabhaswamy Temple and its tank, Thiruvananthapuram", "place": "Thiruvananthapuram"},
    "tromso": {"by": "Himmel S", "page": "an-aerial-view-of-a-city-and-a-bridge-l7TwQJmiVGw", "alt": "The Tromsø Bridge in polar twilight", "place": "Tromsø"},
    "udaipur": {"by": "Maitree Patel", "page": "city-palace-on-lake-pichola-udaipur-t2x2R0ZpXpw", "alt": "The City Palace on Lake Pichola, Udaipur", "place": "Udaipur"},
    "vancouver": {"by": "Adrian Yu", "page": "vancouver-skyline-and-false-creek-waterfront-Wc45W-dQFlA", "alt": "Vancouver and False Creek at golden hour", "place": "Vancouver"},
    "varanasi": {"by": "Srivatsan Balaji", "page": "boats-on-ganges-river-in-varanasi-T5s48osIQTU", "alt": "Boats before the ghats of Varanasi", "place": "Varanasi"},
    "varanasi-aarti": {"by": "Chandramouli Bakulapally", "page": "ritual-with-oil-lamps-in-varanasi-V3kokTYkDvw", "alt": "Evening aarti with oil lamps by the Ganges", "place": "Varanasi"},
    "vietnam": {"by": "Marina Lobato", "page": "boats-on-turquoise-ha-long-bay-kG7pOXbBfNs", "alt": "Boats among the limestone islands of Ha Long Bay", "place": "Vietnam"},
    "xiamen": {"by": "Letian Zhang", "page": "a-view-of-a-city-and-a-body-of-water-XjHNLadzEjY", "alt": "Gulangyu's roofs and the twin towers of Xiamen", "place": "Xiamen"},
    "xian": {"by": "Aaron Greenwood", "page": "terracotta-soldiers-xZDWEEMS3sA", "alt": "The Terracotta Army, Xi'an", "place": "Xi'an"},
    "zanzibar": {"by": "Mulberry Digital", "page": "white-sand-beach-in-zanzibar-e6dRLBx6Kg8", "alt": "White sand and a wooden jetty, Zanzibar", "place": "Zanzibar"}
  };
  // A deal shows a photo only when the photo is of that destination itself, a city or a landmark in it (owner,
  // 21 Dec 2026: "The latest image you sent still had photos which is not matching to city"). No country or kind-of-
  // place stand-ins: a place without its own photo keeps the drawn scene (site) or its name on a band (email). Every
  // photo's location was checked on its Unsplash page, and each file was opened and looked at on the live site
  // (21 Dec 2026). Bhedaghat's marble rocks are 20 km out of Jabalpur, so Jabalpur has no photo of its own yet.
  // 26 Dec 2026: 59 more places; each file looked at, and each location read on its Unsplash page or in the photo's own
  // title, or a landmark that can't be anywhere else (a search result is not enough: a "Zanzibar" one was Mozambique).
  // Photos kept but not mapped (Japan, Sri Lanka, Seychelles ...)
  // show a place near, not at, an airport we search; they stay credited for later use.
  var BY_CODE = {
    "jodhpur": "JDH",
    "geneva": "GVA",
    "stockholm": "ARN BMA",
    "istanbul": "IST SAW",
    "beirut": "BEY",
    "gdansk": "GDN",
    "amritsar": "ATQ",
    "larnaca": "LCA",
    "saopaulo": "GRU CGH",
    "shenzhen": "SZX",
    "oslo": "OSL",
    "helsinki": "HEL",
    "abudhabi": "AUH",
    "amsterdam": "AMS",
    "sanfrancisco": "SFO OAK",
    "osaka": "KIX ITM",
    "frankfurt": "FRA",
    "melbourne": "MEL AVV",
    "malta": "MLA",
    "tromso": "TOS",
    "reykjavik": "KEF RKV",
    "vancouver": "YVR",
    "seattle": "SEA",
    "losangeles": "LAX",
    "antalya": "AYT",
    "catania": "CTA",
    "bordeaux": "BOD",
    "aurangabad": "IXU",
    "madinah": "MED",
    "mauritius": "MRU",
    "ahmedabad": "AMD",
    "poznan": "POZ",
    "mumbai": "BOM NMI",
    "delhi": "DEL",
    "hyderabad": "HYD",
    "bengaluru": "BLR",
    "kolkata": "CCU",
    "chennai": "MAA",
    "trivandrum": "TRV",
    "dharamshala": "DHM",
    "colombo": "CMB",
    "tokyo": "NRT HND",
    "saigon": "SGN",
    "hanoi": "HAN",
    "tashkent": "TAS",
    "brunei": "BWN",
    "ankara": "ESB",
    "izmir": "ADB",
    "durban": "DUR",
    "johannesburg": "JNB HLA",
    "male": "MLE",
    "ayodhya": "AYJ",
    "kathmandu": "KTM",
    "kochi": "COK",
    "phuket": "HKT",
    "zanzibar": "ZNZ",
    "xiamen": "XMN",
    "kaohsiung": "KHH",
    "nanjing": "NKG",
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
  var V = "?v=20261226a";   // a new picture under an old name must not come from a browser's cache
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
  // A deal's picture for the deals list and the "still there?" page: the place's own photo with its credit, or null
  window.tdaPicture = function (code, placeName) {
    var ph = window.tdaPhoto(code, placeName);
    if (!ph) return null;
    var box = document.createElement("div"), img = document.createElement("img"), by = document.createElement("span");
    box.className = "dealpic"; by.className = "credit"; by.textContent = ph.place + " · Photo: " + ph.by + " / Unsplash";
    img.src = ph.src; img.alt = ph.alt; img.width = 800; img.height = 480; img.loading = "lazy"; img.decoding = "async";
    img.onerror = function () { if (box.parentNode) box.parentNode.removeChild(box); };
    box.appendChild(img); box.appendChild(by);
    return box;
  };
  window.TDA_PHOTOS = P;
})();
