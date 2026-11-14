import type { UsageLimit, UsageSnapshot } from '../../types/index';
import { Card, EmptyState, KV, spanText, toneProps } from '../ui/kit';
import type { Tone, Ui } from '../ui/kit';
import { CONTEXT_LIMIT_PERCENT } from '../lib/alerts';
import { meter } from '../lib/meter';
import type { ViewProps } from '../ui/props';

const WIDE_LAYOUT_COLUMNS = 72;
const BAR_WIDTH = 16;
const LABEL_WIDTH = 20;
const WARNING_PERCENT = 70;
const ERROR_PERCENT = 90;
const DASH = '—';
const THOUSAND = 1000;
const MILLION = 1_000_000;
const EMPTY_LIMITS =
  'Sem leitura de limites ainda — aparece após a primeira resposta (só em assinatura Claude)';

const LIMIT_LABEL: Record<string, string> = {
  five_hour: 'Janela de 5 horas',
  seven_day: 'Semanal (7 dias)',
  spend_limit: 'Limite de gasto',
};

export const limitLabel = (kind: string): string => LIMIT_LABEL[kind] ?? kind;

export const limitTone = (percent: number): Tone => {
  if (percent >= ERROR_PERCENT) return 'error';
  return percent >= WARNING_PERCENT ? 'warning' : 'success';
};

const renewalText = (limit: UsageLimit, now: number): string | null => {
  const resetsAt = limit.resetsAt === null ? NaN : Date.parse(limit.resetsAt);
  if (Number.isNaN(resetsAt)) return null;
  return resetsAt <= now
    ? 'renovando'
    : `renova em ${spanText(resetsAt - now)}`;
};

const compact = (tokens: number | null): string => {
  if (tokens === null) return DASH;
  if (tokens >= MILLION) return `${+(tokens / MILLION).toFixed(1)}M`;
  return tokens >= THOUSAND ? `${Math.round(tokens / THOUSAND)}k` : `${tokens}`;
};

function LimitRow(ui: Ui, limit: UsageLimit, now: number): JSX.Element {
  const { Box, Text } = ui;
  const renewal = renewalText(limit, now);
  return (
    <Box key={limit.kind} flexDirection="row" flexWrap="wrap" columnGap={1}>
      <Text>{limitLabel(limit.kind).padEnd(LABEL_WIDTH)}</Text>
      <Text {...toneProps(limitTone(limit.percentUsed))}>
        {`${meter(limit.percentUsed / 100, BAR_WIDTH)} ${limit.percentUsed}%`}
      </Text>
      {renewal === null ? null : <Text dimColor>{renewal}</Text>}
    </Box>
  );
}

function LimitsCard(
  ui: Ui,
  usage: UsageSnapshot | null,
  now: number,
): JSX.Element {
  if (usage === null || usage.limits.length === 0)
    return Card(ui, 'Limites do plano', EmptyState(ui, EMPTY_LIMITS));
  return Card(
    ui,
    'Limites do plano',
    usage.limits.map((limit) => LimitRow(ui, limit, now)),
  );
}

const contextTone = (percent: number): Tone =>
  percent > CONTEXT_LIMIT_PERCENT ? 'warning' : 'success';

function ContextCard(ui: Ui, usage: UsageSnapshot | null): JSX.Element {
  const percent = usage?.contextPercent ?? null;
  return Card(ui, 'Contexto', [
    KV(
      ui,
      'tokens',
      `${compact(usage?.tokens ?? null)} / ${compact(usage?.window ?? null)}`,
    ),
    KV(
      ui,
      'uso',
      percent === null ? DASH : `${percent}%`,
      percent === null ? undefined : contextTone(percent),
    ),
  ]);
}

function SessionCostCard(
  ui: Ui,
  usage: UsageSnapshot | null,
  now: number,
): JSX.Element {
  const cost = usage?.costUsd ?? null;
  const startedAt = usage?.startedAt ?? null;
  return Card(ui, 'Sessão', [
    KV(ui, 'custo', cost === null ? DASH : `US$ ${cost.toFixed(2)}`),
    KV(ui, 'duração', startedAt === null ? DASH : spanText(now - startedAt)),
  ]);
}

/**
 * Usage tab: the plan's rate-limit windows with bar, percentage and renewal,
 * then the context window and the session's cost and duration.
 */
export function UsageView(props: ViewProps): JSX.Element {
  const { ui, data, columns } = props;
  const { Box } = ui;
  const direction = columns >= WIDE_LAYOUT_COLUMNS ? 'row' : 'column';
  return (
    <Box flexDirection="column">
      {LimitsCard(ui, data.usage, data.now)}
      <Box flexDirection={direction} gap={1}>
        {ContextCard(ui, data.usage)}
        {SessionCostCard(ui, data.usage, data.now)}
      </Box>
    </Box>
  );
}
