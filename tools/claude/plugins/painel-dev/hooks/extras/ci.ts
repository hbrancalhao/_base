import type { CiMark, PrSnapshot } from '../../types/index';

/**
 * Toast for a CI transition seen between two polls of the same PR, or null
 * when nothing changed or the PR is another one. Failure is announced from any
 * previous state; green only after pending.
 */
export const ciToast = (
  previous: CiMark | null,
  pr: PrSnapshot | null,
): string | null => {
  if (pr === null || previous === null) return null;
  if (previous.number !== pr.number || previous.ci === pr.ci) return null;
  if (pr.ci === 'fail') {
    const failed = pr.checks.find((check) => check.status === 'fail');
    return `✖ CI falhou no PR #${pr.number}: ${failed?.name ?? 'check'}`;
  }
  return pr.ci === 'pass' && previous.ci === 'pending'
    ? `✔ CI verde no PR #${pr.number}`
    : null;
};
