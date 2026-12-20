const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/add", authMiddleware, (req, res) => {
  const { food_id, rating, comment } = req.body;

  const sql = `
    INSERT INTO reviews (user_id, food_id, rating, comment)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    sql,
    [req.user.id, food_id, rating, comment],
    (err, result) => {
      if (err) return res.status(500).json(err);

      res.json({ message: "Review added" });
    }
  );
});

router.get("/:foodId", (req, res) => {
  db.query(
    "SELECT * FROM reviews WHERE food_id = ?",
    [req.params.foodId],
    (err, result) => {
      if (err) return res.status(500).json(err);

      res.json(result);
    }
  );
});

module.exports = router;