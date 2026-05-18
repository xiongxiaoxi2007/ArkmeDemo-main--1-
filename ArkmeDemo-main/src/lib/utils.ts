export function cn(...classes: Array<string | undefined | false>) {
  return classes.filter(Boolean).join(" ");
}

// Lightweight frontend keyword extractor (no deps)
export function extractKeywords(text: string, maxKeywords = 5): string[] {
  if (!text) return [];
  const s = String(text).trim();
  if (!s) return [];

  // basic stop words (english + common chinese particles)
  const stopwords = new Set([
    "the","is","in","and","to","of","a","that","it","for","on","with","as","are","was","were","be","by","this","an","or","from","at","you","i",
    "的","了","是","我","在","有","和","也","就","不","都","很","一个","上","就","会","里","对","给","又"
  ]);

  const tokens: string[] = [];

  // extract CJK sequences (2+ chars) as tokens
  const cjkRegex = /[\p{Script=Han}]{2,}/gu;
  let m: RegExpExecArray | null;
  while ((m = cjkRegex.exec(s)) !== null) {
    tokens.push(m[0].toLowerCase());
  }

  // extract latin words
  const latinRegex = /[a-zA-Z0-9'_]{2,}/g;
  while ((m = latinRegex.exec(s)) !== null) {
    tokens.push(m[0].toLowerCase());
  }

  // fallback: split by non-space for short ascii text
  if (tokens.length === 0) {
    const fallback = s
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .split(/\s+/)
      .map((t) => t.toLowerCase())
      .filter(Boolean);
    tokens.push(...fallback);
  }

  // count frequency
  const freq = new Map<string, number>();
  for (const tkn of tokens) {
    if (!tkn) continue;
    if (stopwords.has(tkn)) continue;
    const current = freq.get(tkn) ?? 0;
    freq.set(tkn, current + 1);
  }

  if (freq.size === 0) return [];

  const items = Array.from(freq.entries());
  items.sort((a, b) => {
    // primary by frequency desc
    if (b[1] !== a[1]) return b[1] - a[1];
    // secondary by length desc
    return b[0].length - a[0].length;
  });

  return items.slice(0, maxKeywords).map((i) => i[0]);
}
