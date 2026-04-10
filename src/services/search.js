// search.js
import { pool } from "../config/db.js";

export async function searchSimilar(queryEmbedding) {
  const result = await pool.query(
    `SELECT content, metadata,
     embedding <-> $1 AS distance
     FROM documents
     ORDER BY distance ASC
     LIMIT 3`,
    [JSON.stringify(queryEmbedding)]
  );

  return result.rows;
}