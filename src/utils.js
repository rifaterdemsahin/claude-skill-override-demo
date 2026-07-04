export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function formatDuration(ms) {
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

export function percentBlocked(naiveBlocked, resilientBlocked, total) {
  const nb = total > 0 ? ((naiveBlocked / total) * 100).toFixed(1) : '0.0';
  const rb = total > 0 ? ((resilientBlocked / total) * 100).toFixed(1) : '0.0';
  return { naiveBlockedPct: nb, resilientBlockedPct: rb };
}

export function tokenReduction(naiveTokens, resilientTokens) {
  if (naiveTokens === 0) return 0;
  return ((1 - resilientTokens / naiveTokens) * 100).toFixed(1);
}

export function asciiBar(value, max, width = 20) {
  const filled = Math.round((value / max) * width);
  const empty = width - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}
