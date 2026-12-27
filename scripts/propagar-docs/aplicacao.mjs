import {
  accessSync,
  chmodSync,
  constants,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  realpathSync,
  rmSync,
  rmdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { assertSafePath, resolveInside } from './caminhos.mjs';
import { ACTION } from './classificacao.mjs';
import { gitSucceeds, gitText } from './git.mjs';
import { assertWritable, isProtected } from './protecao.mjs';
import {
  REGISTRY_PATH,
  copyRegistry,
  describeRegistryIssues,
  findRegistryIssues,
  readRegistryFile,
  registryChanged,
  serializeRegistry,
} from './registro.mjs';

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
  if (project.branchesProtegidas.includes(branch)) {
    throw new ApplyRefusedError(
      `Destino está na branch protegida "${branch}" (protegidas: ${project.branchesProtegidas.join(', ')}).`,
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

function write(worktree, path, content, mode) {
  assertWritable(path);
  const file = resolveInside(worktree, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
  if (mode === '100755') chmodSync(file, 0o755);
}

function removeEmptyParents(worktree, path) {
  const root = resolve(worktree);
  let dir = dirname(resolveInside(root, path));
  while (dir !== root && readdirSync(dir).length === 0) {
    rmdirSync(dir);
    dir = dirname(dir);
  }
}

function remove(worktree, path) {
  assertWritable(path);
  rmSync(resolveInside(worktree, path), { force: true });
  removeEmptyParents(worktree, path);
}

const WRITING_ACTIONS = new Set([ACTION.REPLACE, ACTION.MERGE, ACTION.CREATE]);

function assertNoSymlinkOnPath(root, path) {
  assertSafePath(path, 'destino');
  let current = root;
  for (const segment of path.split('/')) {
    current = join(current, segment);
    if (lstatSync(current, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new ApplyRefusedError(`Link simbólico no caminho de ${path}.`);
    }
  }
}

function assertPermission(target) {
  let existing = target;
  while (!lstatSync(existing, { throwIfNoEntry: false })) {
    existing = dirname(existing);
  }
  try {
    accessSync(existing, constants.W_OK);
  } catch {
    throw new ApplyRefusedError(`Sem permissão de escrita em ${target}.`);
  }
}

function assertSafeTarget(root, item) {
  assertWritable(item.caminho);
  assertNoSymlinkOnPath(root, item.caminho);
  assertPermission(resolveInside(root, item.caminho));
  const target = resolveInside(root, item.caminho);
  if (
    item.acao === ACTION.CREATE &&
    lstatSync(target, { throwIfNoEntry: false })
  ) {
    throw new ApplyRefusedError(
      `${item.caminho} já existe no destino e não será sobrescrito.`,
    );
  }
}

function assertRegistryTarget(worktree, registry) {
  if (!registry || !registryChanged(registry.antes, registry.depois)) return;
  const root = resolve(worktree);
  assertNoSymlinkOnPath(root, REGISTRY_PATH);
  assertPermission(resolveInside(root, REGISTRY_PATH));
}

function writeRegistry(worktree, registry) {
  if (!registryChanged(registry.antes, registry.depois)) return [];
  const file = resolveInside(worktree, REGISTRY_PATH);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, serializeRegistry(registry.depois));
  return [{ caminho: REGISTRY_PATH, acao: 'registrar' }];
}

/** Executa o plano na worktree e grava o registro. Não faz commit, push nem PR. */
export function applyPlan(worktree, items, registry) {
  const acting = items.filter(
    (item) => WRITING_ACTIONS.has(item.acao) || item.acao === ACTION.REMOVE,
  );
  acting.forEach((item) => assertSafeTarget(resolve(worktree), item));
  assertRegistryTarget(worktree, registry);
  for (const item of acting) {
    if (item.acao === ACTION.REMOVE) remove(worktree, item.caminho);
    else write(worktree, item.caminho, item.content, item.mode);
  }
  const applied = acting.map((item) => ({
    caminho: item.caminho,
    acao: item.acao,
  }));
  return registry
    ? [...applied, ...writeRegistry(worktree, registry)]
    : applied;
}

const CONFLICT_MARKER = /^(?:<{7}|>{7})(?: |$)/m;

function assertRegistrable(worktree, path, base, filters) {
  assertSafePath(path, 'linha de comando');
  if (!base.headTree.has(path) || !base.isInScope(path)) {
    throw new ApplyRefusedError(`${path} não é um documento do _base.`);
  }
  if (!filters.receives(path)) {
    throw new ApplyRefusedError(
      `${path} está em grupo que o projeto não recebe.`,
    );
  }
  assertNoSymlinkOnPath(resolve(worktree), path);
  if (isProtected(path)) throw new ApplyRefusedError(`${path} é protegido.`);
  const file = resolveInside(worktree, path);
  if (!existsSync(file))
    throw new ApplyRefusedError(`${path} não existe no destino.`);
  const text = readFileSync(file, 'utf8');
  if (CONFLICT_MARKER.test(text)) {
    throw new ApplyRefusedError(`${path} ainda tem marcador de conflito.`);
  }
}

/** Grava no registro a versão atual do `_base` para documentos cujo conflito foi resolvido à mão. */
export function registerDocuments(worktree, paths, base, filters) {
  const normalized = paths.map((path) =>
    path.split('\\').join('/').replace(/^\.\//, ''),
  );
  normalized.forEach((path) =>
    assertRegistrable(worktree, path, base, filters),
  );
  const before = readRegistryFile(join(worktree, REGISTRY_PATH));
  const issues = findRegistryIssues(before, base.repo, base.sha);
  if (issues.length > 0) {
    throw new ApplyRefusedError(describeRegistryIssues(issues, base));
  }
  const after = copyRegistry(before);
  for (const path of normalized) {
    after.set(path, { blob: base.headTree.get(path).blob, commit: base.sha });
  }
  const registry = { antes: before, depois: after };
  assertRegistryTarget(worktree, registry);
  return writeRegistry(worktree, registry);
}
