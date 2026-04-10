import "./polyfills.js";
import { PDFParse } from "pdf-parse";
import fs from "fs/promises";
import path from "path";

/**
 * Extracts text from a file based on its extension or mime type.
 * Implements a BIT-LEVEL QUARANTINE: Only printable ASCII is allowed.
 */
export async function extractTextFromFile(filePath, originalName, mimetype) {
  const dataBuffer = await fs.readFile(filePath);
  const ext = path.extname(originalName || "").toLowerCase();
  
  // 1. Identification
  const header = dataBuffer.slice(0, 1024).toString();
  const isPDF = header.includes("%PDF-") || ext === ".pdf" || mimetype === "application/pdf";

  if (isPDF) {
    try {
      const parser = new PDFParse({ data: dataBuffer });
      const result = await parser.getText();
      const rawExtractedText = result.text;

      // 2. BIT-LEVEL QUARANTINE: Mandatory ASCII Filtering (32-126)
      let text = rawExtractedText.replace(/[^\x20-\x7E\n\r\t]/g, " ");

      // 3. INTEGRITY CHECK: Did extraction actually work?
      // If the result is nearly empty compared to original, something is wrong
      if (text.trim().length < 50) {
        throw new Error("Extraction failed: PDF content is either empty or encrypted/unreadable.");
      }

      // 4. STRUCTURAL SHIELD: Aggressively strip remaining PDF object markers
      const pdfMetadataPatterns = [
        /\/Type/, /\/StructElem/, /\/Parent/, /\/XYZ/, /\/BBox/, /\/Pg/, /\/Dest/,
        /\/S \//, /\/P \//, /\/K /, /\/LBody/, /\/LI/, /\/Ref/,
        /<<.*>>/, /\d+\s+\d+\s+obj/, /endobj/, /stream/, /endstream/, /\d+\s+\d+\s+R/
      ];

      let lines = text.split("\n");
      lines = lines.filter(line => {
        const trimmed = line.trim();
        if (trimmed.length < 2) return false;
        
        // Block lines with too many PDF structural slashes
        const slashCount = (trimmed.match(/\//g) || []).length;
        if (slashCount > 3) return false;

        const isMetadata = pdfMetadataPatterns.some(pattern => pattern.test(trimmed));
        return !isMetadata;
      });

      return lines.join("\n").replace(/[ \t]+/g, " ").trim();
    } catch (err) {
      console.error("PDF Sanitization Failure:", err.message);
      // REJECT instead of falling back to binary string
      return ""; 
    }
  } else {
    // Regular Text file handling - Still enforce ASCII quarantine
    const text = dataBuffer.toString("utf-8");
    return text.replace(/[^\x20-\x7E\n\r\t]/g, "").trim();
  }
}
