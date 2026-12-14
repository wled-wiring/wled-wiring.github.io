// Sidebar search: spaces and dash-like characters count as the same separator,
// so "DC Verbinder" finds "DC-Verbinder" and "WS2812 LED" finds "WS2812-LED-Streifen" (TODO 88).
// A query may also ignore separators, as long as the match starts at a word ("Relaisboard" finds
// "Relais-Board", TODO 89); a match starting inside a word must contain the query as typed, so "WLED"
// does not find "RGBW LED".
// \s includes non-breaking spaces; \p{Pd} covers all dash punctuation (hyphen, en/em dash,
// fullwidth hyphen); U+2212 is the minus sign, U+00AD the soft hyphen.
const SEPARATORS = /[\s\p{Pd}\u2212\u00ad]+/gu;

export function normalizeSearchText(text: string): string {
  return text.toLowerCase().replace(SEPARATORS, ' ').trim();
}

export function matchesSearch(query: string, ...texts: string[]): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return false;
  }
  const compactQuery = normalizedQuery.replace(/ /g, '');
  return texts.some((text) => {
    const normalizedText = normalizeSearchText(text);
    if (normalizedText.includes(normalizedQuery)) {
      return true;
    }
    const words = normalizedText.split(' ');
    return words.some((_, index) => words.slice(index).join('').startsWith(compactQuery));
  });
}
