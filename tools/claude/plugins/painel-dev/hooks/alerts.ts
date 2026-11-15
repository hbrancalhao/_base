import type { Alert, GitStatus, Usage } from '../types/index';

export const CONTEXT_THRESHOLD = 85;
export const LIMIT_THRESHOLD = 90;

const plural = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

function conflictAlert(git: GitStatus): Alert[] {
  if (git.conflicts === 0) return [];
  const files = plural(git.conflicts, 'arquivo', 'arquivos');
  return [{ key: 'conflict', text: `✖ ${files} em conflito`, tone: 'error' }];
}

function behindAlert(git: GitStatus): Alert[] {
  if (git.behind === 0 || git.upstream === null) return [];
  const commits = plural(git.behind, 'commit', 'commits');
  const text = `↓ ${commits} atrás de ${git.upstream}`;
  return [
    { key: 'behind', text, tone: 'warning', fill: '! git pull --ff-only' },
  ];
}

/**
 * Alerts from the local git state: unmerged files and commits the upstream
 * has that HEAD lacks (as of the last fetch; the plugin never fetches).
 */
export function gitAlerts(git: GitStatus | null): Alert[] {
  if (git === null) return [];
  return [...conflictAlert(git), ...behindAlert(git)];
}

function contextAlert(percent: number | null): Alert[] {
  if (percent === null || percent < CONTEXT_THRESHOLD) return [];
  const text = `◔ contexto em ${Math.round(percent)}%`;
  return [{ key: 'context', text, tone: 'warning', fill: '/compact' }];
}

function limitAlert(usage: Usage): Alert[] {
  const limit = usage.limit;
  if (limit === null || limit.percent < LIMIT_THRESHOLD) return [];
  const text = `◕ limite ${limit.kind} em ${Math.round(limit.percent)}%`;
  return [{ key: 'limit', text, tone: 'warning' }];
}

export function usageAlerts(usage: Usage): Alert[] {
  return [...contextAlert(usage.contextPercent), ...limitAlert(usage)];
}

/**
 * Identity of an alert set: the band stays hidden while the dismissed set is
 * the one on show, and comes back as soon as anything in it changes.
 */
export const signatureOf = (alerts: readonly Alert[]): string =>
  alerts.map((alert) => alert.text).join('|');
