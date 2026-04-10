import { storeDocument } from "../src/services/store.js";

async function run() {
  await storeDocument("Node.js is a backend runtime.");
  await storeDocument("PostgreSQL supports extensions like pgvector.");
  await storeDocument("RAG combines retrieval with generation.");

  console.log("Data inserted");
}

run();