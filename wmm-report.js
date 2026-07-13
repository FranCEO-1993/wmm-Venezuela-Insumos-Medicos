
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
    const today = new Date().toISOString().slice(0, 10);

    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const weekStart = new Date(d.setDate(diff)).toISOString().slice(0, 10);

    // 1. Today's total tracked time & entry count
    const todayStats = db.prepare(`
        SELECT
            SUM(total_seconds) as total_duration,
            COUNT(id) as entry_count
        FROM time_entries
        WHERE date(start_time) = ?
    `).get(today);

    // 2. Top apps used today
    const topApps = db.prepare(`
        SELECT app_name, SUM(duration_seconds) as total_duration
        FROM app_usage
        WHERE date(recorded_at) = ?
        GROUP BY app_name
        ORDER BY total_duration DESC
        LIMIT 5
    `).all(today);

    // 3. Week-to-date total tracked time
    const wtdDuration = db.prepare(`
        SELECT SUM(total_seconds) as total_duration
        FROM time_entries
        WHERE date(start_time) >= ?
    `).get(weekStart);
    
    // NOTE: client/project names are not available in the local DB schema provided.
    // This part of the report will be omitted. A more advanced version could join with
    // a local cache of clients/projects if that existed.

    const result = {
        today_total_seconds: todayStats.total_duration || 0,
        today_entry_count: todayStats.entry_count || 0,
        today_top_apps: topApps,
        wtd_total_seconds: wtdDuration.total_duration || 0,
        wtd_top_projects: [] // Omitting as data is not available
    };

    console.log(JSON.stringify(result, null, 2));

} catch (err) {
    console.error(JSON.stringify({ error: "Failed to query database.", details: err.message }));
} finally {
    if (db) {
        db.close();
    }
}
