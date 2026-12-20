const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const { normalizeFoodImage } = require("../lib/foodImages");

const router = express.Router();

const EXACT_IMAGE_MAP = {
  pizza: "photo-1513104890138-7c749659a591",
  burger: "photo-1550547660-d9450f859349",
  sandwich: "photo-1528735602780-2552fd46c7af",
  "north indian": "photo-1505521316868-d119e13348df",
  "black coffee": "photo-1514432324607-a09d9b4aefdd",
  sushi: "photo-1564489956995-39a1cd30e8be",
  dumplings: "photo-1563770660684-80c92c3b76c1",
  desserts: "photo-1565299624946-b28f40a0ae38",
  mocktails: "photo-1608962994022-8f18c30a7c8c",
};

const IMAGE_KEYWORDS = [
  { patterns: [/espresso/i, /americano/i, /latte/i, /cappuccino/i, /black coffee/i, /cold coffee/i, /coffee/i], photo: "photo-1514432324607-a09d9b4aefdd" },
  { patterns: [/tandoori/i, /tandoor/i, /butter\s*chicken/i, /paneer/i, /biryani/i, /hyderabadi/i, /dum\s*pukht/i], photo: "photo-1505521316868-d119e13348df" },
  { patterns: [/roll/i, /nigiri/i, /maki/i, /sashimi/i], photo: "photo-1564489956995-39a1cd30e8be" },
  { patterns: [/dumpling/i, /dim\s*sum/i, /momos/i], photo: "photo-1563770660684-80c92c3b76c1" },
  { patterns: [/cake/i, /ice\s*cream/i, /icecream/i, /sweet/i], photo: "photo-1565299624946-b28f40a0ae38" },
  { patterns: [/beer/i, /wine/i, /whiskey/i, /whisky/i, /ale/i, /lager/i, /cocktail/i, /mocktail/i, /drink/i, /beverage/i, /juice/i, /shake/i, /cola/i], photo: "photo-1527761939622-9119094630cf" },
  { patterns: [/pasta/i, /spaghetti/i, /macaroni/i, /linguine/i], photo: "photo-1621996346565-e3dbc646d9a9" },
  { patterns: [/salad/i], photo: "photo-1540189549336-e6e99c3679fe" },
  { patterns: [/sandwich/i, /wrap/i, /sub/i], photo: "photo-1528735602780-2552fd46c7af" },
];

const getFallbackImage = (name, category) => {
  const text = `${name || ""} ${category || ""}`.trim();
  const lowerText = text.toLowerCase();
  // Match exact map keys by inclusion to handle names like 'North Indian Thali'
  const exactKey = Object.keys(EXACT_IMAGE_MAP).find((k) => lowerText.includes(k));
  if (exactKey) {
    return `https://images.unsplash.com/${EXACT_IMAGE_MAP[exactKey]}?w=600&h=600&fit=crop&auto=format&q=80`;
  }

  const match = IMAGE_KEYWORDS.find(({ patterns }) => patterns.some((pattern) => pattern.test(text)));
  if (match) {
    return `https://images.unsplash.com/${match.photo}?w=600&h=600&fit=crop&auto=format&q=80`;
  }

  return `https://images.unsplash.com/photo-1495195134817-1cee059fb8d3?w=600&h=600&fit=crop&auto=format&q=80`;
};

const getExpectedImageForDish = (name, category) => {
  return getFallbackImage(name, category);
};

const isUnsplashPhotoUrl = (url) => {
  return typeof url === "string" && /https?:\/\/images\.unsplash\.com\/photo-[^?]+\?/.test(url);
};

const normalizeOrderImage = (image, name, category, foodId) => {
  const normalizedImage = normalizeFoodImage(image, { id: foodId, name, category });
  if (foodId) {
    const sql = "UPDATE food_items SET image = ? WHERE id = ?";
    db.query(sql, [normalizedImage, foodId], (err) => {
      if (err) {
        console.error("Error persisting exact order image for food", foodId, err);
      } else {
        console.log("Order route image resolved and persisted:", { foodId, name, image: normalizedImage });
      }
    });
  }
  return normalizedImage;
};

const STATUS_MAP = {
  placed: "Placed",
  pending: "Placed",
  preparing: "Preparing",
  "out for delivery": "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const normalizeOrderStatus = (status) => {
  if (!status) return "Placed";
  const normalized = String(status).trim().toLowerCase();
  return STATUS_MAP[normalized] || status;
};

const buildOrders = (rows) => {
  const ordersMap = {};
  rows.forEach((r) => {
    if (!ordersMap[r.order_id]) {
      ordersMap[r.order_id] = {
        id: String(r.order_id),
        total: r.total,
        status: normalizeOrderStatus(r.status),
        date: r.created_at,
        address: r.address,
        items: [],
      };
    }
    if (r.food_id) {
      const normalizedImage = normalizeOrderImage(r.food_image, r.food_name, r.food_category, r.food_id);
      ordersMap[r.order_id].items.push({
        food: {
          id: r.food_id,
          name: r.food_name,
          image: normalizedImage,
          image_url: normalizedImage,
          price: r.item_price,
          rating: 4.5,
        },
        qty: r.qty,
      });
    }
  });
  return Object.values(ordersMap);
};

router.post("/place", authMiddleware, (req, res) => {
  const { total, address, items } = req.body;

  const insertOrderSql = `INSERT INTO orders (user_id, total, status, address) VALUES (?, ?, ?, ?)`;
  db.query(insertOrderSql, [req.user.id, total, "Placed", address || null], (err, result) => {
    if (err) return res.status(500).json(err);

    const orderId = result.insertId;

    if (Array.isArray(items) && items.length > 0) {
      const itemValues = items.map((it) => [orderId, it.food_id, it.qty, it.price]);
      const insertItemsSql = `INSERT INTO order_items (order_id, food_id, qty, price) VALUES ?`;
      db.query(insertItemsSql, [itemValues], (err2) => {
        if (err2) return res.status(500).json(err2);
        return res.json({ id: String(orderId), message: "Order placed successfully" });
      });
    } else {
      return res.json({ id: String(orderId), message: "Order placed successfully" });
    }
  });
});

const ORDER_QUERY = `
  SELECT o.id as order_id, o.total, o.status, o.created_at, o.address,
         oi.food_id, oi.qty, oi.price as item_price,
         f.name as food_name, f.category as food_category, f.image as food_image
  FROM orders o
  LEFT JOIN order_items oi ON oi.order_id = o.id
  LEFT JOIN food_items f ON f.id = oi.food_id
`;

router.get("/myorders", authMiddleware, (req, res) => {
  const sql = `${ORDER_QUERY}
    WHERE o.user_id = ?
    ORDER BY o.created_at DESC
  `;

  db.query(sql, [req.user.id], (err, rows) => {
    if (err) return res.status(500).json(err);
    const orders = buildOrders(rows);
    res.json(orders);
  });
});

router.get("/:orderId", authMiddleware, (req, res) => {
  const sql = `${ORDER_QUERY}
    WHERE o.user_id = ? AND o.id = ?
    ORDER BY oi.id ASC
  `;

  db.query(sql, [req.user.id, req.params.orderId], (err, rows) => {
    if (err) return res.status(500).json(err);
    if (!rows.length) return res.status(404).json({ message: "Order not found" });
    const [order] = buildOrders(rows);
    res.json(order);
  });
});

module.exports = router;
