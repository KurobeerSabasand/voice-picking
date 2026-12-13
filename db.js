// import fs from "fs";
// const FILE_PATH = "./data/picks.json";
// export function getPicks() {
//   return JSON.parse(fs.readFileSync(FILE_PATH, "utf-8"));
// }
// export function savePicks(data) {
//   fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2));
// }

import Database from "better-sqlite3";
const db = new Database("./db/voice-picking.db");

db.exec(`
CREATE TABLE IF NOT EXISTS pick_tasks (
    id INTEGER PRIMARY KEY,
    location TEXT NOT NULL,
    check_digit TEXT NOT NULL,
    barcode TEXT NOT NULL,
    product TEXT NOT NULL,
    qty INTEGER NOT NULL,
    status TEXT NOT NULL
);
`);

const count = db
  .prepare(
    `
    SELECT COUNT(*) AS count
    FROM pick_tasks
  `,
  )
  .get();

if (count.count === 0) {
  db.prepare(
    `
    INSERT INTO pick_tasks (
      location,
      check_digit,
      barcode,
      product,
      qty,
      status
    )
    VALUES (
      ?, ?, ?, ?, ?, ?
    )
  `,
  ).run("A-01", "52", "4901234567890", "ペットボトル", 3, "waiting");
}

export function getNextPick() {
  const stmt = db.prepare(`
    SELECT *
    FROM pick_tasks
    WHERE status='waiting'
    LIMIT 1
    `);
  return stmt.get();
}

export function completePick(id) {
  const stmt = db.prepare(`
    UPDATE pick_tasks
    SET status = 'completed'
    WHERE id = ?
    `);
  return stmt.run(id);
}

export function getPickById(id) {
  const stmt = db.prepare(`
    SELECT *
    FROM pick_tasks
    WHERE id = ?
    `);
  return stmt.get(id);
}

export function resetPickTasks() {
  const stmt = db.prepare(`
    UPDATE pick_tasks
    SET status = 'waiting'
    `);
  return stmt.run();
}
