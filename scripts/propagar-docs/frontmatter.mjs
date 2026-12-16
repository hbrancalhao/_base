const LOCKED_KEYS = ['model', 'effort', 'tools', 'permissionMode', 'hooks'];
const KEY_LINE = /^([A-Za-z_][\w-]*):(?:\s|$)/;

function splitDocument(text) {
  const match = /^---\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/.exec(text);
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

/**
 * Mantém o valor do projeto em `model`, `effort`, `tools`, `permissionMode` e `hooks`.
 * Devolve `{ content }` ou `{ failure }` quando o frontmatter não permite a troca segura.
 */
export function lockFrontmatter(projectBuffer, newBuffer) {
  const project = splitDocument(projectBuffer.toString('utf8'));
  const next = splitDocument(newBuffer.toString('utf8'));
  const projectLocked = project
    ? lockedEntries(groupEntries(project.block))
    : new Map();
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
  const head = body === '' ? '---' : `---\n${body}\n---`;
  const rebuilt = `${head.replace(/\n/g, lineBreak)}${lineBreak}${next.rest}`;
  const content = Buffer.from(rebuilt);
  return { content: content.equals(newBuffer) ? newBuffer : content };
}
