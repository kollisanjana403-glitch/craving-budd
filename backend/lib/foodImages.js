const EXACT_IMAGE_URLS_BY_ID = {
  1: "https://plus.unsplash.com/premium_photo-1723698020238-9d442eb7f919?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
  2: "https://plus.unsplash.com/premium_photo-1664472724753-0a4700e4137b?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
  3: "https://plus.unsplash.com/premium_photo-1661481712615-a67cb0a9c245?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
  5: "https://plus.unsplash.com/premium_photo-1694506374412-932b3ee43e81?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
  7: "https://images.unsplash.com/photo-1723962807917-ffab0600929c?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
  10: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
  11: "https://plus.unsplash.com/premium_photo-1668146930385-c1078da0fb35?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
  12: "https://plus.unsplash.com/premium_photo-1661431071835-eaf149720818?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
  13: "https://plus.unsplash.com/premium_photo-1723928441155-8e1e443985d1?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
  14: "https://images.unsplash.com/photo-1608962994022-8f18c30a7c8c?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
  15: "https://images.unsplash.com/photo-1688247044133-25344d2a8744?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop",
};

const BLACK_COFFEE_IMAGE = "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop";
const BEVERAGE_IMAGE = "https://images.unsplash.com/photo-1527761939622-9119094630cf?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop";

const EXACT_IMAGE_URLS_BY_NAME = {
  pizza: EXACT_IMAGE_URLS_BY_ID[1],
  burger: EXACT_IMAGE_URLS_BY_ID[2],
  sandwich: EXACT_IMAGE_URLS_BY_ID[3],
  "north indian": EXACT_IMAGE_URLS_BY_ID[5],
  "black coffee": BLACK_COFFEE_IMAGE,
  biryani: EXACT_IMAGE_URLS_BY_ID[5],
  biriyani: EXACT_IMAGE_URLS_BY_ID[5],
  beer: BEVERAGE_IMAGE,
  wine: BEVERAGE_IMAGE,
  liquor: BEVERAGE_IMAGE,
  cocktail: BEVERAGE_IMAGE,
  mocktail: EXACT_IMAGE_URLS_BY_ID[14],
  mocktails: EXACT_IMAGE_URLS_BY_ID[14],
  sushi: EXACT_IMAGE_URLS_BY_ID[11],
  dumplings: EXACT_IMAGE_URLS_BY_ID[12],
  desserts: EXACT_IMAGE_URLS_BY_ID[13],
  crossaint: EXACT_IMAGE_URLS_BY_ID[15],
};

const GENERIC_FOOD_IMAGE = "https://images.unsplash.com/photo-1495195134817-1cee059fb8d3?w=600&h=600&fit=crop&auto=format&q=80";

const IMAGE_KEYWORDS = [
  { patterns: [/espresso/i, /americano/i, /latte/i, /cappuccino/i, /black coffee/i, /cold coffee/i, /coffee/i], url: BLACK_COFFEE_IMAGE },
  { patterns: [/tandoori/i, /tandoor/i, /butter\s*chicken/i, /paneer/i, /bir[iy]ani/i, /hyderabadi/i, /dum\s*pukht/i], url: EXACT_IMAGE_URLS_BY_ID[5] },
  { patterns: [/roll/i, /nigiri/i, /maki/i, /sashimi/i], url: EXACT_IMAGE_URLS_BY_ID[11] },
  { patterns: [/dumpling/i, /dim\s*sum/i, /momos/i], url: EXACT_IMAGE_URLS_BY_ID[12] },
  { patterns: [/cake/i, /ice\s*cream/i, /icecream/i, /sweet/i, /dessert/i], url: EXACT_IMAGE_URLS_BY_ID[13] },
  { patterns: [/beer/i, /wine/i, /whiskey/i, /whisky/i, /ale/i, /lager/i, /cocktail/i, /mocktail/i, /drinks?/i, /beverage/i], url: BEVERAGE_IMAGE },
  { patterns: [/pasta/i, /spaghetti/i, /macaroni/i, /linguine/i], url: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop" },
  { patterns: [/salad/i], url: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?fm=jpg&q=80&w=600&h=600&auto=format&fit=crop" },
  { patterns: [/sandwich/i, /wrap/i, /sub/i], url: EXACT_IMAGE_URLS_BY_ID[3] },
];

function getExactImageUrl(food) {
  if (!food) return null;
  if (Number.isInteger(food.id) && EXACT_IMAGE_URLS_BY_ID[food.id]) {
    return EXACT_IMAGE_URLS_BY_ID[food.id];
  }

  const name = String(food.name || "").trim().toLowerCase();
  return EXACT_IMAGE_URLS_BY_NAME[name] || null;
}

function getFallbackImage(food) {
  if (!food) return GENERIC_FOOD_IMAGE;
  const text = `${food.name || ""} ${food.category || ""}`.trim().toLowerCase();
  if (!text) return GENERIC_FOOD_IMAGE;

  const match = IMAGE_KEYWORDS.find(({ patterns }) => patterns.some((pattern) => pattern.test(text)));
  return match ? match.url : GENERIC_FOOD_IMAGE;
}

function normalizeFoodImage(image, food) {
  const exact = getExactImageUrl(food);
  if (exact) return exact;

  if (image && /^(https?:)?\/\//.test(image)) {
    return image.startsWith("//") ? "https:" + image : image;
  }

  if (image) {
    return `/uploads/${image.replace(/^\/+/, "")}`;
  }

  return getFallbackImage(food);
}

module.exports = {
  EXACT_IMAGE_URLS_BY_ID,
  EXACT_IMAGE_URLS_BY_NAME,
  getExactImageUrl,
  normalizeFoodImage,
  GENERIC_FOOD_IMAGE,
};
