// store.js
import { pool } from "../config/db.js";
import { getEmbedding } from "./embedding.js";

export async function storeDocument(content, metadata = {}) {
  try {
    const embedding = await getEmbedding(content);

    await pool.query(
      "INSERT INTO documents (content, embedding, metadata) VALUES ($1, $2, $3)",
      [content, JSON.stringify(embedding), JSON.stringify(metadata)]
    );
  } catch (err) {
    console.error(`[Store] Error storing chunk for ${metadata.filename || 'unknown'}:`, err.message);
    throw err; // Re-throw so the server loop can count the failure
  }
}