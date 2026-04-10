# Antigravity RAG Dashboard

A production-ready, modular Retrieval-Augmented Generation (RAG) system with a premium glassmorphic dashboard. This system allows you to upload PDF/Text documents, vectorize them using OpenAI (via OpenRouter), and query them using semantic vector search with PGVector.

## 🚀 Features

- **Modular Architecture**: Clean separation of concerns with dedicated services for processing, chunking, and storage.
- **Premium Glassmorphic UI**: High-fidelity dashboard optimized for full-screen interaction.
- **Robust Ingestion Pipeline**: 
  - Advanced structural filtering for PDF noise reduction.
  - Smart readability gates (70% alphanumeric density check).
  - Fault-tolerant ingestion with per-chunk retry logic.
- **Structured AI Responses**: Enforced 5-step technical prompt framework (Tech, Task, Constraints, Output Format, Clean Results).
- **Markdown Rendering**: Beautifully formatted technical answers with syntax-highlighted code blocks.

## 🛠 Tech Stack

- **Backend**: Node.js, Express, Multer, PDF-Parse, PG (pgvector).
- **Frontend**: Vite, React, Lucide-React, Axios, ReactMarkdown.
- **AI/LLM**: GPT-4o-mini (via OpenRouter).
- **Database**: PostgreSQL with `pgvector` extension.

## 📋 Prerequisites

- **Node.js**: v18.14.0 or higher.
- **PostgreSQL**: With the `pgvector` extension installed.
- **API Key**: OpenRouter API key for LLM and Embeddings.

## ⚙️ Installation

1. **Clone the repository**:
   ```bash
   git clone git@github.com:dharagohil-33/RAG.git
   cd RAG
   ```

2. **Backend Setup**:
   ```bash
   npm install
   ```

3. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   cd ..
   ```

4. **Environment Configuration**:
   Create a `.env` file in the root directory:
   ```env
   OPENROUTER_API_KEY=your_key_here
   DB_USER=your_user
   DB_PASSWORD=your_password
   DB_HOST=localhost
   DB_NAME=rag_db
   DB_PORT=5432
   ```

5. **Database Initialization**:
   Ensure your database is ready and run the upgrade script to ensure the `pgvector` extension and tables are set up:
   ```bash
   node scripts/upgrade_db.js
   ```

## 🏎️ Running the App

### Start the Backend
```bash
# From the root directory
npm run dev
```

### Start the Frontend
```bash
# From the frontend directory
cd frontend
npm run dev
```

Visit `http://localhost:5173` to access the dashboard.

## 📂 Project Structure

- `src/server.js`: Express server entry point.
- `src/services/`: Core logic for RAG pipeline (chunking, processing, embedding).
- `src/config/`: Database and environment configurations.
- `scripts/`: Utilities for database diagnostics, testing, and cleanup.
- `frontend/`: React-Vite dashboard source code.
