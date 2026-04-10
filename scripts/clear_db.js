import { pool } from "../src/config/db.js";

async function clearDB() {
  try {
    const res = await pool.query("DELETE FROM documents");
    console.log(`Successfully cleared ${res.rowCount} records from the database.`);
  } catch (err) {
    console.error("Error clearing DB:", err);
  } finally {
    process.exit();
  }
}

clearDB();
