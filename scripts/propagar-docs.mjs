#!/usr/bin/env node
// Leva a documentação do `_base` aos projetos sem apagar o que é do projeto.
// Uso: node scripts/propagar-docs.mjs [--projeto <nome>] [--aplicar --destino <worktree>] [--json]
import { realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import {
  ApplyRefusedError,
  applyPlan,
  assertApplicable,
  registerDocuments,
} from './propagar-docs/aplicacao.mjs';
import {
  buildProjectFilters,
  buildScope,
  ConfigError,
  LOCAL_CONFIG_NAME,
  loadConfig,
} from './propagar-docs/config.mjs';
import {
  git,
  GitError,
  isAncestor,
  readTree,
  resolveCommit,
} from './propagar-docs/git.mjs';
import { UnsafePathError } from './propagar-docs/caminhos.mjs';
import { indexHistory } from './propagar-docs/historico.mjs';
import { planProject } from './propagar-docs/classificacao.mjs';
import {
  describeRegistryIssues,
  registryExits,
  findRegistryIssues,
  readRegistryAt,
} from './propagar-docs/registro.mjs';
import { formatProject, summarizeProject } from './propagar-docs/relatorio.mjs';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_CONFIG = join(SCRIPT_DIR, LOCAL_CONFIG_NAME);
const APPLY_BASE_REF = 'origin/main';

const HELP = `Uso: node scripts/propagar-docs.mjs [opções]

  --projeto <nome>     Só este projeto (padrão: todos da configuração)
  --aplicar            Grava na worktree de --destino (sem isso, só relata)
  --destino <caminho>  Worktree do projeto onde aplicar (obrigatório com --aplicar e --registrar)
  --registrar <doc>    Registra a versão atual do _base para um documento com conflito resolvido
                       à mão (repetível; exige --projeto e --destino)
  --json               Relatório em JSON
  --fetch              Roda "git fetch origin" no projeto antes de comparar (só relatório)
  --ref <ref>          Ref do projeto a comparar (padrão: refRemota; não vale com --aplicar)
  --limite <0-1>       Semelhança mínima para tratar uma cópia como derivada do _base
  --config <arquivo>   Configuração (padrão: scripts/propagar-docs.config.local.json)
  --base <caminho>     Repositório do _base (padrão: o deste script)
  --ref-base <ref>     Ref do _base com os documentos (padrão: HEAD; com --aplicar, origin/main
                       e só commits que ela contém)
`;

const OPTIONS = {
  projeto: { type: 'string' },
  aplicar: { type: 'boolean' },
  destino: { type: 'string' },
  json: { type: 'boolean' },
  fetch: { type: 'boolean' },
  ref: { type: 'string' },
  registrar: { type: 'string', multiple: true },
  limite: { type: 'string' },
  config: { type: 'string' },
  base: { type: 'string' },
  'ref-base': { type: 'string' },
  ajuda: { type: 'boolean' },
};

class UsageError extends Error {}

function parseOptions(argv) {
  try {
    return parseArgs({ args: argv, options: OPTIONS, allowPositionals: false })
      .values;
  } catch (error) {
    throw new UsageError(error.message);
  }
}

function selectProjects(config, name) {
  if (!name) return config.projects;
  const selected = config.projects.filter((project) => project.nome === name);
  if (selected.length === 0)
    throw new UsageError(`Projeto "${name}" não está na configuração.`);
  return selected;
}

function assertApplyOptions(options) {
  const writing = options.aplicar || options.registrar;
  if (!writing) return;
  if (options.aplicar && options.registrar) {
    throw new UsageError('Use --aplicar ou --registrar, não os dois.');
  }
  if (!options.projeto || !options.destino) {
    throw new UsageError(
      '--aplicar e --registrar exigem --projeto e --destino (caminho da worktree).',
    );
  }
  if (options.ref !== undefined) {
    throw new UsageError('--ref não vale com --aplicar nem com --registrar.');
  }
}

function resolveSource(project, options) {
  if (options.aplicar) return { repo: resolve(options.destino), ref: 'HEAD' };
  if (options.fetch) git(project.caminho, ['fetch', '--quiet', 'origin']);
  return { repo: project.caminho, ref: options.ref ?? project.refRemota };
}

function checkRegistryOrder(registry, base, options) {
  const issues = findRegistryIssues(registry, base.repo, base.sha);
  if (issues.length > 0 && options.aplicar) {
    throw new ApplyRefusedError(describeRegistryIssues(issues, base));
  }
  return issues;
}

function processProject({ project, options, base, scope, config, threshold }) {
  if (options.aplicar) assertApplicable(project, resolve(options.destino));
  const source = resolveSource(project, options);
  const refSha = resolveCommit(source.repo, source.ref);
  const tree = readTree(source.repo, refSha, config.roots);
  const registry = readRegistryAt(source.repo, refSha);
  const warnings = checkRegistryOrder(registry, base, options);
  const plan = planProject({
    base,
    project: { repo: source.repo, ref: refSha, tree, registry },
    filters: buildProjectFilters(project, config.groups),
    isInScope: scope,
    threshold,
    substitutes: config.substitutes,
  });
  const applied = options.aplicar
    ? applyPlan(source.repo, plan.items, plan.registry)
    : undefined;
  const mode = options.aplicar ? 'aplicado' : 'relatório';
  return summarizeProject({
    project,
    ref: source.ref,
    refSha,
    mode,
    plan,
    applied,
    warnings,
    warningExits: warnings.length > 0 ? registryExits(warnings, base) : [],
  });
}

function registerProject({ project, options, base, config }) {
  const worktree = resolve(options.destino);
  assertApplicable(project, worktree);
  const filters = buildProjectFilters(project, config.groups);
  const applied = registerDocuments(worktree, options.registrar, base, filters);
  return { nome: project.nome, modo: 'registro', aplicados: applied };
}

function parseThreshold(options, config) {
  if (options.limite === undefined) return config.similarityThreshold;
  const value = Number(options.limite);
  if (!/^\s*\d*\.?\d+\s*$/.test(options.limite) || value > 1) {
    throw new UsageError('--limite deve ser um número entre 0 e 1.');
  }
  return value;
}

function chooseBaseRef(repo, options) {
  const writing = options.aplicar || options.registrar;
  if (!writing) return { ref: options['ref-base'] ?? 'HEAD', sha: null };
  const official = resolveOfficialBase(repo);
  const ref = options['ref-base'] ?? APPLY_BASE_REF;
  const sha = resolveCommit(repo, ref);
  if (sha !== official && !isAncestor(repo, sha, official)) {
    throw new ApplyRefusedError(
      `O commit ${sha.slice(0, 8)} do _base não está em ${APPLY_BASE_REF}; só se aplica o que já foi integrado.`,
    );
  }
  return { ref, sha };
}

function resolveOfficialBase(repo) {
  try {
    return resolveCommit(repo, APPLY_BASE_REF);
  } catch {
    throw new ApplyRefusedError(
      `O _base não tem ${APPLY_BASE_REF}; rode "git fetch" nele antes de aplicar.`,
    );
  }
}

function loadBase(options, config) {
  const repo = realpathSync(
    options.base ? resolve(options.base) : resolve(SCRIPT_DIR, '..'),
  );
  const chosen = chooseBaseRef(repo, options);
  const sha = chosen.sha ?? resolveCommit(repo, chosen.ref);
  const isInScope = buildScope(config);
  const history = indexHistory({
    repo,
    ref: sha,
    roots: config.roots,
    isInScope,
  });
  const explicitRef = options['ref-base'] !== undefined;
  const writing = Boolean(options.aplicar || options.registrar);
  return {
    repo,
    ref: chosen.ref,
    sha,
    explicitRef,
    writing,
    isInScope,
    ...history,
  };
}

function runProject(context, project) {
  const { options } = context;
  try {
    if (options.registrar) return registerProject({ project, ...context });
    return processProject({ project, ...context });
  } catch (error) {
    if (options.aplicar || options.registrar || !(error instanceof GitError)) {
      throw error;
    }
    return { nome: project.nome, erro: error.message };
  }
}

function runProjects(options, config) {
  const base = loadBase(options, config);
  const threshold = parseThreshold(options, config);
  const context = { options, base, scope: base.isInScope, config, threshold };
  const reports = selectProjects(config, options.projeto).map((project) =>
    runProject(context, project),
  );
  return {
    base: { ref: base.ref, sha: base.sha },
    limiteDeSemelhanca: threshold,
    projetos: reports,
  };
}

function formatSection(report) {
  if (report.erro) return `${report.nome}: ERRO ${report.erro}`;
  if (report.modo === 'registro') {
    const lines = report.aplicados.map(
      (item) => `  - ${item.acao} ${item.caminho}`,
    );
    return [`${report.nome} (registro)`, ...lines].join('\n');
  }
  return formatProject(report);
}

function render(result, asJson) {
  if (asJson) return `${JSON.stringify(result, null, 2)}\n`;
  const sections = result.projetos.map((report) => formatSection(report));
  const header = `_base @ ${result.base.sha.slice(0, 8)} | limite de semelhança ${result.limiteDeSemelhanca}`;
  return `${[header, ...sections].join('\n\n')}\n`;
}

/** Executa a CLI e devolve o código de saída. */
export function main(
  argv,
  io = { stdout: process.stdout, stderr: process.stderr },
) {
  try {
    const options = parseOptions(argv);
    if (options.ajuda) {
      io.stdout.write(HELP);
      return 0;
    }
    assertApplyOptions(options);
    const result = runProjects(
      options,
      loadConfig(options.config ?? DEFAULT_CONFIG),
    );
    io.stdout.write(render(result, options.json));
    return result.projetos.some((report) => report.erro) ? 1 : 0;
  } catch (error) {
    if (
      !(
        error instanceof UsageError ||
        error instanceof ConfigError ||
        error instanceof ApplyRefusedError ||
        error instanceof UnsafePathError ||
        error instanceof GitError
      )
    )
      throw error;
    io.stderr.write(`Erro: ${error.message}\n`);
    return error instanceof UsageError ? 64 : 2;
  }
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  process.exitCode = main(process.argv.slice(2));
}
