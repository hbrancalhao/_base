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
} from './propagar-docs/aplicacao.mjs';
import {
  buildProjectFilters,
  buildScope,
  ConfigError,
  loadConfig,
} from './propagar-docs/config.mjs';
import {
  git,
  GitError,
  readTree,
  resolveCommit,
} from './propagar-docs/git.mjs';
import { indexHistory } from './propagar-docs/historico.mjs';
import { planProject } from './propagar-docs/classificacao.mjs';
import { formatProject, summarizeProject } from './propagar-docs/relatorio.mjs';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const DEFAULT_CONFIG = join(SCRIPT_DIR, 'propagar-docs.config.json');

const HELP = `Uso: node scripts/propagar-docs.mjs [opções]

  --projeto <nome>     Só este projeto (padrão: todos da configuração)
  --aplicar            Grava na worktree de --destino (sem isso, só relata)
  --destino <caminho>  Worktree do projeto onde aplicar (obrigatório com --aplicar)
  --json               Relatório em JSON
  --fetch              Roda "git fetch origin" no projeto antes de comparar (só relatório)
  --ref <ref>          Ref do projeto a comparar (padrão: refRemota da configuração)
  --limite <0-1>       Semelhança mínima para tratar uma cópia como derivada do _base
  --config <arquivo>   Configuração (padrão: scripts/propagar-docs.config.json)
  --base <caminho>     Repositório do _base (padrão: o deste script)
  --ref-base <ref>     Ref do _base com os documentos (padrão: HEAD)
`;

const OPTIONS = {
  projeto: { type: 'string' },
  aplicar: { type: 'boolean' },
  destino: { type: 'string' },
  json: { type: 'boolean' },
  fetch: { type: 'boolean' },
  ref: { type: 'string' },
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
  if (!options.aplicar) return;
  if (!options.projeto || !options.destino) {
    throw new UsageError(
      '--aplicar exige --projeto e --destino (caminho da worktree).',
    );
  }
}

function resolveSource(project, options) {
  if (options.aplicar) return { repo: resolve(options.destino), ref: 'HEAD' };
  if (options.fetch) git(project.caminho, ['fetch', '--quiet', 'origin']);
  return { repo: project.caminho, ref: options.ref ?? project.refRemota };
}

function processProject({ project, options, base, scope, config, threshold }) {
  if (options.aplicar) assertApplicable(project, resolve(options.destino));
  const source = resolveSource(project, options);
  const refSha = resolveCommit(source.repo, source.ref);
  const tree = readTree(source.repo, refSha, config.roots);
  const items = planProject({
    base,
    project: { repo: source.repo, ref: refSha, tree },
    filters: buildProjectFilters(project, config.groups),
    isInScope: scope,
    threshold,
  });
  const applied = options.aplicar ? applyPlan(source.repo, items) : undefined;
  const mode = options.aplicar ? 'aplicado' : 'relatório';
  return summarizeProject({
    project,
    ref: source.ref,
    refSha,
    mode,
    items,
    applied,
  });
}

function parseThreshold(options, config) {
  if (options.limite === undefined) return config.similarityThreshold;
  const value = Number(options.limite);
  if (!(value >= 0 && value <= 1))
    throw new UsageError('--limite deve estar entre 0 e 1.');
  return value;
}

function loadBase(options, config) {
  const repo = realpathSync(
    options.base ? resolve(options.base) : resolve(SCRIPT_DIR, '..'),
  );
  const ref = options['ref-base'] ?? 'HEAD';
  const sha = resolveCommit(repo, ref);
  const history = indexHistory({
    repo,
    ref: sha,
    roots: config.roots,
    isInScope: buildScope(config),
  });
  return { repo, ref, sha, ...history };
}

function runProjects(options, config) {
  const base = loadBase(options, config);
  const threshold = parseThreshold(options, config);
  const scope = buildScope(config);
  const reports = selectProjects(config, options.projeto).map((project) => {
    try {
      return processProject({
        project,
        options,
        base,
        scope,
        config,
        threshold,
      });
    } catch (error) {
      if (options.aplicar || !(error instanceof GitError)) throw error;
      return { nome: project.nome, erro: error.message };
    }
  });
  return {
    base: { ref: base.ref, sha: base.sha },
    limiteDeSemelhanca: threshold,
    projetos: reports,
  };
}

function render(result, asJson) {
  if (asJson) return `${JSON.stringify(result, null, 2)}\n`;
  const sections = result.projetos.map((report) =>
    report.erro ? `${report.nome}: ERRO ${report.erro}` : formatProject(report),
  );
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
