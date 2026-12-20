// Edit this file to change the store.
// status: "drop" = first drop, "later" = later release, "dev" = in development (cannot be added to the bag)
// price: a number in KES, or null while it is not set
const APPAREL = ["XS", "S", "M", "L", "XL", "XXL"], ONE = ["ONE SIZE"];
const P = (slug, name, group, status, sizes = APPAREL, price = null) => ({ slug, name, group, status, sizes, price });
window.GROUPS = [
  ["basketball", "Basketball", "Court 001"],
  ["women", "Women", "Performance 001"],
  ["lifestyle", "Lifestyle", ""],
  ["womens-lifestyle", "Women's lifestyle", ""],
  ["accessories", "Accessories", ""],
  ["footwear", "Footwear", "Train 001"],
];
window.PRODUCTS = [
  P("court-jersey", "Sleeveless basketball jersey", "basketball", "drop"),
  P("court-shorts", "Basketball shorts", "basketball", "drop"),
  P("performance-tee", "Short-sleeve performance T-shirt", "basketball", "drop"),
  P("performance-long-sleeve", "Long-sleeve performance T-shirt", "basketball", "drop"),
  P("womens-court-jersey", "Women's basketball jersey", "basketball", "drop"),
  P("fitted-performance-tee", "Fitted performance T-shirt", "women", "drop"),
  P("compression-shorts", "Compression shorts", "women", "drop"),
  P("capri-leggings", "Capri leggings", "women", "drop"),
  P("racerback-sports-bra", "Racerback sports bra", "women", "drop"),
  P("oversized-hoodie", "Oversized hoodie", "lifestyle", "drop"),
  P("core-tee", "Core T-shirt", "lifestyle", "later"),
  P("crewneck-sweatshirt", "Crewneck sweatshirt", "lifestyle", "later"),
  P("windbreaker", "Windbreaker", "lifestyle", "later"),
  P("track-pants", "Track pants", "lifestyle", "later"),
  P("longline-track-shorts", "Longline track shorts", "lifestyle", "later"),
  P("heritage-football-polo", "Heritage football polo", "lifestyle", "later"),
  P("fitted-zip-jacket", "Fitted zip-up jacket", "womens-lifestyle", "later"),
  P("flared-pants", "Flared pants", "womens-lifestyle", "later"),
  P("quarter-zip-top", "Quarter-zip top", "womens-lifestyle", "later"),
  P("performance-skort", "Performance skort", "womens-lifestyle", "later"),
  P("performance-skull-cap", "Performance skull cap", "accessories", "drop", ONE),
  P("performance-headband", "Performance headband", "accessories", "drop", ONE),
  P("crew-socks", "Crew socks", "accessories", "drop", ["S/M", "L/XL"]),
  P("field-cap", "Field cap", "accessories", "later", ONE),
  P("sports-bag", "Sports bag", "accessories", "later", ONE),
  P("train-001", "Training and running sneakers", "footwear", "dev", []),
];
