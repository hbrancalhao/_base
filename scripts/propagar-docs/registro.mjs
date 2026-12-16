import { readFileSync } from 'node:fs';

export const REGISTRY_PATH = '.agent/propagacao.json';
const REGISTRY_VERSION = 1;

/** Lê o registro (`caminho` para `{ blob, commit }`) de um buffer; formato inválido vira registro vazio. */
export function parseRegistry(buffer) {
  try {
    const parsed = JSON.parse(buffer.toString('utf8'));
    return new Map(Object.entries(parsed.documentos ?? {}));
  } catch {
    return new Map();
  }
}

export function serializeRegistry(entries) {
  const documentos = Object.fromEntries(
    [...entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  );
  return `${JSON.stringify({ versao: REGISTRY_VERSION, documentos }, null, 2)}\n`;
}

export function readRegistryFile(file) {
  try {
    return parseRegistry(readFileSync(file));
  } catch {
    return new Map();
  }
}

/** Aplica ao registro as entradas que avançam e remove as dos documentos apagados. */
export function advanceRegistry(before, items, baseCommit) {
  const after = new Map(before);
  for (const item of items) {
    if (item.desregistrar) after.delete(item.caminho);
    else if (
      item.registrar &&
      before.get(item.caminho)?.blob !== item.blobAtual
    ) {
      after.set(item.caminho, { blob: item.blobAtual, commit: baseCommit });
    }
  }
  return after;
}

export function registryChanged(before, after) {
  return serializeRegistry(before) !== serializeRegistry(after);
}
