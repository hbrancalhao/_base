import {
  mkdirSync,
  readdirSync,
  realpathSync,
  rmSync,
  rmdirSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { ACTION } from './classificacao.mjs';
import { git, gitSucceeds, gitText } from './git.mjs';
import { assertWritable } from './protecao.mjs';

export class ApplyRefusedError extends Error {}

function currentBranch(worktree) {
  try {
    return gitText(worktree, ['symbolic-ref', '--short', '-q', 'HEAD']).trim();
  } catch {
    return '';
  }
}

function commonGitDir(repo) {
  const dir = gitText(repo, ['rev-parse', '--git-common-dir']).trim();
  return realpathSync(resolve(repo, dir));
}

function assertSameRepository(project, worktree) {
  if (realpathSync(worktree) === realpathSync(project.caminho)) {
    throw new ApplyRefusedError(
      `Destino é o checkout principal de ${project.nome}; use uma worktree.`,
    );
  }
  if (commonGitDir(worktree) !== commonGitDir(project.caminho)) {
    throw new ApplyRefusedError(
      `Destino ${worktree} não é uma worktree de ${project.nome}.`,
    );
  }
}

/** Recusa aplicar fora de uma worktree limpa e fora da branch base. */
export function assertApplicable(project, worktree) {
  if (!worktree || !gitSucceeds(worktree, ['rev-parse', '--show-toplevel'])) {
    throw new ApplyRefusedError(
      `Destino inválido: ${worktree ?? '(não informado)'}`,
    );
  }
  assertSameRepository(project, worktree);
  const branch = currentBranch(worktree);
  if (!branch) throw new ApplyRefusedError('Destino sem branch (HEAD solto).');
  if (branch === project.branchBase) {
    throw new ApplyRefusedError(
      `Destino está na branch base "${project.branchBase}".`,
    );
  }
  if (
    gitText(worktree, [
      'status',
      '--porcelain',
      '--untracked-files=all',
    ]).trim() !== ''
  ) {
    throw new ApplyRefusedError(
      'Árvore de trabalho do destino não está limpa.',
    );
  }
}

function write(worktree, path, content) {
  assertWritable(path);
  const file = join(worktree, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

function removeEmptyParents(worktree, path) {
  const root = resolve(worktree);
  let dir = dirname(resolve(root, path));
  while (dir !== root && readdirSync(dir).length === 0) {
    rmdirSync(dir);
    dir = dirname(dir);
  }
}

function remove(worktree, path) {
  assertWritable(path);
  rmSync(join(worktree, path), { force: true });
  removeEmptyParents(worktree, path);
}

const WRITING_ACTIONS = new Set([ACTION.REPLACE, ACTION.MERGE, ACTION.CREATE]);

/** Executa o plano na worktree. Não faz commit, push nem PR. */
export function applyPlan(worktree, items) {
  const applied = [];
  for (const item of items) {
    if (WRITING_ACTIONS.has(item.acao))
      write(worktree, item.caminho, item.content);
    else if (item.acao === ACTION.REMOVE) remove(worktree, item.caminho);
    else continue;
    applied.push({ caminho: item.caminho, acao: item.acao });
  }
  return applied;
}

export function listChangedFiles(worktree) {
  return git(worktree, ['status', '--porcelain', '--untracked-files=all'])
    .toString('utf8')
    .split('\n')
    .filter(Boolean);
}
