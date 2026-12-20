const db = require('../config/db');

// Search for any item with name containing 'croissant' (case-insensitive)
const searchSql = "SELECT id, name, image FROM food_items WHERE name LIKE ?";
const deleteSql = "DELETE FROM food_items WHERE name LIKE ?";
const pattern = "%croissant%";

db.query(searchSql, [pattern], (selErr, rows) => {
  if (selErr) {
    console.error('Search error:', selErr);
    process.exit(1);
  }

  if (!rows || rows.length === 0) {
    console.log('No items containing "croissant" found in the database.');
    console.log('\n→ Checking all food items in the database...');
    const allSql = "SELECT id, name FROM food_items LIMIT 20";
    db.query(allSql, (err, all) => {
      if (err) {
        console.error('Error fetching all items:', err);
        process.exit(1);
      }
      console.log('Sample items in DB:');
      all.forEach(item => console.log(`  ID: ${item.id}, Name: "${item.name}"`));
      process.exit(0);
    });
    return;
  }

  console.log('Found items containing "croissant":');
  rows.forEach(r => {
    console.log(`  ID: ${r.id}, Name: "${r.name}", Image: ${r.image ? r.image.substring(0, 50) : 'NULL'}...`);
  });

  console.log(`\nDeleting ${rows.length} item(s)...`);
  db.query(deleteSql, [pattern], (delErr, result) => {
    if (delErr) {
      console.error('Delete error:', delErr);
      process.exit(1);
    }
    console.log(`✓ Successfully deleted ${result.affectedRows} row(s) from food_items.`);
    process.exit(0);
  });
});
