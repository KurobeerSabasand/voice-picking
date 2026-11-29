import fs from "fs";
import Database from "better-sqlite3";

const db = new Database("./db/voice-picking.db");

const picks = JSON.parse(fs.readFileSync("./data/picks.json", "utf-8"));

const insert = db.prepare(`
    INSERT INTO pick_tasks(
    id,
    location,
    check_digit,
    barcode,
    product,
    qty,
    status
    )
    VALUES(
    ?,?,?,?,?,?,?
    )
    `);
for (const pick of picks) {
  insert.run(
    pick.id,
    pick.location,
    pick.checkDigit,
    pick.barcode,
    pick.product,
    pick.qty,
    pick.status,
  );
}
console.log(`${picks.length}件投入完了`);
