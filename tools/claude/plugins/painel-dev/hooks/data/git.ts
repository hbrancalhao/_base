import type { EngineInterface } from 'claude-code';

import type {
  Collected,
  GitChange,
  GitCommit,
  GitSnapshot,
} from '../../types/index';
import { collect, runCommand, runProcess } from './host';

const FETCH_TIMEOUT_MS = 8000;
const PROTECTED_BRANCHES = ['main', 'master', 'develop', 'staging'];
const BASE_CANDIDATES = ['origin/main', 'origin/master', 'origin/develop'];
const MAX_CHANGES = 200;
const COUNTS = /^(\d+)\s+(\d+)$/;
const BRANCH_LINE =
  /^## (?:No commits yet on |Initial commit on )?(.+?)(?:\.\.\.(\S+))?(?: \[.*\])?$/;
const DETACHED = '(detached)';
const GIT = ['git', '-c', 'core.quotePath=false'];

export const isProtectedBranch = (branch: string): boolean =>
  PROTECTED_BRANCHES.includes(branch);

export type ParsedStatus = {
  branch: string;
  upstream: string | null;
  changes: GitChange[];
};

export const parseStatus = (text: string): ParsedStatus => {
  const lines = text.split('\n').filter((line) => line !== '');
  const match = (lines[0] ?? '').match(BRANCH_LINE);
  const rawBranch = match?.[1] ?? DETACHED;
  const branch = rawBranch.startsWith('HEAD (') ? DETACHED : rawBranch;
  const changes = lines
    .filter((line) => !line.startsWith('## '))
    .slice(0, MAX_CHANGES)
    .map((line) => ({ code: line.slice(0, 2), path: line.slice(3) }));
  return { branch, upstream: match?.[2] ?? null, changes };
};

export const parseCounts = (
  text: string | null,
): Pick<GitSnapshot, 'ahead' | 'behind'> => {
  const match = text?.trim().match(COUNTS);
  return match
    ? { ahead: Number(match[1]), behind: Number(match[2]) }
    : { ahead: null, behind: null };
};

export const parseCommit = (line: string): GitCommit | null => {
  const trimmed = line.trim();
  const space = trimmed.indexOf(' ');
  if (trimmed === '') return null;
  return space === -1
    ? { hash: trimmed, subject: '' }
    : { hash: trimmed.slice(0, space), subject: trimmed.slice(space + 1) };
};

export const parseLog = (text: string | null): GitCommit[] =>
  (text ?? '')
    .split('\n')
    .map(parseCommit)
    .filter((commit): commit is GitCommit => commit !== null);

async function refExists($: EngineInterface, ref: string): Promise<boolean> {
  const sha = await runCommand($, [...GIT, 'rev-parse', '--verify', '-q', ref]);
  return (sha?.trim() ?? '') !== '';
}

/**
 * Remote branch the work is compared against: `origin/HEAD` when the clone
 * knows it, else the first of main, master or develop that exists on origin.
 */
export async function baseRef($: EngineInterface): Promise<string | null> {
  const head = await runCommand($, [
    ...GIT,
    'symbolic-ref',
    '--short',
    '-q',
    'refs/remotes/origin/HEAD',
  ]);
  const known = head?.trim() ?? '';
  if (known !== '') return known;
  for (const candidate of BASE_CANDIDATES)
    if (await refExists($, candidate)) return candidate;
  return null;
}

async function gather($: EngineInterface): Promise<GitSnapshot> {
  const base = await baseRef($);
  const [status, counts, log, last] = await Promise.all([
    runCommand($, [...GIT, 'status', '--porcelain=v1', '-b']),
    base === null
      ? Promise.resolve(null)
      : runCommand($, [
          ...GIT,
          'rev-list',
          '--left-right',
          '--count',
          `HEAD...${base}`,
        ]),
    base === null
      ? Promise.resolve(null)
      : runCommand($, [...GIT, 'log', '--oneline', `${base}..HEAD`, '-10']),
    runCommand($, [...GIT, 'log', '-1', '--format=%h %s']),
  ]);
  if (status === null) throw new Error('git indisponível');
  const parsed = parseStatus(status);
  return {
    ...parsed,
    base,
    ...parseCounts(counts),
    isProtected: isProtectedBranch(parsed.branch),
    commitsAhead: parseLog(log),
    lastCommit: parseLog(last)[0] ?? null,
  };
}

/**
 * Updates the base branch without prompting for credentials, so the ahead and
 * behind counts compare against the remote. Failure keeps the local ref.
 */
export async function fetchOrigin($: EngineInterface): Promise<void> {
  const base = await baseRef($);
  if (base === null) return;
  await runProcess(
    $,
    [
      ...GIT,
      '-c',
      'core.askPass=true',
      'fetch',
      '--quiet',
      '--no-tags',
      'origin',
      base.replace(/^origin\//, ''),
    ],
    { timeoutMs: FETCH_TIMEOUT_MS },
  );
}

export function collectGit(
  $: EngineInterface,
): Promise<Collected<GitSnapshot>> {
  return collect($, () => gather($));
}
