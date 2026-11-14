import type { GitSnapshot, GoalSnapshot, PrSnapshot } from '../../types/index';

const DASH = '—';

const pluralize = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

const branchLine = (git: GitSnapshot | null): string => {
  if (git === null) return `- Branch: ${DASH} (indisponível)`;
  const sync =
    git.ahead === null || git.behind === null
      ? ''
      : ` · ↑${git.ahead} ↓${git.behind} de ${git.base}`;
  const files = pluralize(
    git.changes.length,
    'arquivo alterado',
    'arquivos alterados',
  );
  return `- Branch: ${git.branch}${sync} · ${files}`;
};

const lastCommitLine = (git: GitSnapshot | null): string =>
  git?.lastCommit
    ? `- Último commit: ${git.lastCommit.hash} ${git.lastCommit.subject}`
    : `- Último commit: ${DASH}`;

const prLine = (pr: PrSnapshot | null, isKnown: boolean): string => {
  if (!isKnown) return `- PR: indisponível`;
  if (pr === null) return '- PR: sem PR nesta branch';
  const { ok, fail, pending } = pr.summary;
  return `- PR: #${pr.number} ${pr.title} (${pr.state}) · CI ✔${ok} ✖${fail} ⏳${pending}`;
};

const goalLine = (goal: GoalSnapshot | null): string => {
  if (goal === null) return `- Goal: ${DASH} (indisponível)`;
  const progress =
    goal.done === null || goal.total === null
      ? DASH
      : `${goal.done}/${goal.total}`;
  return `- Goal: ${progress} em ${pluralize(goal.queues.length, 'fila', 'filas')}`;
};

/**
 * Plain-text summary of branch, PR, CI and goal, meant to be pasted into the
 * conversation by `/painel-status`.
 * @param isPrKnown - false when the PR could not be collected
 * @param staleSeconds - age of the data when it could not be refreshed in time
 */
export const summaryText = (input: {
  git: GitSnapshot | null;
  pr: PrSnapshot | null;
  isPrKnown: boolean;
  goal: GoalSnapshot | null;
  staleSeconds?: number | null;
}): string =>
  [
    'Painel Dev — status',
    branchLine(input.git),
    lastCommitLine(input.git),
    prLine(input.pr, input.isPrKnown),
    goalLine(input.goal),
    ...(input.staleSeconds == null
      ? []
      : [`- Atualizado há ${input.staleSeconds}s (atualização em andamento)`]),
  ].join('\n');
