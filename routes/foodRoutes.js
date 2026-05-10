const express = require("express");
const db = require("../config/db");

const router = express.Router();


// GET ALL FOODS
router.get("/", (req, res) => {

  const sql = "SELECT * FROM food_items";

  db.query(sql, (err, result) => {

    if (err) {
      console.log(err);
      return res.status(500).json(err);
    }

    res.json(result);
  });
});


module.exports = router;