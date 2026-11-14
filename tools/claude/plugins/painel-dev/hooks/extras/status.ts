import type { CiState, GitSnapshot, PrSnapshot } from '../../types/index';
import { bandAlerts } from '../lib/alerts';
import type { Alert } from '../lib/alerts';
import type { Tone } from '../ui/kit';

const BRAND = '◆4A';

const CI_GLYPH: Record<CiState, string> = {
  pass: ' CI ✔',
  fail: ' CI ✖',
  pending: ' CI ⏳',
  none: '',
};

export type FooterParts = {
  tone: Tone;
  prefix: string | null;
  brand: string;
  body: string;
};

type FooterInput = {
  isLoading: boolean;
  git: GitSnapshot | null;
  pr: PrSnapshot | null;
  isPrKnown: boolean;
  contextPercent: number | null;
};

const leadAlert = (alerts: readonly Alert[]): Alert | null =>
  alerts.find((alert) => alert.level === 'error') ?? alerts[0] ?? null;

const prText = (pr: PrSnapshot | null, isKnown: boolean): string => {
  if (!isKnown) return '';
  return pr ? ` · PR #${pr.number}${CI_GLYPH[pr.ci]}` : ' · sem PR';
};

const bodyText = (input: FooterInput): string =>
  input.git === null
    ? 'sem git'
    : `⎇ ${input.git.branch}${prText(input.pr, input.isPrKnown)}`;

/**
 * Parts of the footer entry under the prompt: the tone read from the same
 * alerts as the band above it (green when none, red when any is an error,
 * yellow otherwise), the short text of the leading alert and the body
 * "⎇ branch · PR #n CI ✔".
 */
export const footerParts = (input: FooterInput): FooterParts => {
  if (input.isLoading)
    return { tone: 'muted', prefix: null, brand: BRAND, body: 'carregando…' };
  const alerts = bandAlerts(input.git, input.pr, input.contextPercent);
  const lead = leadAlert(alerts);
  return {
    tone: lead === null ? 'success' : lead.level,
    prefix: lead === null ? null : lead.short,
    brand: BRAND,
    body: bodyText(input),
  };
};
