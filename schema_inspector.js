
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join('C:', 'Users', 'Frank', 'AppData', 'Roaming', 'wmm-time-tracker-desktop', 'wmm-timetrack.db');

try {
  const db = new Database(dbPath, { readonly: true });
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  
  console.log("Tables in database:");
  tables.forEach(table => {
    console.log(`- ${table.name}`);
    const schema = db.prepare(`PRAGMA table_info(${table.name})`).all();
    console.log("  Schema:");
    schema.forEach(column => {
      console.log(`    - ${column.name}: ${column.type}`);
    });
  });

  db.close();
} catch (err) {
  console.error(err.message);
}
