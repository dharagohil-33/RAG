import { pool } from "../src/config/db.js";

async function upgrade() {
  try {
    await pool.query("ALTER TABLE documents ADD COLUMN IF NOT EXISTS metadata JSONB");
    console.log("Successfully added metadata column to documents table.");
  } catch (err) {
    console.error("Error upgrading schema:", err);
  } finally {
    process.exit();
  }
}

upgrade();
