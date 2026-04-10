import { getEmbedding } from "../src/services/embedding.js";
import { searchSimilar } from "../src/services/search.js";

async function run() {
  const query = "What is RAG?";
  console.log(`Query: ${query}`);
  
  const embedding = await getEmbedding(query);
  const results = await searchSimilar(embedding);
  
  console.log("Search Results:");
  results.forEach((res, i) => {
    console.log(`${i + 1}. [Distance: ${res.distance.toFixed(4)}] ${res.content}`);
  });
}

run().catch(console.error).finally(() => process.exit());
