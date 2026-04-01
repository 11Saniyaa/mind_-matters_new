import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { open } from "sqlite";
import sqlite3 from "sqlite3";

dotenv.config();

const dbDirectory = process.env.DB_DIR || path.join(process.cwd(), "data");
const dbFilePath = process.env.DB_FILE || path.join(dbDirectory, "mindmatters.sqlite");

fs.mkdirSync(dbDirectory, { recursive: true });

const dbPromise = open({
  filename: dbFilePath,
  driver: sqlite3.Database,
});

const pool = {
  async query(sql, params = []) {
    const db = await dbPromise;
    const statement = sql.trim().toUpperCase();

    if (statement.startsWith("SELECT") || statement.startsWith("PRAGMA")) {
      const rows = await db.all(sql, params);
      return [rows];
    }

    const result = await db.run(sql, params);
    return [
      {
        insertId: result.lastID ?? 0,
        affectedRows: result.changes ?? 0,
      },
    ];
  },
};

async function initializeTables() {
  try {
    const db = await dbPromise;
    await db.exec("PRAGMA foreign_keys = ON;");

    await db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS journal_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        mood TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        tags TEXT,
        mood_score INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        message TEXT NOT NULL,
        response TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS assessment_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        score INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT NOT NULL,
        target_value INTEGER,
        current_value INTEGER DEFAULT 0,
        target_date TEXT,
        status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    console.log(`✅ SQLite connected: ${dbFilePath}`);
    console.log("✅ Database tables initialized");
  } catch (error) {
    console.error("❌ Database initialization error:", error.message);
  }
}

initializeTables();

export default pool;

