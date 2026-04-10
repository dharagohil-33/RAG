import { pool } from "../src/config/db.js";

const run = async () => {
  try {
    const res = await pool.query("SELECT NOW()");
    console.log(res.rows);
  } catch (err) {
    console.error("DB Error:", err);
  } finally {
    process.exit();
  }
};

run();