/** Chaves de frontmatter que escolhem modelo, esforço ou dão permissão, ferramenta ou comando. */
export const LOCKED_KEYS = [
  'model',
  'effort',
  'tools',
  'allowed-tools',
  'disallowedTools',
  'permissionMode',
  'hooks',
  'mcpServers',
  'memory',
];
const KEY_LINE = /^["']?([A-Za-z_][\w-]*)["']?[ \t]*:(?:\s|$)/;
const LOCKED_LINE = new RegExp(
  `^[ \\t]*["']?(?:${LOCKED_KEYS.join('|')})["']?[ \\t]*:`,
  'm',
);

function splitDocument(raw) {
  const text = raw.replace(/^\uFEFF/, '');
  const match = /^---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/.exec(
    text,
  );
  if (!match) return null;
  const block = (match[1] ?? '').replace(/\r/g, '');
  return { block, raw: match[0], rest: text.slice(match[0].length) };
}

function groupEntries(block) {
  const entries = [];
  const lines = block === '' ? [] : block.split('\n');
  for (const line of lines) {
    const key = KEY_LINE.exec(line)?.[1] ?? null;
    if (key || entries.length === 0) entries.push({ key, lines: [line] });
    else entries[entries.length - 1].lines.push(line);
  }
  return entries;
}

function render(entries) {
  return entries.flatMap((entry) => entry.lines).join('\n');
}

function lockedEntries(entries) {
  return new Map(
    entries.filter((e) => LOCKED_KEYS.includes(e.key)).map((e) => [e.key, e]),
  );
}

function mergeLocked(newEntries, projectLocked) {
  const result = newEntries.filter((entry) => !LOCKED_KEYS.includes(entry.key));
  const positions = new Map(
    newEntries.map((entry, index) => [entry.key, index]),
  );
  const kept = [...result];
  for (const [key, entry] of projectLocked) {
    const original = positions.get(key);
    const at =
      original === undefined ? kept.length : Math.min(original, kept.length);
    kept.splice(at, 0, entry);
  }
  return kept;
}

function looksLikeUnreadableFrontmatter(text) {
  const head = text.replace(/^\uFEFF/, '').trimStart();
  return (
    head.startsWith('---') &&
    LOCKED_LINE.test(head.split('\n').slice(0, 60).join('\n'))
  );
}

function hasDuplicatedLockedKey(entries) {
  const seen = new Set();
  for (const { key } of entries) {
    if (!LOCKED_KEYS.includes(key)) continue;
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}

const EMPTIED_FAILURE =
  'o frontmatter ficaria vazio e o corpo que sobra começa com "---", que passaria a ser lido como frontmatter';

const DUPLICATED_FAILURE =
  'o frontmatter repete uma chave travada e não há como saber qual vale';

/**
 * Mantém o valor do projeto nas chaves de `LOCKED_KEYS`. Uma chave que só o `_base` define não chega ao projeto que não a tem.
 * Devolve `{ content }` ou `{ failure }` quando o frontmatter não permite a troca segura.
 */
export function lockFrontmatter(projectBuffer, newBuffer) {
  const projectText = projectBuffer.toString('utf8');
  const project = splitDocument(projectText);
  if (!project && looksLikeUnreadableFrontmatter(projectText)) {
    return {
      failure:
        'o frontmatter do projeto tem chaves travadas mas não pôde ser lido com segurança',
    };
  }
  const next = splitDocument(newBuffer.toString('utf8'));
  const projectLocked = project
    ? lockedEntries(groupEntries(project.block))
    : new Map();
  if (project && hasDuplicatedLockedKey(groupEntries(project.block))) {
    return { failure: DUPLICATED_FAILURE };
  }
  if (next && hasDuplicatedLockedKey(groupEntries(next.block))) {
    return { failure: DUPLICATED_FAILURE };
  }
  if (!next) {
    if (projectLocked.size === 0) return { content: newBuffer };
    return {
      failure:
        'o documento novo não tem frontmatter e o do projeto define chaves travadas',
    };
  }
  const nextEntries = groupEntries(next.block);
  if (
    render([...lockedEntries(nextEntries).values()]) ===
    render([...projectLocked.values()])
  ) {
    return { content: newBuffer };
  }
  const entries = mergeLocked(nextEntries, projectLocked);
  const lineBreak = next.raw.includes('\r\n') ? '\r\n' : '\n';
  const body = render(entries);
  if (body === '' && splitDocument(next.rest)) {
    return { failure: EMPTIED_FAILURE };
  }
  if (body === '') return { content: Buffer.from(next.rest) };
  const head = `---\n${body}\n---`;
  const rebuilt = `${head.replace(/\n/g, lineBreak)}${lineBreak}${next.rest}`;
  const content = Buffer.from(rebuilt);
  return { content: content.equals(newBuffer) ? newBuffer : content };
}
