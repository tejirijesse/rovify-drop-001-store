// Edit this file to change the store.

window.OPEN = {
  venue: "GAME Street Hub, Lang\u2019ata",
  passes: 1000, // season passes in total: every piece covers every Friday, so each one takes a place on all of them
  sold: 0,      // UPDATE BY HAND from your Paystack orders. The store closes when it reaches "passes"
  hours: 4,      // how long "Live now" shows after tip-off
  sizes: ["S", "M", "L", "XL", "XXL"],

  // Paystack PUBLIC key. Never put the secret key (sk_...) here.
  //   ""          the store runs its own pretend checkout, marked TEST
  //   pk_test_... real Paystack checkout in test mode, no money moves
  //   pk_live_... real payments
  paystackKey: "",

  // Newsletter: the form address from your email service (for Mailchimp, the "action" link in its embedded form),
  // and the name that service gives the email box. Empty address: the sign-up is a demo and saves nothing.
  newsletter: { url: "", field: "EMAIL" },

  // Start of each Friday.
  nights: [
    "2027-01-08T18:00:00+03:00",
    "2027-01-15T18:00:00+03:00",
    "2027-01-22T18:00:00+03:00",
    "2027-01-29T18:00:00+03:00",
  ],
};

// The pieces. price: KES. about: the description. made: how many exist (not shown). soldOut: set to true when all are gone.
// photo: img/sealed/<photo>-front.webp and -back.webp (black), <photo>-sage-front.webp and -back.webp (sage).
window.PIECES = [
  { code: "RV-01", name: "T-shirt", photo: "t-shirt", about: "Where a legacy starts. The Rovify mark on your chest, the name behind you.", price: 2499 },
  { code: "RV-02", name: "Long sleeve", photo: "long-sleeve", about: "For the ones who stay until the final whistle. Long sleeves, one mark, no noise.", price: 2999 },
  { code: "RV-03", name: "Jersey", includes: "Jersey and shorts", photo: "jersey", about: "Number 01, for the fans who came first. The basketball set.", price: 3499 },
  { code: "RV-04", name: "Ladies\u2019 set", includes: "Jersey and shorts", photo: "ladies-set", about: "Number 01, cut for her. She was here from day one too.", made: 30, price: 3999 },
  { code: "RV-06", name: "Ladies\u2019 T-shirt set", includes: "T-shirt and compression shorts", photo: "ladies-t-shirt-set", about: "Close fit, clean lines, one mark. For the women who built the crowd.", price: 3999 },
  { code: "RV-07", name: "Football jersey", includes: "Jersey and shorts", photo: "football-jersey", about: "Collar, piping, Rovify across the chest. The football side of the legacy.", price: 3499 },
  { code: "RV-05", name: "Hoodie", photo: "hoodie", about: "The top piece of the collection. Legacy fans wear it all season.", made: 50, price: 4999 },
];
