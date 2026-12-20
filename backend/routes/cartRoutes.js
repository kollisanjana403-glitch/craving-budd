const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// ADD ITEM TO CART
router.post("/add", authMiddleware, (req, res) => {

  const { food_id, quantity } = req.body;

  const sql = `
    INSERT INTO cart (user_id, food_id, quantity)
    VALUES (?, ?, ?)
  `;

  db.query(
    sql,
    [req.user.id, food_id, quantity],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        success: true,
        message: "Item added to cart"
      });
    }
  );
});


// GET USER CART ITEMS
router.get("/", authMiddleware, (req, res) => {

  const sql = `
    SELECT 
      cart.id,
      food_items.name,
      food_items.price,
      food_items.image,
      cart.quantity
    FROM cart
    JOIN food_items
    ON cart.food_id = food_items.id
    WHERE cart.user_id = ?
  `;

  db.query(sql, [req.user.id], (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
});


// UPDATE CART QUANTITY
router.put("/update/:id", authMiddleware, (req, res) => {

  const { quantity } = req.body;

  const sql = `
    UPDATE cart
    SET quantity = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [quantity, req.params.id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        success: true,
        message: "Cart updated"
      });
    }
  );
});


// DELETE CART ITEM
router.delete("/:id", authMiddleware, (req, res) => {

  const sql = `
    DELETE FROM cart
    WHERE id = ?
  `;

  db.query(
    sql,
    [req.params.id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        success: true,
        message: "Item removed from cart"
      });
    }
  );
});


module.exports = router;