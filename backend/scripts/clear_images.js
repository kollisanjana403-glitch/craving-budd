const db = require('../config/db');

// Clear all images so they can be regenerated with correct keywords
const clearSql = "UPDATE food_items SET image = NULL WHERE image IS NOT NULL";

db.query(clearSql, (err, result) => {
  if (err) {
    console.error('Error clearing images:', err);
    process.exit(1);
  }
  console.log(`✓ Cleared ${result.affectedRows} image fields.`);
  console.log('Images will be regenerated with correct keywords on next API call.');
  process.exit(0);
});
