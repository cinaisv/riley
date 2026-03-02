const CRISIS_PATTERNS = [
  /\b(kill\s*(my)?self|end\s*(my\s*)?life|suicide|suicidal)\b/i,
  /\b(want\s+to\s+die|wish\s+(i\s+was|i\s+were|i('d)?)\s+dead)\b/i,
  /\b(self[-\s]?harm|cutting\s+myself|hurt\s+myself)\b/i,
  /\b(no\s+reason\s+to\s+(live|go\s+on)|don'?t\s+want\s+to\s+(be\s+here|exist))\b/i,
  /\b(overdose|od('ing)?)\b/i,
];

export function detectCrisis(text: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}
