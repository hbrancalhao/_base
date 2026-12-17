import { createHash } from 'node:crypto';

const TABLE_SEPARATOR = /^[|:-]+$/;

function normalizeLine(line) {
  const compact = line.replace(/\s+/g, '');
  if (!TABLE_SEPARATOR.test(compact)) return compact;
  return compact.replace(/:/g, '').replace(/-{2,}/g, '---');
}

/** Ignora espaço, linha em branco e alinhamento de tabela. */
export function normalizeText(text) {
  return text
    .split(/\r\n|\r|\n/)
    .map(normalizeLine)
    .filter((line) => line !== '')
    .join('\n');
}

/** Digest do texto sem espaço, quebra de linha nem alinhamento de tabela. */
export function normalizedDigest(buffer) {
  const normalized = normalizeText(buffer.toString('utf8')).replace(/\n/g, '');
  return createHash('sha1').update(normalized).digest('hex');
}

function countLines(normalized) {
  const counts = new Map();
  for (const line of normalized.split('\n')) {
    counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  return counts;
}

function sharedLineCount(left, right) {
  let shared = 0;
  for (const [line, count] of left) {
    shared += Math.min(count, right.get(line) ?? 0);
  }
  return shared;
}

/** Coeficiente de Dice entre os multiconjuntos de linhas normalizadas (0 a 1). */
export function similarity(leftBuffer, rightBuffer) {
  const left = countLines(normalizeText(leftBuffer.toString('utf8')));
  const right = countLines(normalizeText(rightBuffer.toString('utf8')));
  const total = sumCounts(left) + sumCounts(right);
  return total === 0 ? 1 : (2 * sharedLineCount(left, right)) / total;
}

function sumCounts(counts) {
  let total = 0;
  for (const count of counts.values()) total += count;
  return total;
}

function escapeRegex(char) {
  return /[.+^${}()|[\]\\]/.test(char) ? `\\${char}` : char;
}

function globToSource(glob) {
  let source = '';
  for (let i = 0; i < glob.length; i++) {
    if (glob.startsWith('**/', i)) {
      source += '(?:.*/)?';
      i += 2;
    } else if (glob.startsWith('**', i)) {
      source += '.*';
      i += 1;
    } else if (glob[i] === '*') source += '[^/]*';
    else if (glob[i] === '?') source += '[^/]';
    else source += escapeRegex(glob[i]);
  }
  return source;
}

export function globMatcher(globs) {
  const patterns = globs.map((glob) => new RegExp(`^${globToSource(glob)}$`));
  return (path) => patterns.some((pattern) => pattern.test(path));
}
