import { CONTEXT_LIMIT_PERCENT, panelAlerts } from '../lib/alerts';
import { Card, EmptyState, KV, Section, clip } from '../ui/kit';
import type { Tone } from '../ui/kit';
import type { PanelData, ViewProps } from '../ui/props';
import type { Collected, GitSnapshot, PrData } from '../../types/index';

const WIDE_LAYOUT_COLUMNS = 72;
const SUBJECT_MAX = 44;
const TITLE_MAX = 40;

type Labeled = { text: string; tone: Tone };

const REVIEW_LABEL: Record<string, Labeled> = {
  APPROVED: { text: 'aprovado', tone: 'success' },
  CHANGES_REQUESTED: { text: 'mudanças solicitadas', tone: 'error' },
  REVIEW_REQUIRED: { text: 'revisão pendente', tone: 'warning' },
};

const PR_STATE_LABEL: Record<string, Labeled> = {
  OPEN: { text: 'aberto', tone: 'success' },
  MERGED: { text: 'mesclado', tone: 'info' },
  CLOSED: { text: 'fechado', tone: 'error' },
};

const missingText = (snap: Collected<unknown> | null): string =>
  snap === null ? 'carregando…' : 'indisponível';

const okData = <T,>(snap: Collected<T> | null): T | null =>
  snap?.isOk ? snap.data : null;

const countText = (value: number | null, unit: string): string =>
  value === null ? '—' : `${value} ${unit}`;

const syncOf = (git: GitSnapshot): Labeled => {
  if (git.ahead === null || git.behind === null)
    return { text: `— vs ${git.base ?? 'base'}`, tone: 'muted' };
  const text = `↑${git.ahead} à frente · ↓${git.behind} atrás`;
  return { text, tone: git.behind > 0 ? 'warning' : 'success' };
};

function BranchCard(props: ViewProps): JSX.Element {
  const { ui, data } = props;
  const git = okData(data.git);
  if (git === null)
    return Card(ui, 'Branch', EmptyState(ui, missingText(data.git)));
  const sync = syncOf(git);
  const dirty = git.changes.length;
  const last = git.lastCommit;
  return Card(
    ui,
    'Branch',
    [
      KV(ui, 'nome', git.branch, git.isProtected ? 'error' : 'success'),
      KV(ui, 'sync', sync.text, sync.tone),
      KV(
        ui,
        'alterados',
        countText(dirty, dirty === 1 ? 'arquivo' : 'arquivos'),
        dirty > 0 ? 'warning' : 'success',
      ),
      KV(
        ui,
        'último',
        last ? `${last.hash} ${clip(last.subject, SUBJECT_MAX)}` : '—',
      ),
    ],
    { tone: git.isProtected ? 'error' : undefined },
  );
}

const checksTone = (pr: PrData): Tone => {
  if (pr.ci === 'fail') return 'error';
  if (pr.ci === 'pending') return 'warning';
  return pr.ci === 'pass' ? 'success' : 'muted';
};

const reviewOf = (pr: PrData): Labeled => {
  if (pr.reviewDecision === null) return { text: 'sem decisão', tone: 'muted' };
  return (
    REVIEW_LABEL[pr.reviewDecision] ?? {
      text: pr.reviewDecision.toLowerCase(),
      tone: 'muted',
    }
  );
};

function prRows(ui: ViewProps['ui'], pr: PrData): JSX.Element[] {
  const state = PR_STATE_LABEL[pr.state] ?? { text: pr.state, tone: 'muted' };
  const review = reviewOf(pr);
  const { ok, fail, pending } = pr.summary;
  return [
    KV(ui, 'PR', `#${pr.number} ${clip(pr.title, TITLE_MAX)}`),
    KV(ui, 'estado', state.text, state.tone),
    KV(ui, 'checks', `✔${ok} ✖${fail} ⏳${pending}`, checksTone(pr)),
    KV(ui, 'review', review.text, review.tone),
  ];
}

function PrCard(props: ViewProps): JSX.Element {
  const { ui, data } = props;
  if (data.pr === null || !data.pr.isOk)
    return Card(ui, 'PR', EmptyState(ui, missingText(data.pr)));
  const pr = data.pr.data;
  if (pr === null) return Card(ui, 'PR', EmptyState(ui, 'sem PR nesta branch'));
  const failing = pr.ci === 'fail' || pr.mergeable === 'CONFLICTING';
  return Card(ui, 'PR', prRows(ui, pr), {
    tone: failing ? 'error' : undefined,
  });
}

function SessionCard(props: ViewProps): JSX.Element {
  const { ui, data } = props;
  const session = okData(data.session);
  if (session === null)
    return Card(ui, 'Sessão', EmptyState(ui, missingText(data.session)));
  const context = data.contextPercent;
  const heavy = context !== null && context > CONTEXT_LIMIT_PERCENT;
  return Card(ui, 'Sessão', [
    KV(ui, 'model', session.model ?? '—', 'info'),
    KV(ui, 'comando', session.lastCommand ? `/${session.lastCommand}` : '—'),
    KV(
      ui,
      'contexto',
      context === null ? '—' : `${context}%`,
      heavy ? 'warning' : undefined,
    ),
    KV(ui, 'fluxo', '/plan → /spec → /task'),
  ]);
}

function AlertsSection(data: PanelData, ui: ViewProps['ui']): JSX.Element {
  const { Box, Text } = ui;
  const alerts = panelAlerts(
    okData(data.git),
    okData(data.pr) ?? null,
    data.contextPercent,
  );
  const rows =
    alerts.length === 0
      ? [
          <Text key="ok" color="success" bold>
            Tudo certo ✔
          </Text>,
        ]
      : alerts.map((alert) => (
          <Text
            key={alert.text}
            color={alert.level === 'error' ? 'error' : 'warning'}
            wrap="wrap"
          >
            {`${alert.level === 'error' ? '✖' : '⚠'} ${alert.text}`}
          </Text>
        ));
  const count = alerts.length > 0 ? ` (${alerts.length})` : '';
  return Section(
    ui,
    `Alertas${count}`,
    <Box flexDirection="column">{rows}</Box>,
  );
}

/**
 * Overview cards at the top of the Agents tab: branch and PR side by side
 * (stacked below 72 cells), the session card and the colored alert list.
 */
export function OverviewCards(props: ViewProps): JSX.Element {
  const { Box } = props.ui;
  const direction = props.columns >= WIDE_LAYOUT_COLUMNS ? 'row' : 'column';
  return (
    <Box flexDirection="column">
      <Box flexDirection={direction} gap={1}>
        {BranchCard(props)}
        {PrCard(props)}
      </Box>
      {SessionCard(props)}
      {AlertsSection(props.data, props.ui)}
    </Box>
  );
}
