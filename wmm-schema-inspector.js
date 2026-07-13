
const sqlite3 = require('better-sqlite3');
const path = require('path');

const dbPath = process.argv[2];
if (!dbPath) {
    console.error(JSON.stringify({ error: "Database path not provided." }));
    process.exit(1);
}

let db;
try {
    db = new sqlite3(dbPath, { readonly: true, fileMustExist: true });
} catch (err) {
    console.error(JSON.stringify({ error: "Database file not found or could not be opened.", details: err.message }));
    process.exit(1);
}

try {
    const timeEntriesSchema = db.prepare(`PRAGMA table_info(time_entries)`).all();
    const appUsageSchema = db.prepare(`PRAGMA table_info(app_usage)`).all();

    console.log(JSON.stringify({ timeEntriesSchema, appUsageSchema }, null, 2));

} catch (err) {
    console.error(JSON.stringify({ error: "Failed to query database schema.", details: err.message }));
} finally {
    if (db) {
        db.close();
    }
}
