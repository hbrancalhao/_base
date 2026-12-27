import { readFileSync } from 'node:fs';
import {
  GitError,
  commitExists,
  isAncestor,
  isShallow,
  readBlobs,
  readTree,
} from './git.mjs';

export const REGISTRY_PATH = '.agent/propagacao.json';
const REGISTRY_VERSION = 1;
const FULL_SHA = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;

export class RegistryError extends GitError {}

function validEntry(entry) {
  return (
    entry !== null &&
    typeof entry === 'object' &&
    typeof entry.blob === 'string' &&
    typeof entry.commit === 'string' &&
    FULL_SHA.test(entry.blob) &&
    FULL_SHA.test(entry.commit)
  );
}

const validKept = (kept) =>
  kept === undefined ||
  (Array.isArray(kept) && kept.every((path) => typeof path === 'string'));

/** Documentos apagados no `_base` que o projeto decidiu manter (`mantidos`); nunca são removidos. */
export const keptOf = (registry) => registry.mantidos ?? [];

function withKept(entries, kept) {
  if (kept?.length) entries.mantidos = [...kept].sort();
  return entries;
}

/** Cópia do registro que preserva `mantidos`. */
export const copyRegistry = (registry) =>
  withKept(new Map(registry), keptOf(registry));

/**
 * Lê o registro (`caminho` para `{ blob, commit }`, mais a lista opcional `mantidos`);
 * arquivo inválido é erro, nunca registro vazio.
 */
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
    Object.values(docs).every(validEntry) &&
    validKept(parsed.mantidos);
  if (!ok) {
    throw new RegistryError(
      `${REGISTRY_PATH} tem formato inesperado (versão ${REGISTRY_VERSION}; cada documento precisa de "blob" e de "commit" com o SHA completo; "mantidos", se existir, é uma lista de caminhos); corrija-o antes de rodar.`,
    );
  }
  return withKept(new Map(Object.entries(docs)), parsed.mantidos);
}

export function serializeRegistry(entries) {
  const documentos = Object.fromEntries(
    [...entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  );
  const kept = keptOf(entries);
  const body = { versao: REGISTRY_VERSION, documentos };
  if (kept.length) body.mantidos = kept;
  return `${JSON.stringify(body, null, 2)}\n`;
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
  const after = copyRegistry(before);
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

/** Lê `.agent/propagacao.json` do commit do projeto, qualquer que seja `raizes`. */
export function readRegistryAt(repo, ref) {
  const entry = readTree(repo, ref, [REGISTRY_PATH]).get(REGISTRY_PATH);
  if (!entry) return new Map();
  return parseRegistry(readBlobs(repo, [entry.blob]).get(entry.blob));
}

function registryIssue(commit, documents, repo, baseSha) {
  if (!commitExists(repo, commit))
    return { tipo: 'ausente', commit, documentos: documents };
  if (isAncestor(repo, commit, baseSha)) return null;
  return { tipo: 'adiante', commit, documentos: documents };
}

function groupByCommit(registry) {
  const groups = new Map();
  for (const [path, { commit }] of registry) {
    groups.set(commit, [...(groups.get(commit) ?? []), path]);
  }
  return groups;
}

/**
 * Entradas do registro cujo commit não existe no checkout do `_base` ou não é ancestral
 * do commit em uso: o `_base` está atrasado em relação ao que o projeto já recebeu.
 */
export function findRegistryIssues(registry, repo, baseSha) {
  return [...groupByCommit(registry)]
    .map(([commit, documents]) =>
      registryIssue(commit, documents, repo, baseSha),
    )
    .filter(Boolean);
}

const MANUAL_FIX = `histórico do _base reescrito (o commit registrado não é mais o mesmo): não há saída automática; em ${REGISTRY_PATH} do projeto, troque o "commit" do documento pelo SHA completo de um commit do _base que contenha o "blob" registrado (o mais antigo de "git log --format=%H --find-object=<blob da entrada> origin/main -- <documento>" serve); apagar a entrada também destrava, mas o registro deixa de valer para o documento: o que o projeto desfez pode voltar e um documento que o projeto removeu pode ser recriado`;

const manualExit = () => `se continuar à frente depois disso: ${MANUAL_FIX}`;

function behindExits(base) {
  if (base.explicitRef) {
    return [
      `--ref-base ${base.ref} é mais antigo que o registro: repetir o comando falha igual; passe uma ref que contenha o commit registrado (por exemplo --ref-base origin/main, depois de "git fetch")`,
    ];
  }
  if (base.writing) {
    return [
      `${base.ref} do checkout do _base está atrás do que o projeto recebeu: rode "git fetch" nele e repita`,
    ];
  }
  return [
    `o relatório compara com o ${base.ref} do checkout do _base, que está atrás do que o projeto recebeu: rode "git fetch" nele e passe --ref-base origin/main (o fetch sozinho não move o ${base.ref})`,
  ];
}

const SHALLOW_EXIT =
  'clone raso do _base: o histórico baixado não contém o commit registrado ou o desliga da ref em uso, e "git fetch" sozinho não resolve; rode "git fetch --unshallow" nele e repita';

function missingExits() {
  return [
    'checkout do _base atrasado: rode "git fetch" nele e repita',
    `se continuar ausente depois do fetch: ${MANUAL_FIX}`,
  ];
}

/** Saída certa para cada causa possível, conforme o tipo do problema e a ref do `_base` em uso. */
export function registryExits(issues, base) {
  const types = new Set(issues.map((issue) => issue.tipo));
  if (isShallow(base.repo)) {
    return types.has('adiante')
      ? [SHALLOW_EXIT, ...behindExits(base), manualExit()]
      : [SHALLOW_EXIT];
  }
  return [
    ...(types.has('ausente') ? missingExits() : []),
    ...(types.has('adiante') ? [...behindExits(base), manualExit()] : []),
  ];
}

export function describeRegistryIssues(issues, base) {
  const reason = {
    ausente: 'não existe no checkout do _base',
    adiante:
      'não é ancestral do commit do _base em uso (o registro está à frente)',
  };
  const lines = issues.map(
    (issue) =>
      `commit ${issue.commit.slice(0, 12)} ${reason[issue.tipo]} (${issue.documentos.length} documento(s))`,
  );
  const exits = registryExits(issues, base).map((exit) => `  - ${exit}`);
  return [
    `${REGISTRY_PATH}: ${lines.join('; ')}.`,
    `Ref do _base em uso: ${base.ref} (${base.sha.slice(0, 12)}). Saída:`,
    ...exits,
  ].join('\n');
}
