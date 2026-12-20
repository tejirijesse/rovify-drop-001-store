# ROVIFY Drop 001

Legacy Tickets: the store for Rovify Open. Plain HTML, CSS and JavaScript, with no build step.

Run it:

    python3 -m http.server 3064

Then open http://localhost:3064.

Pages: `#/` (store), `#/buy/<piece>` (choose and pay) and `#/open` (how it works).

- `products.js`: everything you change. Prices, sizes, the Paystack public key, and how many season passes are sold
- `app.js`: builds the pages
- `img/sealed/`: product pictures, front and back

## Paystack

`paystackKey` in `products.js` decides what the Pay button does:

- empty: a pretend checkout marked TEST. No money moves and nothing is saved
- `pk_test_...`: the real Paystack checkout in test mode
- `pk_live_...`: real payments

Only ever use the public key. The amount is sent from the buyer's browser, so check each order's amount in Paystack before you ship. Colour, size, pass, name and phone are sent with the payment. Buyers are told their pick-up date comes by email: send it yourself to the addresses in Paystack.

Every piece is a season pass for all four Fridays. After sales, update `sold` in `products.js` and push. The store closes when it reaches `passes`.

The pictures show plain garments generated in Canva, with the official logos added by `tools/place_logos.py`, which also makes the sage colour from the same pictures. `tools/garments.py` holds the earlier drawn versions; its `render` step overwrites `img/sealed/`.
