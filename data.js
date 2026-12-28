/* ==========================================================================
   GusHarmony.com  -  ALL names, prices and jokes live in this one file.
   Edit anything below and refresh the page. Nothing else needs to change.

   PHOTOS
   - Your own photos go in the /images folder with these exact names:
       images/gus.jpg        (Gus alone, home page hero)
       images/gus-leah.jpg   (Gus with Leah)
       images/leah.jpg       (Leah alone)
       images/gus-leah-2.jpg, images/gus-leah-3.jpg  (more of them together)
   - photo: "avatar" shows the gray default profile picture (no photo on purpose).
   - If a photo file is missing, the site shows a green-and-gold monogram tile.
   - Stock photos of the made-up people live in images/people and images/stock.
   ========================================================================== */

window.GUS = {

  /* ---------- Scrolling gold news ticker ---------- */
  ticker: [
    "💎 HOT FLASH DEAL: Ethan Gramly's bid explodes to $5,000,000. Gus Gus had to sit down.",
    "💸 Your bank called. Gus Gus told them it's for love.",
    "🪙 Uncle Ray holds steady at $3.50 plus half a gas station burrito. Burrito is appreciating.",
    "💚 Leah Heredia remains the #1 sale in GusHarmony history. $2,000,000. The gavel is still warm.",
    "💖 Yaritzel Mendoza's bid hits $2,500,000. Gus Gus calls her a one-of-a-kind treasure.",
    "📈 Love market up 12% today. Gus Gus did that.",
    "🎤 Chloe \"Karaoke Legend\" Nguyen's bid climbs after a surprise encore.",
    "🥩 Derek \"Grill Master\" Okafor's bid jumps as mystery aroma drifts through the auction hall.",
    "🏆 Going once… going twice… Gus Gus is just getting started.",
    "🧾 Gary from Accounting closes at $1. Gus Gus balanced the books.",
    "🛒 Kevin \"The Coupon King\" Patel tries to apply a coupon to his own bid. Gus Gus says that is not how this works."
  ],

  /* ---------- PAGE 2: Live Auctions (keep in descending bid order) ----------
     bid      : number in dollars
     bidNote  : optional extra text shown after the bid
     ends     : seconds until the "gavel drops" countdown ends (resets when it hits zero)
     layout   : "feature" (full-width big card), "wide" (double-width card) or "" (normal)
     gavels   : 1 to 5, Gus Gus's rating
     badge    : optional label on a "feature" card (default "👑 Top Lot Tonight")
     sex      : "m" or "f". The matchmaker pairs guys with girls and girls with guys                                                    */
  lots: [
    {
      name: "Ethan Gramly", sex: "m", nick: "The Five-Million Heartthrob",
      badge: "💎 Most Valuable Lot · 🔥 Hot Flash Deal",
      bid: 5000000, ends: 5025, layout: "feature", gavels: 5,
      photo: "images/ethan.jpg", pos: "50% 20%", initials: "EG",
      bio: "Gus Gus has met a lot of men. Gus Gus has never met a man who holds eye contact like this. Ethan irons his jeans, calls his mother back, and still has time for the gym. Five million dollars? Gus Gus calls that a hot flash deal. Gus Gus calls it the most valuable lot in GusHarmony history. Gus Gus is calling it right now, actually, because the phone is ringing."
    },
    {
      name: "Yaritzel Mendoza", sex: "f", nick: "The One-of-a-Kind Treasure",
      bid: 2500000, ends: 3722, gavels: 5,
      photo: "images/yaritzel.jpg", pos: "55% 22%", initials: "YM",
      bio: "Gus Gus took one look and knew: this is a rare find. Yaritzel lights up the room, laughs at the right jokes and has the best taste in the building. Gus Gus opened the bidding at $2,500,000 and the paddles have not stopped since. Some treasures you only find once."
    },
    {
      name: "Marco Villanueva", sex: "m", nick: "Mr. Steady",
      bid: 185000, ends: 7261, gavels: 5,
      photo: "images/people/marco.jpg", initials: "MV",
      bio: "Shows up early. Calls when he says he'll call. Gus Gus has never once seen this man panic, not even at a buffet with a long line. Marco is what Gus Gus calls dependable, and Gus Gus calls it with a gavel."
    },
    {
      name: "Brianna Castillo", sex: "f", nick: "The Brunch Queen",
      bid: 142500, ends: 2750, gavels: 5,
      photo: "images/people/brianna.jpg", initials: "BC",
      bio: "Brianna knows every mimosa special in three counties. She is a lot like a good bid: worth waiting 45 minutes for. Gus Gus put his name down for the waitlist and he is still there."
    },
    {
      name: "Tyler Brooks", sex: "m", nick: "Two Left Feet",
      bid: 98000, ends: 6118, gavels: 4,
      photo: "images/people/tyler.jpg", initials: "TB",
      bio: "Cannot dance. Dances anyway. Gus Gus respects the confidence and the legendary wedding reception. Bring steel-toe shoes and a very good attitude."
    },
    {
      name: "Sofia Ramirez", sex: "f", nick: "The Plant Mom",
      bid: 76250, ends: 1980, gavels: 5,
      photo: "images/people/sofia.jpg", initials: "SR",
      bio: "Her ferns thrive, her pothos have names, and she has never killed a succulent. Gus Gus figures a heart this good with houseplants will be gentle with you. Water weekly. Compliments daily."
    },
    {
      name: "Derek Okafor", sex: "m", nick: "Grill Master",
      bid: 54000, ends: 4590, gavels: 5,
      photo: "images/people/derek.jpg", initials: "DO",
      bio: "Perfect grill marks. Strong opinions about charcoal. Gus Gus tasted the ribs and signed a character reference on the spot. Gus Gus would like the record to show he did not cry. It was the smoke."
    },
    {
      name: "Jasmine Whitaker", sex: "f", nick: "Playlist Prodigy",
      bid: 38900, ends: 862, gavels: 4,
      photo: "images/people/jasmine.jpg", initials: "JW",
      bio: "Her road trip playlists have made grown men emotional in traffic. Whoever wins this lot also wins the aux cord. Gus Gus has been informed there will be no skipping."
    },
    {
      name: "Kevin Patel", sex: "m", nick: "The Coupon King",
      bid: 21750, ends: 3333, gavels: 4,
      photo: "images/people/kevin.jpg", initials: "KP",
      bio: "Kevin will get you 40% off the ring, a free appetizer on every anniversary, and a better deal than Gus Gus thought was legally possible. Gus Gus is honestly a little jealous."
    },
    {
      name: "Chloe Nguyen", sex: "f", nick: "Karaoke Legend",
      bid: 12500, ends: 5400, gavels: 5,
      photo: "images/people/chloe.jpg", initials: "CN",
      bio: "Takes the mic, takes the room, takes the high note nobody else would dare. Gus Gus was in the front row. Gus Gus does not cry. Gus Gus was sweating from the eyes."
    },
    {
      name: "Uncle Ray", sex: "m", nick: "Clearance Rack",
      bid: 3.5, bidNote: "+ half a gas station burrito", ends: 247, layout: "wide", gavels: 3,
      photo: "images/people/ray.jpg", initials: "UR",
      bio: "Gus Gus found Uncle Ray in the clearance aisle and knew immediately: priced to move. He laughs at every joke, he fixes the Wi-Fi, and he is, spiritually, the best deal in the building. Bid now, before the burrito gets cold."
    }
  ],

  /* ---------- PAGE 3: Sold Out / Hall of Fame (keep in descending price order) ---------- */
  sold: [
    {
      name: "Leah Heredia", nick: "The Crown Jewel",
      buyer: "Gus Heredia", price: 2000000, layout: "feature",
      photo: "images/gus-leah.jpg", initials: "LH",
      bio: "Gus Gus raised one paddle. The room went silent. No other bids allowed. The whole auction lasted four seconds, the marriage has lasted a lot longer, and Gus Gus would absolutely do it again."
    },
    {
      name: "Daniela Heredia", nick: "The Family Treasure",
      buyer: "Noah Heredia", price: 1500000, layout: "wide",
      photo: "images/daniela.jpg", pos: "45% 25%", initials: "DH",
      bio: "Keeping it in the family, Heredia style. Noah bid before Gus Gus even lifted the gavel. Gus Gus calls that nepotism and Gus Gus fully approves."
    },
    {
      name: "Isabella Torres", nick: "The Salsa Supernova",
      buyer: "Javier Morales", price: 315000,
      photo: "images/people/isabella.jpg", initials: "IT",
      bio: "Javier brought a rose, a spreadsheet and a backup rose. Gus Gus brought the gavel down so hard it left a dent in the table. Worth it."
    },
    {
      name: "Dominic Reyes", nick: "The Dad-Joke Dynamo",
      buyer: "Priya Shah", price: 210000,
      photo: "images/people/dominic.jpg", initials: "DR",
      bio: "Priya laughed at the third joke and Gus Gus knew it was over. Nobody laughs at the third dad joke unless it's love."
    },
    {
      name: "Naomi Fields", nick: "Sunday Brunch Boss",
      buyer: "Marcus Bell", price: 128000,
      photo: "images/people/naomi.jpg", initials: "NF",
      bio: "Marcus reached for the check and Naomi had already paid it. Gus Gus calls that a power move and a perfect match."
    },
    {
      name: "Tomás Herrera", nick: "Taco Tuesday",
      buyer: "Lucy Park", price: 64500,
      photo: "images/people/tomas.jpg", initials: "TH",
      bio: "Lucy bid with a heart full of hope and a buy-one-get-one coupon. The salsa was extra. The love was free."
    },
    {
      name: "Hannah Lindqvist", nick: "Hiking Boots",
      buyer: "Omar Haddad", price: 22000,
      photo: "images/people/hannah.jpg", initials: "HL",
      bio: "Omar bid $22,000 and then asked how steep the trail was. Gus Gus says that is called commitment."
    },
    {
      name: "Big Mike Dalton", nick: "The Grill Whisperer",
      buyer: "Mrs. Dalton", price: 4200,
      photo: "images/people/mike.jpg", initials: "MD",
      bio: "Mrs. Dalton re-bought her own husband. Gus Gus calls it renewing the warranty."
    },
    {
      name: "Gary from Accounting", nick: "Balanced Books",
      buyer: "Gus Gus (out of pity)", price: 1, layout: "wide",
      photo: "images/people/gary.jpg", initials: "GA",
      bio: "Gary's spreadsheets were perfect. His love life was not. Gus Gus stepped in, paid the dollar, and took Gary to lunch. Gary is now noticeably cooler. Gus Gus is humble about it."
    }
  ],

  /* ---------- Home page: Gus & Leah photo gallery ---------- */
  gallery: [
    { photo: "images/gus-leader.jpg",     initials: "GH",  big: true, pos: "70% 30%",
      caption: "Be the kind of leader you would follow. Gus Gus is on the phone closing another love deal." },
    { photo: "images/gus-leah-2.jpg",     initials: "G+L", big: true, pos: "50% 35%",
      caption: "The $2,000,000 look. Gus Gus would bid it all again." },
    { photo: "images/leah.jpg",           initials: "LH",  pos: "60% 25%",
      caption: "Leah, the Crown Jewel. Priceless, but Gus Gus paid it anyway." },
    { photo: "images/gus-2.jpg",          initials: "GH",  pos: "60% 25%",
      caption: "Gus Gus sizing up the room. He already knows who's getting matched." },
    { photo: "images/gus-leah-4.jpg",     initials: "G+L", pos: "50% 30%",
      caption: "Arms crossed, deal closed. No returns, no refunds, no regrets." },
    { photo: "images/gus-leah-3.jpg",     initials: "G+L", big: true, pos: "50% 30%",
      caption: "SOLD. Still SOLD. Forever SOLD." },
    { photo: "images/heredia-family.jpg", initials: "HF",  big: true, pos: "50% 30%",
      caption: "The whole Heredia crew: Gus Gus, Leah, Noah and Daniela. Gus Gus runs a family business: love." }
  ],

  /* ---------- Home page: Success Stories (stock photos of couples) ---------- */
  couples: [
    { names: "Marcus & Lena", photo: "images/stock/couple-1.jpg", initials: "ML",
      caption: "Gavel dropped at $42,000. Lena still rides on Marcus's back through the grocery store." },
    { names: "Daniel & Priscilla", photo: "images/stock/couple-2.jpg", initials: "DP",
      caption: "Matched in 11 minutes. Gus Gus took the credit and a slice of the cake." },
    { names: "Marisol & Andre", photo: "images/stock/couple-3.jpg", initials: "MA",
      caption: "A bidding war that ended in a wedding. Gus Gus cried, then sent an invoice." },
    { names: "Ben & Carla", photo: "images/stock/couple-4.jpg", initials: "BC",
      caption: "First date: karaoke. Second date: more karaoke. Gus Gus did not sing. Gus Gus supervised." },
    { names: "Omar & Jenna", photo: "images/stock/couple-5.jpg", initials: "OJ",
      caption: "They split the check. Gus Gus was personally offended and then deeply proud." },
    { names: "Rosa & Theo", photo: "images/stock/couple-6.jpg", initials: "RT",
      caption: "Gus Gus gave this match 5 gavels out of 5. They gave Gus Gus a casserole." }
  ],

  /* ---------- Home page: The 29½ Dimensions of Gus-patibility ---------- */
  dimensions: [
    { icon: "🍿", name: "Snack Sharing",         score: 92,  joke: "Will you hand over the good chip? Gus Gus checks." },
    { icon: "📱", name: "Texts-Back Speed",      score: 78,  joke: "Under 10 minutes is love. Under 2 is a bid." },
    { icon: "🔥", name: "Grill Etiquette",       score: 96,  joke: "No flipping before the sizzle. Gus Gus is watching." },
    { icon: "🎤", name: "Karaoke Courage",       score: 88,  joke: "Skill optional. Commitment mandatory." },
    { icon: "👍", name: "Gus Gus Approval Rating", score: 100, joke: "Maxed out. Gus Gus broke the meter." },
    { icon: "🚗", name: "Parking Lot Patience",  score: 64,  joke: "Circling for the close spot is a red flag, or a green one." },
    { icon: "😂", name: "Dad Joke Tolerance",    score: 99,  joke: "Groans count. Eye rolls count double." },
    { icon: "🥡", name: "Leftover Loyalty",      score: 85,  joke: "Do not touch the last slice without a vote." },
    { icon: "🌡️", name: "Thermostat Diplomacy",  score: 71,  joke: "Seventy-two degrees. Negotiable. Barely." },
    { icon: "🎶", name: "Road Trip DJ Skills",   score: 90,  joke: "Aux cord privileges are earned, not bid on." },
    { icon: "💪", name: "Bidding Stamina",       score: 94,  joke: "Can you keep raising the paddle after round three?" },
    { icon: "½",  name: "The Half Dimension",    score: 50,  joke: "Nobody knows what it measures. Gus Gus does. Gus Gus is not telling." }
  ],

  /* ---------- Gus Gus Matchmaker: one-liners for the result card ---------- */
  oneLiners: [
    "Gus Gus gives this match 5 gavels out of 5.",
    "Gus Gus doesn't do blind dates. Gus Gus does PRICED dates.",
    "Your bank called. Gus Gus told them it's for love.",
    "Opening bid: $10K. Gus Gus will not be taking questions.",
    "Going once… going twice… you two are already married in Gus Gus's mind.",
    "Gus Gus checked the numbers twice and the vibes once. All perfect.",
    "Gus Gus would bring a casserole to this wedding.",
    "This one is Gus-approved. That's basically legally binding."
  ],

  /* ---------- Matchmaker thinking messages ---------- */
  thinking: [
    "Gus Gus is sizing you up…",
    "Gus Gus is counting the cash…",
    "Gus Gus is consulting the 29½ dimensions…",
    "Gus Gus is polishing the gavel…"
  ],

  /* ---------- Toast messages when someone clicks "Place Bid" ---------- */
  bidToasts: [
    "💸 Bid received! Gus Gus is counting the cash.",
    "🔨 Gus Gus heard that. Gus Gus hears everything.",
    "💵 Bid logged. Gus Gus did a little dance.",
    "🪙 Nice bid! Gus Gus is already planning the toast at the wedding."
  ],

  congratsToasts: [
    "🎉 Congratulations sent! Gus Gus is crying into a napkin.",
    "💚 Congrats delivered. Gus Gus says the casserole is on the way.",
    "🥂 Cheers! Gus Gus has been notified and he is very emotional."
  ]
};
