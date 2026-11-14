import type { EngineInterface } from 'claude-code';

import type {
  CheckStatus,
  CiState,
  Collected,
  PrCheck,
  PrChecksSummary,
  PrData,
  PrSnapshot,
} from '../../types/index';
import { collect, runProcess } from './host';

const PR_TIMEOUT_MS = 8000;
const FIELDS =
  'number,title,state,url,mergeable,reviewDecision,statusCheckRollup';
const NO_PR = /no pull requests? found/i;
const MS_PER_SECOND = 1000;
const FAILED = [
  'FAILURE',
  'TIMED_OUT',
  'CANCELLED',
  'ACTION_REQUIRED',
  'STARTUP_FAILURE',
  'ERROR',
];
const SKIPPED = ['SKIPPED', 'NEUTRAL'];

type RawCheck = {
  name?: unknown;
  context?: unknown;
  status?: unknown;
  conclusion?: unknown;
  state?: unknown;
  startedAt?: unknown;
  completedAt?: unknown;
  detailsUrl?: unknown;
  targetUrl?: unknown;
};

const text = (value: unknown): string | null =>
  typeof value === 'string' && value !== '' ? value : null;

export const checkStatus = (raw: RawCheck): CheckStatus => {
  const value = text(raw.conclusion) ?? text(raw.state) ?? '';
  if (FAILED.includes(value)) return 'fail';
  if (SKIPPED.includes(value)) return 'skip';
  return value === 'SUCCESS' ? 'ok' : 'pending';
};

const durationSec = (raw: RawCheck): number | null => {
  const start = Date.parse(text(raw.startedAt) ?? '');
  const end = Date.parse(text(raw.completedAt) ?? '');
  return Number.isNaN(start) || Number.isNaN(end) || end < start
    ? null
    : Math.round((end - start) / MS_PER_SECOND);
};

export const toCheck = (raw: RawCheck): PrCheck => ({
  name: text(raw.name) ?? text(raw.context) ?? 'check',
  status: checkStatus(raw),
  durationSec: durationSec(raw),
  url: text(raw.detailsUrl) ?? text(raw.targetUrl),
});

export const summarize = (checks: readonly PrCheck[]): PrChecksSummary => {
  const summary = { ok: 0, fail: 0, pending: 0, skip: 0 };
  for (const check of checks) summary[check.status] += 1;
  return summary;
};

export const ciOf = (summary: PrChecksSummary): CiState => {
  if (summary.fail > 0) return 'fail';
  if (summary.pending > 0) return 'pending';
  return summary.ok + summary.skip > 0 ? 'pass' : 'none';
};

export const parsePr = (stdout: string): PrData => {
  const data = JSON.parse(stdout) as Record<string, unknown>;
  if (typeof data.number !== 'number' || typeof data.title !== 'string')
    throw new Error('resposta do gh inesperada');
  const rollup = Array.isArray(data.statusCheckRollup)
    ? (data.statusCheckRollup as RawCheck[])
    : [];
  const checks = rollup.map(toCheck);
  const summary = summarize(checks);
  return {
    number: data.number,
    title: data.title,
    state: text(data.state) ?? 'UNKNOWN',
    url: text(data.url) ?? '',
    mergeable: text(data.mergeable) ?? 'UNKNOWN',
    reviewDecision: text(data.reviewDecision),
    checks,
    summary,
    ci: ciOf(summary),
  };
};

async function gather($: EngineInterface): Promise<PrSnapshot> {
  const output = await runProcess($, ['gh', 'pr', 'view', '--json', FIELDS], {
    timeoutMs: PR_TIMEOUT_MS,
  });
  if (output === null) throw new Error('gh indisponível');
  if (output.exitCode === 0) return parsePr(output.stdout);
  if (NO_PR.test(output.stderr)) return null;
  throw new Error('gh indisponível');
}

export function collectPr($: EngineInterface): Promise<Collected<PrSnapshot>> {
  return collect($, () => gather($));
}
