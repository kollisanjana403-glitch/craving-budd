const mysql = require("mysql2");
const dotenv = require("dotenv");

dotenv.config();

const db = mysql.createConnection({
  host: process.env.MYSQL_HOST || "localhost",
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "Karmas@403",
  database: process.env.MYSQL_DATABASE || "foodapp"
});

db.connect((err) => {
  if (err) {
    console.error("Database Connection Error:", err);
  } else {
    console.log("MySQL Connected");
  }
});

module.exports = db;
