// Sidebar search: spaces and dash-like characters count as the same separator,
// so "DC Verbinder" finds "DC-Verbinder" and "WS2812 LED" finds "WS2812-LED-Streifen".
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
  return texts.some((text) => normalizeSearchText(text).includes(normalizedQuery));
}
