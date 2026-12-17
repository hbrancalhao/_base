import { readFileSync } from 'node:fs';
import { GitError } from './git.mjs';

export const REGISTRY_PATH = '.agent/propagacao.json';
const REGISTRY_VERSION = 1;

export class RegistryError extends GitError {}

function validEntry(entry) {
  return (
    entry !== null &&
    typeof entry === 'object' &&
    typeof entry.blob === 'string'
  );
}

/** Lê o registro (`caminho` para `{ blob, commit }`); arquivo inválido é erro, nunca registro vazio. */
export function parseRegistry(buffer) {
  let parsed;
  try {
    parsed = JSON.parse(buffer.toString('utf8'));
  } catch {
    throw new RegistryError(
      `${REGISTRY_PATH} não é um JSON válido; corrija-o antes de rodar.`,
    );
  }
  const docs = parsed?.documentos;
  const ok =
    parsed?.versao === REGISTRY_VERSION &&
    docs !== null &&
    typeof docs === 'object' &&
    !Array.isArray(docs) &&
    Object.values(docs).every(validEntry);
  if (!ok) {
    throw new RegistryError(
      `${REGISTRY_PATH} tem formato inesperado (versão ${REGISTRY_VERSION}); corrija-o antes de rodar.`,
    );
  }
  return new Map(Object.entries(docs));
}

export function serializeRegistry(entries) {
  const documentos = Object.fromEntries(
    [...entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  );
  return `${JSON.stringify({ versao: REGISTRY_VERSION, documentos }, null, 2)}\n`;
}

export function readRegistryFile(file) {
  let buffer;
  try {
    buffer = readFileSync(file);
  } catch (error) {
    if (error.code === 'ENOENT') return new Map();
    throw error;
  }
  return parseRegistry(buffer);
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
