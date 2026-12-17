import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { unsafePathReason } from './caminhos.mjs';
import { globMatcher } from './texto.mjs';

export const DEFAULT_SIMILARITY_THRESHOLD = 0.6;
export const LOCAL_CONFIG_NAME = 'propagar-docs.config.local.json';
export const EXAMPLE_CONFIG_NAME = 'propagar-docs.config.example.json';

export class ConfigError extends Error {}

function expandHome(path) {
  return path.startsWith('~/') ? join(homedir(), path.slice(2)) : path;
}

function assertGroups(names, groups, owner) {
  for (const name of names) {
    if (!groups[name]) {
      throw new ConfigError(`Grupo desconhecido "${name}" em ${owner}`);
    }
  }
}

function protectedBranches(raw) {
  const list =
    raw.branchesProtegidas ?? (raw.branchBase ? [raw.branchBase] : []);
  if (!Array.isArray(list) || list.length === 0) {
    throw new ConfigError(
      `Projeto "${raw.nome}" precisa de "branchesProtegidas" (lista de branches).`,
    );
  }
  return list;
}

function normalizeProject(raw, groups) {
  for (const field of ['nome', 'caminho', 'refRemota']) {
    if (!raw[field]) {
      throw new ConfigError(`Projeto sem "${field}": ${JSON.stringify(raw)}`);
    }
  }
  const project = {
    incluir: ['tudo'],
    excluir: [],
    criar: [],
    ...raw,
    caminho: expandHome(raw.caminho),
    branchesProtegidas: protectedBranches(raw),
  };
  for (const field of ['incluir', 'excluir', 'criar']) {
    assertGroups(project[field], groups, `${project.nome}.${field}`);
  }
  return project;
}

function assertSafeEntries(entries, owner) {
  for (const entry of entries) {
    const reason = unsafePathReason(entry);
    if (reason) {
      throw new ConfigError(`${owner}: ${JSON.stringify(entry)} — ${reason}.`);
    }
  }
}

function assertSafeConfig(raw) {
  assertSafeEntries(raw.raizes ?? [], 'raizes');
  assertSafeEntries(raw.escopo ?? [], 'escopo');
  assertSafeEntries(raw.foraDoEscopo ?? [], 'foraDoEscopo');
  for (const [name, globs] of Object.entries(raw.grupos ?? {})) {
    assertSafeEntries(globs, `grupos.${name}`);
  }
  for (const [old, next] of Object.entries(raw.substituicoes ?? {})) {
    assertSafeEntries([old, ...next], 'substituicoes');
  }
}

export function parseConfig(raw) {
  assertSafeConfig(raw);
  const groups = raw.grupos ?? {};
  assertGroups(['tudo'], groups, 'grupos');
  return {
    roots: raw.raizes ?? ['.agent'],
    scope: raw.escopo ?? ['.agent/**'],
    outOfScope: raw.foraDoEscopo ?? [],
    groups,
    substitutes: raw.substituicoes ?? {},
    similarityThreshold: raw.limiteDeSemelhanca ?? DEFAULT_SIMILARITY_THRESHOLD,
    projects: (raw.projetos ?? []).map((project) =>
      normalizeProject(project, groups),
    ),
  };
}

export function missingConfigMessage(file) {
  return [
    `Configuração não encontrada: ${file}`,
    `Copie scripts/${EXAMPLE_CONFIG_NAME} para scripts/${LOCAL_CONFIG_NAME} (ignorado pelo Git) e ajuste`,
    'os projetos, ou passe outro arquivo com --config.',
  ].join('\n');
}

export function loadConfig(file) {
  if (!existsSync(file)) throw new ConfigError(missingConfigMessage(file));
  try {
    return parseConfig(JSON.parse(readFileSync(file, 'utf8')));
  } catch (error) {
    if (error instanceof ConfigError) throw error;
    throw new ConfigError(`Configuração inválida em ${file}: ${error.message}`);
  }
}

function matchesAnyGroup(names, groups) {
  return globMatcher(names.flatMap((name) => groups[name]));
}

export function buildScope(config) {
  const inside = globMatcher(config.scope);
  const outside = globMatcher(config.outOfScope);
  return (path) => inside(path) && !outside(path);
}

export function buildProjectFilters(project, groups) {
  const included = matchesAnyGroup(project.incluir, groups);
  const excluded = matchesAnyGroup(project.excluir, groups);
  const created = matchesAnyGroup(project.criar, groups);
  return {
    receives: (path) => included(path) && !excluded(path),
    creates: (path) => created(path),
  };
}
