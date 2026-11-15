import type { EngineInterface } from 'claude-code';

import type { GitStatus } from '../types/index';

const GIT_TIMEOUT_MS = 2000;

async function git(
  $: EngineInterface,
  args: readonly string[],
): Promise<string | null> {
  try {
    const run = await $.process.run(['git', ...args], {
      timeoutMs: GIT_TIMEOUT_MS,
    });
    return run.exitCode === 0 ? run.stdout.trim() : null;
  } catch {
    return null;
  }
}

const countLines = (text: string): number =>
  text.split('\n').filter((line) => line.trim() !== '').length;

const toCount = (text: string | null): number =>
  Number.parseInt(text ?? '', 10) || 0;

/**
 * Local-only git reading (no fetch, no network): `null` outside a work tree.
 */
export async function readGitStatus(
  $: EngineInterface,
): Promise<GitStatus | null> {
  const [conflicts, behind, upstream] = await Promise.all([
    git($, ['diff', '--name-only', '--diff-filter=U']),
    git($, ['rev-list', '--count', 'HEAD..@{upstream}']),
    git($, ['rev-parse', '--abbrev-ref', '@{upstream}']),
  ]);
  if (conflicts === null) return null;
  return {
    conflicts: countLines(conflicts),
    behind: toCount(behind),
    upstream: upstream || null,
  };
}
