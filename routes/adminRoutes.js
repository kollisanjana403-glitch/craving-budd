const express = require("express");
const multer = require("multer");
const db = require("../config/db");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + file.originalname);
  }
});

const upload = multer({ storage });

router.post("/food", upload.single("image"), (req, res) => {
  const { name, price, category, description } = req.body;

  const image = req.file.filename;

  const sql = `
    INSERT INTO food_items
    (name, price, category, description, image)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [name, price, category, description, image],
    (err, result) => {
      if (err) return res.status(500).json(err);

      res.json({ message: "Food added successfully" });
    }
  );
});

module.exports = router;