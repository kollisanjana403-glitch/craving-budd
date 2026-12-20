const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mysql = require("mysql2");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());


// MYSQL CONNECTION
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Karmas@403", // put your mysql password here
  database: "foodapp" // put your database name here
});

db.connect((err) => {
  if (err) {
    console.log("Database Connection Error:", err);
  } else {
    console.log("MySQL Connected Successfully");
  }
});


// HOME ROUTE
app.get("/", (req, res) => {
  res.send("Backend Running Successfully");
});


// GET ALL FOODS
app.get("/api/foods", (req, res) => {

  const sql = "SELECT * FROM food_items";
  db.query(sql, (err, result) => {

    if (err) {
      console.log(err);
      res.status(500).json({
        message: "Database Error"
      });

    } else {
      res.json(result);
    }

  });

});


// ADD FOOD
app.post("/api/foods", (req, res) => {

  const { name, price } = req.body;

  const sql = "INSERT INTO foods (name, price) VALUES (?, ?)";

  db.query(sql, [name, price], (err, result) => {

    if (err) {
      console.log(err);
      res.status(500).json({
        message: "Error adding food"
      });

    } else {
      res.json({
        message: "Food Added Successfully"
      });
    }

  });

});


// DELETE FOOD
app.delete("/api/foods/:id", (req, res) => {

  const id = req.params.id;

  const sql = "DELETE FROM foods WHERE id = ?";

  db.query(sql, [id], (err, result) => {

    if (err) {
      console.log(err);

      res.status(500).json({
        message: "Delete Failed"
      });

    } else {

      res.json({
        message: "Food Deleted Successfully"
      });

    }

  });

});


// UPDATE FOOD
app.put("/api/foods/:id", (req, res) => {

  const id = req.params.id;
  const { name, price } = req.body;

  const sql = "UPDATE foods SET name=?, price=? WHERE id=?";

  db.query(sql, [name, price, id], (err, result) => {

    if (err) {

      console.log(err);

      res.status(500).json({
        message: "Update Failed"
      });

    } else {

      res.json({
        message: "Food Updated Successfully"
      });

    }

  });

});


// SERVER
const PORT = 8080;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});