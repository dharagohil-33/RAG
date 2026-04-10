import { pool } from "../src/config/db.js";

async function diagnose() {
  try {
    const res = await pool.query("SELECT content, metadata FROM documents LIMIT 5");
    console.log("--- DOCUMENT DIAGNOSTIC ---");
    console.log(`Total records: ${res.rowCount}`);
    res.rows.forEach((row, i) => {
      console.log(`\n[Record ${i+1}]`);
      console.log(`Metadata: ${JSON.stringify(row.metadata)}`);
      console.log(`Content Snippet: ${row.content.substring(0, 500)}`);
    });
  } catch (err) {
    console.error("Diagnostic Error:", err);
  } finally {
    process.exit();
  }
}

diagnose();
