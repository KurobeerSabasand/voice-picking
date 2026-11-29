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
