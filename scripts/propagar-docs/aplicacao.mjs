import {
  lstatSync,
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

function gitPath(repo, option) {
  const dir = gitText(repo, ['rev-parse', option]).trim();
  return realpathSync(resolve(repo, dir));
}

function realPathOrRefuse(path, description) {
  try {
    return realpathSync(path);
  } catch {
    throw new ApplyRefusedError(`${description} não existe: ${path}`);
  }
}

function assertSameRepository(project, worktree) {
  const projectRoot = realPathOrRefuse(project.caminho, 'Caminho do projeto');
  if (realpathSync(worktree) === projectRoot) {
    throw new ApplyRefusedError(
      `Destino é o checkout principal de ${project.nome}; use uma worktree.`,
    );
  }
  if (
    gitPath(worktree, '--git-common-dir') !==
    gitPath(projectRoot, '--git-common-dir')
  ) {
    throw new ApplyRefusedError(
      `Destino ${worktree} não é uma worktree de ${project.nome}.`,
    );
  }
}

function assertWorktreeRoot(worktree) {
  const top = gitPath(worktree, '--show-toplevel');
  if (top !== realpathSync(worktree)) {
    throw new ApplyRefusedError(
      `Destino não é a raiz da worktree (raiz: ${top}).`,
    );
  }
  if (
    gitPath(worktree, '--git-dir') === gitPath(worktree, '--git-common-dir')
  ) {
    throw new ApplyRefusedError(
      'Destino é o checkout principal, não uma worktree.',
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
  assertWorktreeRoot(worktree);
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

function assertNoSymlinkOnPath(root, path) {
  let current = root;
  for (const segment of path.split('/')) {
    current = join(current, segment);
    if (lstatSync(current, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new ApplyRefusedError(`Link simbólico no caminho de ${path}.`);
    }
  }
}

function assertSafeTarget(root, item) {
  assertWritable(item.caminho);
  assertNoSymlinkOnPath(root, item.caminho);
  const target = join(root, item.caminho);
  if (
    item.acao === ACTION.CREATE &&
    lstatSync(target, { throwIfNoEntry: false })
  ) {
    throw new ApplyRefusedError(
      `${item.caminho} já existe no destino e não será sobrescrito.`,
    );
  }
}

/** Executa o plano na worktree. Não faz commit, push nem PR. */
export function applyPlan(worktree, items) {
  const acting = items.filter(
    (item) => WRITING_ACTIONS.has(item.acao) || item.acao === ACTION.REMOVE,
  );
  acting.forEach((item) => assertSafeTarget(resolve(worktree), item));
  for (const item of acting) {
    if (item.acao === ACTION.REMOVE) remove(worktree, item.caminho);
    else write(worktree, item.caminho, item.content);
  }
  return acting.map((item) => ({ caminho: item.caminho, acao: item.acao }));
}

export function listChangedFiles(worktree) {
  return git(worktree, ['status', '--porcelain', '--untracked-files=all'])
    .toString('utf8')
    .split('\n')
    .filter(Boolean);
}
