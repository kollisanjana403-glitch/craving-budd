const db = require('../config/db');

const sql = `SELECT oi.id AS order_item_id, o.id AS order_id, f.id AS food_id, f.name AS food_name, f.image AS food_item_image, oi.food_image, oi.qty, oi.price
FROM order_items oi
LEFT JOIN orders o ON oi.order_id = o.id
LEFT JOIN food_items f ON oi.food_id = f.id
ORDER BY o.id, oi.id`;

db.query(sql, (err, results) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log('=== Order Items ===');
  results.forEach((row) => {
    console.log(`OrderItem ${row.order_item_id} order ${row.order_id} food ${row.food_id} ${row.food_name}`);
    console.log(`  food_item.image = ${row.food_item_image}`);
    console.log(`  order_item.food_image = ${row.food_image}`);
  });
  process.exit(0);
});