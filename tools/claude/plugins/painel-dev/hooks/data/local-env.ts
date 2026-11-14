import type { EngineInterface } from 'claude-code';

import type {
  Collected,
  ComposeSnapshot,
  LocalEnvSnapshot,
  PackageManager,
} from '../../types/index';
import { collect, readText, repoRoot, runCommand } from './host';

const DOCKER_TIMEOUT_MS = 4000;
const QA_SCRIPTS: readonly string[] = [
  'lint',
  'typecheck',
  'test',
  'build',
  'e2e',
  'dev',
  'start',
];
const LOCKFILES: readonly [string, PackageManager][] = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['yarn.lock', 'yarn'],
  ['package-lock.json', 'npm'],
];
const COMPOSE_FILES: readonly string[] = [
  'compose.yaml',
  'compose.yml',
  'docker-compose.yml',
  'docker-compose.yaml',
];
const MANAGERS: readonly PackageManager[] = ['pnpm', 'npm', 'yarn', 'bun'];

type Dict = Record<string, unknown>;

const isDict = (value: unknown): value is Dict =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function exists($: EngineInterface, path: string): Promise<boolean> {
  return $.fs.exists(path).catch(() => false);
}

/**
 * Package manager named by `packageManager` in package.json (`pnpm@9.1.0`),
 * or `null` when the field is absent or names another tool.
 */
export const managerFromField = (pkg: Dict | null): PackageManager | null => {
  const field =
    typeof pkg?.packageManager === 'string' ? pkg.packageManager : '';
  const name = field.split('@')[0] ?? '';
  return MANAGERS.find((manager) => manager === name) ?? null;
};

/**
 * QA scripts package.json declares, in pipeline order.
 */
export const scriptsOf = (pkg: Dict | null): string[] => {
  const scripts = isDict(pkg?.scripts) ? pkg.scripts : {};
  return QA_SCRIPTS.filter((name) => typeof scripts[name] === 'string');
};

const parsePackage = (content: string | null): Dict | null => {
  try {
    const data = JSON.parse(content ?? '') as unknown;
    return isDict(data) ? data : null;
  } catch {
    return null;
  }
};

async function managerOf(
  $: EngineInterface,
  root: string,
  pkg: Dict | null,
): Promise<PackageManager | null> {
  const declared = managerFromField(pkg);
  if (declared !== null) return declared;
  for (const [file, manager] of LOCKFILES)
    if (await exists($, `${root}/${file}`)) return manager;
  return pkg === null ? null : 'npm';
}

async function composeFileOf(
  $: EngineInterface,
  root: string,
): Promise<string | null> {
  for (const file of COMPOSE_FILES)
    if (await exists($, `${root}/${file}`)) return file;
  return null;
}

async function composeOf(
  $: EngineInterface,
  root: string,
): Promise<ComposeSnapshot | null> {
  const file = await composeFileOf($, root);
  if (file === null) return null;
  const listed = await runCommand(
    $,
    ['docker', 'compose', '-f', file, 'ps', '-q', '--status', 'running'],
    { timeoutMs: DOCKER_TIMEOUT_MS, cwd: root },
  );
  if (listed === null) return { file, state: 'unknown', running: 0 };
  const running = listed
    .split('\n')
    .filter((line) => line.trim() !== '').length;
  return { file, state: running > 0 ? 'up' : 'down', running };
}

async function gather($: EngineInterface): Promise<LocalEnvSnapshot> {
  const root = await repoRoot($);
  const pkg = parsePackage(await readText($, `${root}/package.json`));
  const [manager, isNx, compose] = await Promise.all([
    managerOf($, root, pkg),
    exists($, `${root}/nx.json`),
    composeOf($, root),
  ]);
  return { manager, isNx, scripts: scriptsOf(pkg), compose };
}

export function collectLocalEnv(
  $: EngineInterface,
): Promise<Collected<LocalEnvSnapshot>> {
  return collect($, () => gather($));
}
