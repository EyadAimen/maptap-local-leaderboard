export interface ParsedScore {
  date: string;           // "June 18"
  roundScores: number[];  // [82, 96, 95, 81, 72]
  finalScore: number;     // 827
}

// Strips emoji and non-numeric chars from a token to extract the leading number
function extractLeadingNumber(token: string): number | null {
  const match = token.match(/^(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

export function parseMaptapMessage(raw: string): ParsedScore | null {
  const text = raw.trim();

  // Date line: "www.maptap.gg June 18"
  const dateMatch = text.match(/www\.maptap\.gg\s+([A-Za-z]+ \d+)/);
  if (!dateMatch) return null;
  const date = dateMatch[1];

  // Round scores line: tokens separated by spaces, each is "NUMBER<emoji>"
  // Find the line that contains multiple score+emoji tokens
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  let roundScores: number[] = [];
  for (const line of lines) {
    if (line.startsWith('www.maptap.gg') || line.toLowerCase().startsWith('final')) continue;
    const tokens = line.split(/\s+/);
    const nums = tokens.map(extractLeadingNumber).filter((n): n is number => n !== null);
    if (nums.length >= 3) {
      roundScores = nums;
      break;
    }
  }
  if (roundScores.length === 0) return null;

  // Final score line: "Final score: 827"
  const finalMatch = text.match(/[Ff]inal\s+score:\s*(\d+)/);
  if (!finalMatch) return null;
  const finalScore = parseInt(finalMatch[1], 10);

  return { date, roundScores, finalScore };
}
