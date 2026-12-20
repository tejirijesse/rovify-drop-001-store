// Edit this file to change the store.

window.OPEN = {
  venue: "GAME Street Hub, Lang\u2019ata",
  perNight: 125,          // numbers for each Friday
  waves: [50, 100, 125],  // the price moves after number 50 and after number 100
  hours: 4,               // how long "Live now" shows after tip-off

  // UPDATE "sold" BY HAND from your Paystack orders. Every count and price on the site follows it.
  nights: [
    { start: "2027-01-08T18:00:00+03:00", label: "Night one", sold: 0 },
    { start: "2027-01-15T18:00:00+03:00", label: "Night two", sold: 0 },
    { start: "2027-01-22T18:00:00+03:00", label: "Knockouts", sold: 0 },
    { start: "2027-01-29T18:00:00+03:00", label: "Final", sold: 0 },
  ],
};

// Sealed pieces. price: one KES amount for each wave, or null while it is not set. link: the piece's Paystack payment link.
// photo: img/sealed/<photo>-front.webp and <photo>-back.webp (black), <photo>-sage-front.webp and -back.webp (sage).
// One link covers both colours, so each Paystack page must ask the buyer for colour and size.
// The button stays off until the link is filled in. When the price moves, change it in Paystack too.
window.SEALED = [
  { code: "RV-01", name: "T-shirt", photo: "t-shirt", price: [1500, 1800, 2000], link: "" },
  { code: "RV-02", name: "Long sleeve", photo: "long-sleeve", price: [2000, 2300, 2500], link: "" },
  { code: "RV-03", name: "Jersey", includes: "Jersey and shorts", photo: "jersey", price: [2500, 2800, 3000], link: "" },
  { code: "RV-04", name: "Ladies\u2019 set", includes: "Jersey and shorts", photo: "ladies-set", made: 30, price: [3500, 3800, 4000], link: "" },
  { code: "RV-06", name: "Ladies\u2019 T-shirt set", includes: "T-shirt and compression shorts", photo: "ladies-t-shirt-set", price: null, link: "" },
  { code: "RV-07", name: "Football jersey", includes: "Jersey and shorts", photo: "football-jersey", price: null, link: "" },
  // The season seal: one price, every Friday. Set soldOut to true when all 50 are gone.
  { code: "RV-05", name: "Hoodie", photo: "hoodie", made: 50, season: true, price: [4500], soldOut: false, link: "" },
];

// Unsealed pieces: no entry. None on sale now. To add one:
// { name: "Socks", img: "crew-socks", price: 500, link: "" },
window.UNSEALED = [
];

// On the bench (not shown in the store). Photos are already in img/.
//   { slug: "capri-leggings", name: "Capri leggings" }
//   { slug: "racerback-sports-bra", name: "Racerback sports bra" }
//   { slug: "core-tee", name: "Core T-shirt" }
//   { slug: "crewneck-sweatshirt", name: "Crewneck sweatshirt" }
//   { slug: "windbreaker", name: "Windbreaker" }
//   { slug: "track-pants", name: "Track pants" }
//   { slug: "longline-track-shorts", name: "Longline track shorts" }
//   { slug: "heritage-football-polo", name: "Heritage football polo" }
//   { slug: "fitted-zip-jacket", name: "Fitted zip-up jacket" }
//   { slug: "flared-pants", name: "Flared pants" }
//   { slug: "quarter-zip-top", name: "Quarter-zip top" }
//   { slug: "performance-skort", name: "Performance skort" }
//   { slug: "field-cap", name: "Field cap" }
//   { slug: "sports-bag", name: "Sports bag" }
//   { slug: "train-001", name: "Training and running sneakers" }
//   { slug: "crew-socks", name: "Crew socks" }
//   { slug: "performance-headband", name: "Performance headband" }
//   { slug: "performance-skull-cap", name: "Performance skull cap" }
