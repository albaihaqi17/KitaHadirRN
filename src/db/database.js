// Local database layer (SQLite) — replaces Room/SQLite in the Android version.
// Uses the expo-sqlite async API (SDK 51+).
import * as SQLite from 'expo-sqlite';

let dbPromise = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('kitahadir.db');
  }
  return dbPromise;
}

// Create tables on first app run.
export async function initDatabase() {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner TEXT NOT NULL,
      nama TEXT NOT NULL,
      photo TEXT,
      tanggal TEXT NOT NULL,
      lokasi TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      keterangan TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Migration: add the `jenis` column (Check In / Check Out) if an old table lacks it.
  const cols = await db.getAllAsync('PRAGMA table_info(attendance)');
  if (!cols.some((col) => col.name === 'jenis')) {
    await db.execAsync("ALTER TABLE attendance ADD COLUMN jenis TEXT NOT NULL DEFAULT 'Check In'");
  }
}

// ---- Accounts ----

export async function createAccount(username, passwordHash) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO accounts (username, password_hash, created_at) VALUES (?, ?, ?)',
    [username, passwordHash, new Date().toISOString()]
  );
}

export async function findAccount(username) {
  const db = await getDb();
  return await db.getFirstAsync(
    'SELECT * FROM accounts WHERE username = ?',
    [username]
  );
}

export async function authenticate(username, passwordHash) {
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT * FROM accounts WHERE username = ? AND password_hash = ?',
    [username, passwordHash]
  );
  return row != null;
}

// ---- Attendance ----

export async function insertAttendance(record) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO attendance
      (owner, nama, photo, tanggal, lokasi, latitude, longitude, keterangan, jenis, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      record.owner,
      record.nama,
      record.photo,
      record.tanggal,
      record.lokasi,
      record.latitude,
      record.longitude,
      record.keterangan,
      record.jenis || 'Check In',
      new Date().toISOString(),
    ]
  );
}

export async function getAttendanceByOwner(owner) {
  const db = await getDb();
  return await db.getAllAsync(
    'SELECT * FROM attendance WHERE owner = ? ORDER BY datetime(created_at) DESC',
    [owner]
  );
}

export async function deleteAttendance(id) {
  const db = await getDb();
  await db.runAsync('DELETE FROM attendance WHERE id = ?', [id]);
}

export async function countAttendanceByOwner(owner) {
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT COUNT(*) AS total FROM attendance WHERE owner = ?',
    [owner]
  );
  return row?.total ?? 0;
}
