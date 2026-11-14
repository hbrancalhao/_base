import type { ToolCallResult } from 'claude-code';

const COMMIT_LINE = /^\[([^\]\s]+)(?: \([^)]*\))? ([0-9a-f]{7,40})\]/m;
const PR_URL = /https:\/\/\S+\/pull\/\d+/;
const SHORT_HASH = 7;

type BashResult = Extract<ToolCallResult<'Bash'>, { result: unknown }>;

const isCommit = (command: string): boolean => /\bgit\s+commit\b/.test(command);
const isPush = (command: string): boolean => /\bgit\s+push\b/.test(command);
const isPrCreate = (command: string): boolean =>
  /\bgh\s+pr\s+create\b/.test(command);

const commitToast = (
  stdout: string,
  fallbackBranch: string | null,
): string | null => {
  const match = stdout.match(COMMIT_LINE);
  if (!match) return null;
  const branch = match[1] ?? fallbackBranch;
  const hash = (match[2] ?? '').slice(0, SHORT_HASH);
  return branch ? `✔ commit ${hash} em ${branch}` : `✔ commit ${hash}`;
};

const gitOperationToast = (
  operation: { commit?: { sha: string; branch?: string } } | undefined,
  fallbackBranch: string | null,
): string | null => {
  const commit = operation?.commit;
  if (!commit) return null;
  const branch = commit.branch ?? fallbackBranch;
  const hash = commit.sha.slice(0, SHORT_HASH);
  return branch ? `✔ commit ${hash} em ${branch}` : `✔ commit ${hash}`;
};

const prToast = (result: { stdout: string }, url?: string): string | null => {
  const found = url ?? result.stdout.match(PR_URL)?.[0];
  return found ? `✔ PR criado: ${found}` : null;
};

const succeededToast = (
  command: string,
  ran: BashResult,
  branch: string | null,
): string | null => {
  const result = ran.result as {
    stdout: string;
    gitOperation?: {
      commit?: { sha: string; branch?: string };
      pr?: { action: string; url?: string };
    };
  };
  if (isPrCreate(command)) return prToast(result, result.gitOperation?.pr?.url);
  if (!isCommit(command)) return null;
  return (
    gitOperationToast(result.gitOperation, branch) ??
    commitToast(result.stdout, branch)
  );
};

export const toastFor = (
  command: string,
  ran: ToolCallResult<'Bash'>,
  branch: string | null,
): string | null => {
  if (ran.deny !== undefined) return null;
  if (ran.isError === true)
    return isPush(command) ? '✖ git push falhou' : null;
  return succeededToast(command, ran, branch);
};
