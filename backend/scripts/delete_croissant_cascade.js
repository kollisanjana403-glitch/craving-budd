const db = require('../config/db');

// Find the food item
const searchSql = "SELECT id, name FROM food_items WHERE name LIKE ?";
const pattern = "%croissant%";

db.query(searchSql, [pattern], (err1, rows) => {
  if (err1) {
    console.error('Error:', err1);
    process.exit(1);
  }

  if (!rows || rows.length === 0) {
    console.log('No croissant items found.');
    process.exit(0);
  }

  const foodId = rows[0].id;
  const name = rows[0].name;
  console.log(`Found: ID ${foodId}, Name: "${name}"`);
  console.log(`\nDeleting order items referencing this food...`);

  // Step 1: Delete order_items that reference this food_id
  const deleteOrderItemsSql = "DELETE FROM order_items WHERE food_id = ?";
  db.query(deleteOrderItemsSql, [foodId], (err2, result2) => {
    if (err2) {
      console.error('Error deleting order items:', err2);
      process.exit(1);
    }
    console.log(`✓ Deleted ${result2.affectedRows} order item(s).`);

    // Step 2: Delete the food_item itself
    console.log(`\nDeleting food item ID ${foodId}...`);
    const deleteFoodSql = "DELETE FROM food_items WHERE id = ?";
    db.query(deleteFoodSql, [foodId], (err3, result3) => {
      if (err3) {
        console.error('Error deleting food item:', err3);
        process.exit(1);
      }
      console.log(`✓ Deleted ${result3.affectedRows} food item(s).`);
      console.log('\n✓ All done! Croissant has been completely removed from the database.');
      process.exit(0);
    });
  });
});
