import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function getEmbedding(text) {
  const res = await client.embeddings.create({
    model: "openai/text-embedding-3-small",
    input: text,
  });

  return res.data[0].embedding;
}