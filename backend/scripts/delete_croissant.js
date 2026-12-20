const db = require('../config/db');

const name = 'croissant';

const selectSql = 'SELECT id, name FROM food_items WHERE LOWER(name) = ?';
const deleteSql = 'DELETE FROM food_items WHERE LOWER(name) = ?';

db.query(selectSql, [name], (selErr, rows) => {
  if (selErr) {
    console.error('Select error:', selErr);
    process.exit(1);
  }

  if (!rows.length) {
    console.log('No items named "croissant" found.');
    process.exit(0);
  }

  console.log('Found items to delete:', rows.map(r => ({ id: r.id, name: r.name })));

  db.query(deleteSql, [name], (delErr, result) => {
    if (delErr) {
      console.error('Delete error:', delErr);
      process.exit(1);
    }
    console.log(`Deleted ${result.affectedRows} row(s).`);
    process.exit(0);
  });
});
