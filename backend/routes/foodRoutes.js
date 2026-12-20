const express = require("express");
const db = require("../config/db");
const { normalizeFoodImage } = require("../lib/foodImages");

const router = express.Router();

// The exact image URL mapping is centralized in lib/foodImages.js.



router.get("/", (req, res) => {
  const sql = "SELECT * FROM food_items";
  db.query(sql, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Unable to fetch foods" });
    }
    const mapped = result.map((row) => {
      const r = { ...row };
      const normalizedImage = normalizeFoodImage(r.image, r);

      if (r.image !== normalizedImage) {
        const sql = "UPDATE food_items SET image = ? WHERE id = ?";
        db.query(sql, [normalizedImage, r.id], (err) => {
          if (err) {
            console.error("Error persisting exact image for food", r.id, err);
          } else {
            console.log("Persisted exact image for food", r.id, r.name, normalizedImage);
          }
        });
      }

      r.image = normalizedImage;
      r.image_url = normalizedImage;
      console.log("Food route image resolved:", { id: r.id, name: r.name, image: normalizedImage });
      return r;
    });

    res.json(mapped);
  });
});

router.post("/", (req, res) => {
  const { name, price, category = "uncategorized", description = "", image = "", rating = 4.5 } = req.body;
  if (!name || price == null) return res.status(400).json({ message: "Name and price are required" });

  const normalizedImage = normalizeFoodImage(image, { name, category });
  const sql = `INSERT INTO food_items (name, price, category, description, image, rating) VALUES (?, ?, ?, ?, ?, ?)`;
  db.query(sql, [name, price, category, description, normalizedImage, rating], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Unable to add food item" });
    }
    res.json({ message: "Food added successfully" });
  });
});

router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { name, price, category = "uncategorized", description = "", image = "", rating = 4.5 } = req.body;
  if (!name || price == null) return res.status(400).json({ message: "Name and price are required" });

  const normalizedImage = normalizeFoodImage(image, { id: Number(id), name, category });
  const sql = `UPDATE food_items SET name = ?, price = ?, category = ?, description = ?, image = ?, rating = ? WHERE id = ?`;
  db.query(sql, [name, price, category, description, normalizedImage, rating, id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Unable to update food item" });
    }
    res.json({ message: "Food updated successfully" });
  });
});

router.delete("/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM food_items WHERE id = ?";
  db.query(sql, [id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Unable to delete food item" });
    }
    res.json({ message: "Food deleted successfully" });
  });
});

module.exports = router;
