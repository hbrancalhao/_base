import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { globMatcher } from './texto.mjs';

export const DEFAULT_SIMILARITY_THRESHOLD = 0.6;

export class ConfigError extends Error {}

function expandHome(path) {
  return path.startsWith('~/') ? join(homedir(), path.slice(2)) : path;
}

function assertGroups(names, groups, owner) {
  for (const name of names) {
    if (!groups[name])
      throw new ConfigError(`Grupo desconhecido "${name}" em ${owner}`);
  }
}

function normalizeProject(raw, groups) {
  for (const field of ['nome', 'caminho', 'refRemota', 'branchBase']) {
    if (!raw[field])
      throw new ConfigError(`Projeto sem "${field}": ${JSON.stringify(raw)}`);
  }
  const project = {
    incluir: ['tudo'],
    excluir: [],
    criar: [],
    ...raw,
    caminho: expandHome(raw.caminho),
  };
  for (const field of ['incluir', 'excluir', 'criar']) {
    assertGroups(project[field], groups, `${project.nome}.${field}`);
  }
  return project;
}

export function parseConfig(raw) {
  const groups = raw.grupos ?? {};
  assertGroups(['tudo'], groups, 'grupos');
  return {
    roots: raw.raizes ?? ['.agent'],
    scope: raw.escopo ?? ['.agent/**'],
    outOfScope: raw.foraDoEscopo ?? [],
    groups,
    similarityThreshold: raw.limiteDeSemelhanca ?? DEFAULT_SIMILARITY_THRESHOLD,
    projects: (raw.projetos ?? []).map((project) =>
      normalizeProject(project, groups),
    ),
  };
}

export function loadConfig(file) {
  try {
    return parseConfig(JSON.parse(readFileSync(file, 'utf8')));
  } catch (error) {
    if (error instanceof ConfigError) throw error;
    throw new ConfigError(`Configuração inválida em ${file}: ${error.message}`);
  }
}

function matchesAnyGroup(names, groups) {
  const matcher = globMatcher(names.flatMap((name) => groups[name]));
  return (path) => matcher(path);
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
