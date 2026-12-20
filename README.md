# ROVIFY Drop 001

Store for Rovify Open. Plain HTML, CSS and JavaScript, with no build step.

Run it:

    python3 -m http.server 3064

Then open http://localhost:3064.

Pages: `#/` (store) and `#/open` (the Sealed page).

- `products.js`: everything you change. Paystack links, prices, and how many numbers are sold for each Friday
- `app.js`: builds the pages
- `img/sealed/`: product drawings, front and back

## Keeping the numbers right

The site cannot read Paystack by itself. After sales, update `sold` for each Friday in `products.js` and push. The numbers left, the price wave and the banner all follow it. When a Friday passes number 50 or 100, change the price in Paystack too.

The six sealed pieces are drawn in code by `tools/garments.py`, not AI images. Final products may differ.
