import Database from "better-sqlite3";
const db = new Database("./db/voice-picking.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS pick_tasks(
    id INTEGER PRIMARY KEY,
    location TEXT NOT NULL,
    check_digit TEXT NOT NULL,
    barcode TEXT NOT NULL,
    product TEXT NOT NULL,
    qty INTEGER NOT NULL,
    status TEXT NOT NULL
    );
    `);
console.log("DB作成完了");
