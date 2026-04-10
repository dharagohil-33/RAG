import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";
import multer from "multer";
import fs from "fs/promises";
import cors from "cors";
import { getEmbedding } from "./services/embedding.js";
import { searchSimilar } from "./services/search.js";
import { extractTextFromFile } from "./services/processor.js";
import { chunkText } from "./services/chunker.js";
import { storeDocument } from "./services/store.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "RAG Demo",
  },
});

const upload = multer({ dest: "uploads/" });

app.post("/ingest", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log(`Processing file: ${file.originalname}`);

    // 1. Extract Text
    const rawText = await extractTextFromFile(file.path, file.originalname, file.mimetype);

    // 2. Chunk Text
    const chunks = chunkText(rawText);
    console.log(`Created ${chunks.length} chunks`);

    // 3. Store in DB
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < chunks.length; i++) {
      try {
        await storeDocument(chunks[i], {
          filename: req.file.originalname,
          chunkIndex: i,
          totalChunks: chunks.length,
        });
        successCount++;
      } catch (err) {
        console.error(`Chunk ${i} Failed:`, err.message);
        failCount++;
      }
    }

    // Cleanup uploaded file
    await fs.unlink(file.path);

    res.json({
      message: `Processed "${req.file.originalname}". Created ${successCount} semantic vectors.${failCount > 0 ? ` (${failCount} chunks failed)` : ""}`,
      chunks: successCount,
      failed: failCount
    });
  } catch (error) {
    console.error("Ingestion error:", error);
    res.status(500).json({ error: "Failed to ingest document" });
  }
});

app.post("/ask", async (req, res) => {
  const { question } = req.body;

  const queryEmbedding = await getEmbedding(question);
  const docs = await searchSimilar(queryEmbedding);

  const context = docs.map(d => d.content).join("\n");

  const response = await client.chat.completions.create({
    model: "openai/gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are an expert AI Assistant specializing in technical prompt engineering.
Your goal is to provide high-quality, structured technical outputs based ONLY on the provided context.

Follow these Structured Steps for technical answers:
1. Identify the Technology: Explicitly state the tech used (e.g., SQL, Node.js).
2. Define the Task: Clearly outline what is being achieved.
3. Set Constraints: Include specific requirements or limitations.
4. Specify Output Format: Ensure the response matches the requested format (Markdown, JSON, code-only, etc.).
5. Avoid Explanations: Unless requested, provide clean code/results without unnecessary fluff.

Use Markdown for all responses: 
- Use ### for headers.
- Use bold **text** for emphasis.
- Always use code blocks with language identifiers for any code.
- Ensure lists are properly formatted.`,
      },
      {
        role: "user",
        content: `Context:\n${context}\n\nQuestion: ${question}`,
      },
    ],
  });

  res.json({
    answer: response.choices[0].message.content,
    context,
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
