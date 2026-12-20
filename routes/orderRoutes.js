const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/place", authMiddleware, (req, res) => {
  const { total } = req.body;

  const sql = `
    INSERT INTO orders (user_id, total, status)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [req.user.id, total, "Pending"], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Order placed successfully" });
  });
});

router.get("/myorders", authMiddleware, (req, res) => {
  db.query(
    "SELECT * FROM orders WHERE user_id = ?",
    [req.user.id],
    (err, result) => {
      if (err) return res.status(500).json(err);

      res.json(result);
    }
  );
});

module.exports = router;