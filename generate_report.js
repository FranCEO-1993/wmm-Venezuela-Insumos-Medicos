
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join('C:', 'Users', 'Frank', 'AppData', 'Roaming', 'wmm-time-tracker-desktop', 'wmm-timetrack.db');

let db;
try {
  db = new Database(dbPath, { readonly: true });
} catch (err) {
  console.error("Error opening database:", err.message);
  if (err.code === 'SQLITE_CANTOPEN') {
    console.log("\n## WMM Time Tracker Analytics: Error");
    console.log("Database file not found at the specified path.");
    console.log("Please ensure the WMM Time Tracker desktop application has been run at least once to create the database.");
    console.log(`Expected path: ${dbPath}`);
  }
  process.exit(1);
}


const todayISO = new Date().toISOString().split('T')[0];

const latestEntry = db.prepare(`SELECT MAX(date(start_time)) as max_date FROM time_entries`).get();
const reportDateISO = latestEntry.max_date || todayISO;
const reportDate = new Date(reportDateISO + 'T12:00:00Z'); // Use noon UTC to avoid timezone issues

const weekStart = new Date(reportDate);
const dayOfWeek = weekStart.getUTCDay(); // Sunday - 0, Monday - 1
const diff = weekStart.getUTCDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
weekStart.setUTCDate(diff);
const weekStartISO = weekStart.toISOString().split('T')[0];


// 1. Today's total tracked time
const todayStats = db.prepare(`
  SELECT 
    SUM(total_seconds) as total,
    COUNT(id) as count
  FROM time_entries
  WHERE date(start_time) = ?
`).get(reportDateISO);

const totalSecondsToday = todayStats.total || 0;
const totalEntriesToday = todayStats.count || 0;

// 2. Top apps used today
const topAppsToday = db.prepare(`
  SELECT 
    au.app_name, 
    SUM(au.duration_seconds) as total_duration
  FROM app_usage au
  JOIN time_entries te ON au.time_entry_id = te.id
  WHERE date(te.start_time) = ?
  GROUP BY au.app_name
  ORDER BY total_duration DESC
  LIMIT 5
`).all(reportDateISO);

// 3. Week-to-date total tracked time
const weekTotalSeconds = db.prepare(`
  SELECT SUM(total_seconds) as total
  FROM time_entries
  WHERE date(start_time) >= ? AND date(start_time) <= ?
`).get(weekStartISO, reportDateISO).total || 0;


// 4. Top clients this week
const topClientsWeek = db.prepare(`
  SELECT 
    client_id, 
    SUM(total_seconds) as total
  FROM time_entries
  WHERE date(start_time) >= ? AND date(start_time) <= ?
  GROUP BY client_id
  ORDER BY total DESC
  LIMIT 3
`).all(weekStartISO, reportDateISO);


// --- Formatting ---
const formatDuration = (seconds) => {
    if (seconds === 0) return "0s";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.round(seconds % 60);
    return [
        h > 0 ? `${h}h` : '',
        m > 0 ? `${m}m` : '',
        s > 0 ? `${s}s` : '',
    ].filter(Boolean).join(' ');
};

// --- Report Output ---
console.log(`## WMM Time Tracker: Daily Report - ${reportDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}`);
console.log("\n---");

console.log("\n### Today's Activity");
console.log(`- **Total Time Tracked:** ${formatDuration(totalSecondsToday)}`);
console.log(`- **Total Entries:** ${totalEntriesToday}`);

console.log("\n**Top Applications Used Today:**");
if (topAppsToday.length > 0) {
    topAppsToday.forEach(app => {
        console.log(`- **${app.app_name}:** ${formatDuration(app.total_duration)}`);
    });
} else {
    console.log("- No application usage recorded today.");
}


console.log("\n### Weekly Summary (Week-to-Date)");
console.log(`- **Total Time This Week:** ${formatDuration(weekTotalSeconds)}`);

console.log("\n**Top Clients/Projects This Week:**");
if (topClientsWeek.length > 0) {
    topClientsWeek.forEach(client => {
        const clientName = client.client_id || "Internal/Unassigned";
        console.log(`- **${clientName}:** ${formatDuration(client.total)}`);
    });
} else {
    console.log("- No time tracked against specific clients this week.");
}

db.close();
