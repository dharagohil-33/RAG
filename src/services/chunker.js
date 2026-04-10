/**
 * Splits text into chunks of a specific size with overlap.
 * Includes an aggressive "Extreme Readability Check" to ensure only 
 * human-readable text is stored.
 */
export function chunkText(text, chunkSize = 1000, chunkOverlap = 200) {
  if (!text || text.length === 0) return [];
  
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    let end = start + chunkSize;
    
    if (end < text.length) {
      // Find clean break point
      const lastNewline = text.lastIndexOf("\n", end);
      if (lastNewline > start + (chunkSize / 2)) {
        end = lastNewline;
      } else {
        const lastSpace = text.lastIndexOf(" ", end);
        if (lastSpace > start + (chunkSize / 2)) {
          end = lastSpace;
        }
      }
    }

    const chunkContent = text.substring(start, end).trim();
    
    // EXTREME READABILITY GATE
    if (isHighlyReadable(chunkContent)) {
      chunks.push(chunkContent);
    } else {
      console.log(`[Chunker] Blocked structural noise: ${chunkContent.substring(0, 50)}...`);
    }

    start = end - chunkOverlap;
    if (start >= end) start = end + 1;
  }

  return chunks;
}

/**
 * Ensures chunk consists primarily of readable alphanumeric characters.
 * Blocks chunks that contain high density of PDF technical characters (/, <, >, [, ]).
 */
function isHighlyReadable(text) {
  if (text.length < 60) return false;

  const words = text.split(/\s+/).filter(w => w.length > 2);
  if (words.length < 8) return false;

  const alphanumeric = text.replace(/[^a-zA-Z0-9]/g, "").length;
  const alphaRatio = alphanumeric / text.length;

  // Structural noise usually has high density of / [ ] < > ( )
  const specialChars = text.replace(/[^\/<>\(\)\[\]]/g, "").length;
  const specialRatio = specialChars / text.length;

  // Human readable text should be > 70% alphanumeric and < 5% structural brackets
  return alphaRatio > 0.7 && specialRatio < 0.05;
}
