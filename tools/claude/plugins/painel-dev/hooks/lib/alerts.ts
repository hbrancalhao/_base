import type { GitSnapshot, PrSnapshot } from '../../types/index';

export const CONTEXT_LIMIT_PERCENT = 85;

export type Alert = { level: 'error' | 'warning'; text: string; short: string };

export const branchAlert = (git: GitSnapshot | null): string | null =>
  git?.isProtected
    ? `você está em ${git.branch} — crie uma branch feature/, fix/ ou chore/`
    : null;

export const contextAlert = (percent: number | null): string | null =>
  percent !== null && percent > CONTEXT_LIMIT_PERCENT
    ? `contexto em ${percent}% — considere /compact ou uma sessão nova`
    : null;

const staleTreeAlert = (git: GitSnapshot | null): Alert | null =>
  git && git.changes.length > 0 && (git.behind ?? 0) > 0
    ? {
        level: 'warning',
        text: `árvore com alterações e ${git.behind} commit(s) atrás de ${git.base ?? 'base'}`,
        short: 'atrás da base',
      }
    : null;

const ciAlert = (pr: PrSnapshot | null): Alert | null =>
  pr?.ci === 'fail'
    ? {
        level: 'error',
        text: `CI falhando no PR #${pr.number}`,
        short: 'CI falhando',
      }
    : null;

const conflictAlert = (pr: PrSnapshot | null): Alert | null =>
  pr?.mergeable === 'CONFLICTING'
    ? {
        level: 'warning',
        text: `PR #${pr.number} com conflito de merge`,
        short: 'conflito',
      }
    : null;

/**
 * Alerts for the overview card: protected branch, dirty and behind tree,
 * failing CI, conflicting PR and heavy context. Empty means "Tudo certo".
 */
export const panelAlerts = (
  git: GitSnapshot | null,
  pr: PrSnapshot | null,
  contextPercent: number | null,
): Alert[] => {
  const branch = branchAlert(git);
  const context = contextAlert(contextPercent);
  return [
    branch
      ? { level: 'error' as const, text: branch, short: 'branch protegida' }
      : null,
    staleTreeAlert(git),
    ciAlert(pr),
    conflictAlert(pr),
    context
      ? {
          level: 'warning' as const,
          text: context,
          short: `contexto ${contextPercent}%`,
        }
      : null,
  ].filter((alert): alert is Alert => alert !== null);
};

/**
 * Alerts for the band above the prompt: protected branch and failing CI in red;
 * stale tree, conflicting PR and heavy context in yellow. Empty hides the band.
 */
export const bandAlerts = (
  git: GitSnapshot | null,
  pr: PrSnapshot | null,
  percent: number | null,
): Alert[] => {
  const branch = branchAlert(git);
  const context = contextAlert(percent);
  return [
    branch
      ? { level: 'error' as const, text: branch, short: 'branch protegida' }
      : null,
    ciAlert(pr),
    staleTreeAlert(git),
    conflictAlert(pr),
    context
      ? {
          level: 'warning' as const,
          text: context,
          short: `contexto ${percent}%`,
        }
      : null,
  ].filter((alert): alert is Alert => alert !== null);
};
