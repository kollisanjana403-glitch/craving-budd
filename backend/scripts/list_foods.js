const db = require('../config/db');

const sql = "SELECT id, name, category, image FROM food_items ORDER BY id LIMIT 30";

db.query(sql, (err, rows) => {
  if (err) {
    console.error('Error:', err);
    process.exit(1);
  }

  console.log('\n=== Food Items in Database ===\n');
  rows.forEach(row => {
    const imgPreview = row.image ? row.image.substring(0, 80) : 'NULL';
    console.log(`ID: ${row.id}`);
    console.log(`  Name: "${row.name}"`);
    console.log(`  Category: ${row.category}`);
    console.log(`  Image: ${imgPreview}${row.image && row.image.length > 80 ? '...' : ''}`);
    console.log('');
  });

  process.exit(0);
});
