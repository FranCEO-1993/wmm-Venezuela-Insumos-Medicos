
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const initSqlJs = require('sql.js');
const { machineIdSync } = require('node-machine-id');

const DB_PATH = "C:/Users/Frank/AppData/Roaming/wmm-time-tracker-desktop/wmm-timetrack.db";

// --- Decryption logic from wmm-desktop-dev skill ---
const SALT = 'wmm-app-specific-salt';
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

function getKey() {
  const machineId = machineIdSync();
  return crypto.pbkdf2Sync(machineId, SALT, 100000, 32, 'sha512');
}

function decrypt(data) {
  try {
    const iv = data.subarray(0, IV_LENGTH);
    const authTag = data.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
    const payload = data.subarray(IV_LENGTH + AUTH_TAG_LENGTH);
    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(payload), decipher.final()]);
  } catch (error) {
    console.error("Decryption failed. The database might be corrupted, from a different machine, or the encryption key/logic has changed.");
    console.error(error.message);
    return null;
  }
}

async function generateReport() {
  if (!fs.existsSync(DB_PATH)) {
    console.log("# WMM Time Tracker Daily Report");
    console.log("\n**Database not found.**");
    console.log(`\nCould not find the database at \`${DB_PATH}\`.`);
    console.log("\nPlease ensure the WMM Time Tracker desktop application has been run at least once to create the database.");
    return;
  }

  const encryptedData = fs.readFileSync(DB_PATH);
  const decryptedData = decrypt(encryptedData);

  if (!decryptedData) {
      console.log("Failed to decrypt database. Cannot generate report.");
      return;
  }

  const SQL = await initSqlJs({ locateFile: file => `node_modules/sql.js/dist/${file}` });
  const db = new SQL.Database(decryptedData);

  const today = new Date().toISOString().slice(0, 10);
  const weekStartDate = new Date();
  // Adjust to get Monday of the current week
  const dayOfWeek = weekStartDate.getDay();
  const diff = weekStartDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // adjust when day is sunday
  weekStartDate.setDate(diff);
  const weekStartIso = weekStartDate.toISOString().slice(0, 10);

  let dailyTotal = 0;
  let dailyEntries = 0;
  let weeklyTotal = 0;

  try {
    // 1. Today's total tracked time & 2. Number of entries today
    const dailyStmt = db.prepare(`
      SELECT SUM(duration_seconds) as total, COUNT(id) as entries
      FROM time_entries
      WHERE DATE(created_at) = ?
    `);
    const dailyResult = dailyStmt.getAsObject({ '?': today });
    dailyTotal = dailyResult.total || 0;
    dailyEntries = dailyResult.entries || 0;
    dailyStmt.free();

    // 4. Week-to-date total tracked time
    const weeklyStmt = db.prepare(`
      SELECT SUM(duration_seconds) as total
      FROM time_entries
      WHERE DATE(created_at) >= ?
    `);
    const weeklyResult = weeklyStmt.getAsObject({ '?': weekStartIso });
    weeklyTotal = weeklyResult.total || 0;
    weeklyStmt.free();

    // 3. Top apps used today
    const appsStmt = db.prepare(`
        SELECT app_name, SUM(duration_seconds) as total_seconds
        FROM app_usage
        WHERE DATE(created_at) = ?
        GROUP BY app_name
        ORDER BY total_seconds DESC
        LIMIT 5
    `);
    const topApps = [];
    appsStmt.bind({ '?': today });
    while(appsStmt.step()) {
        const row = appsStmt.getAsObject();
        topApps.push(row);
    }
    appsStmt.free();

    // 5. Any clients/projects with most time this week
    const projectsStmt = db.prepare(`
        SELECT
            c.name as client_name,
            p.name as project_name,
            SUM(te.duration_seconds) as total_seconds
        FROM time_entries te
        LEFT JOIN clients c ON te.client_id = c.id
        LEFT JOIN projects p ON te.project_id = p.id
        WHERE DATE(te.created_at) >= ? AND te.client_id IS NOT NULL
        GROUP BY c.name, p.name
        ORDER BY total_seconds DESC
        LIMIT 5
    `);
    const topProjects = [];
    projectsStmt.bind({ '?': weekStartIso });
    while(projectsStmt.step()) {
        const row = projectsStmt.getAsObject();
        topProjects.push(row);
    }
    projectsStmt.free();


    // Format output
    const formatDuration = (s) => {
        if (s === 0) return "0s";
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = Math.floor(s % 60);
        return [h > 0 ? `${h}h` : '', m > 0 ? `${m}m` : '', sec > 0 ? `${sec}s` : ''].filter(Boolean).join(' ');
    };

    console.log(`## WMM Time Tracker Report: ${today}`);
    console.log("\n### Today's Summary");
    console.log(`- **Total Time:** ${formatDuration(dailyTotal)}`);
    console.log(`- **Entries Logged:** ${dailyEntries}`);

    if(topApps.length > 0) {
        console.log("\n#### Top Applications Today");
        topApps.forEach(app => {
            console.log(`- **${app.app_name || 'Unknown'}**: ${formatDuration(app.total_seconds)}`);
        });
    } else {
        console.log("\nNo application usage tracked today.");
    }


    console.log("\n### Weekly Summary");
    console.log(`- **Week-to-Date Total:** ${formatDuration(weeklyTotal)}`);

    if (topProjects.length > 0) {
        console.log("\n#### Top Clients & Projects This Week");
        topProjects.forEach(proj => {
            console.log(`- **${proj.client_name || 'Internal'} / ${proj.project_name || 'General'}**: ${formatDuration(proj.total_seconds)}`);
        });
    } else {
        console.log("\nNo project time tracked this week.");
    }


  } catch (e) {
    console.error("An error occurred while querying the database. The schema may have changed or the file is corrupt.", e.message);
  } finally {
    db.close();
  }
}

generateReport();
