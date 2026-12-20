// Edit this file to change the store.

window.OPEN = {
  venue: "GAME Street Hub, Lang\u2019ata",
  perNight: 125, // tickets for each Friday
  hours: 4,      // how long "Live now" shows after tip-off
  sizes: ["S", "M", "L", "XL", "XXL"],

  // Paystack PUBLIC key. Never put the secret key (sk_...) here.
  //   ""          the store runs its own pretend checkout, marked TEST
  //   pk_test_... real Paystack checkout in test mode, no money moves
  //   pk_live_... real payments
  paystackKey: "",

  // UPDATE "sold" BY HAND from your Paystack orders.
  nights: [
    { start: "2027-01-08T18:00:00+03:00", sold: 0 },
    { start: "2027-01-15T18:00:00+03:00", sold: 0 },
    { start: "2027-01-22T18:00:00+03:00", sold: 0 },
    { start: "2027-01-29T18:00:00+03:00", sold: 0 },
  ],
};

// The pieces. price: KES. made: how many exist. season: covers all four Fridays. soldOut: set to true when all are gone.
// photo: img/sealed/<photo>-front.webp and -back.webp (black), <photo>-sage-front.webp and -back.webp (sage).
window.PIECES = [
  { code: "RV-01", name: "T-shirt", photo: "t-shirt", price: 2999 },
  { code: "RV-02", name: "Long sleeve", photo: "long-sleeve", price: 3999 },
  { code: "RV-03", name: "Jersey", includes: "Jersey and shorts", photo: "jersey", price: 4999 },
  { code: "RV-04", name: "Ladies\u2019 set", includes: "Jersey and shorts", photo: "ladies-set", made: 30, price: 4999 },
  { code: "RV-06", name: "Ladies\u2019 T-shirt set", includes: "T-shirt and compression shorts", photo: "ladies-t-shirt-set", price: 4999 },
  { code: "RV-07", name: "Football jersey", includes: "Jersey and shorts", photo: "football-jersey", price: 4999 },
  { code: "RV-05", name: "Hoodie", includes: "All four Fridays", photo: "hoodie", made: 50, season: true, price: 6999 },
];
