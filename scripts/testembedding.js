import { getEmbedding } from "../src/services/embedding.js";

const run = async () => {
  const vector = await getEmbedding("Hello RAG system");
  console.log("Embedding length:", vector.length);
};

run();