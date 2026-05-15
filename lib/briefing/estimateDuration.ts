export function estimateDurationSeconds(text: string) {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  if (words === 0) return 0;

  const spokenWordsPerSecond = 2.35;
  return Math.max(5, Math.ceil(words / spokenWordsPerSecond));
}
