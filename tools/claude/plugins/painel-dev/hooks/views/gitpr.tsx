import type {
  CheckStatus,
  Collected,
  GitChange,
  GitCommit,
  GitSnapshot,
  PrCheck,
  PrData,
  PrSnapshot,
} from '../../types/index';
import {
  ActionButton,
  Badge,
  Card,
  EmptyState,
  KV,
  Section,
  StatusIcon,
  clip,
  durationText,
  hotkeyHint,
  toneProps,
} from '../ui/kit';
import type { Tone, Ui } from '../ui/kit';
import type { PanelActions, ViewProps } from '../ui/props';

const MAX_CHANGES = 15;
const MAX_COMMITS = 10;
const MAX_CHECKS = 20;
const SIDE_MARGIN = 10;
const MIN_TEXT_WIDTH = 24;

type Label = { text: string; tone: Tone };

const ACTIONS = [
  {
    command: '/review',
    hotkey: 'r',
    mode: 'run',
    hint: 'revisa o PR atual',
  },
  {
    command: '/validate',
    hotkey: 'v',
    mode: 'run',
    hint: 'lint, tipos, testes e build',
  },
  {
    command: '/commit',
    hotkey: 'c',
    mode: 'run',
    hint: 'commit pelo git-operator',
  },
  { command: '/pr', hotkey: 'p', mode: 'args', hint: 'abre ou atualiza o PR' },
] as const;

const CHECK_ORDER: Record<CheckStatus, number> = {
  fail: 0,
  pending: 1,
  ok: 2,
  skip: 3,
};

const REVIEW_LABELS: Record<string, Label> = {
  APPROVED: { text: 'aprovado', tone: 'success' },
  CHANGES_REQUESTED: { text: 'mudanças solicitadas', tone: 'error' },
  REVIEW_REQUIRED: { text: 'revisão pendente', tone: 'warning' },
};

const MERGE_LABELS: Record<string, Label> = {
  MERGEABLE: { text: 'sem conflitos', tone: 'success' },
  CONFLICTING: { text: 'com conflito', tone: 'error' },
  UNKNOWN: { text: 'verificando', tone: 'muted' },
};

const STATE_LABELS: Record<string, Label> = {
  OPEN: { text: 'aberto', tone: 'success' },
  MERGED: { text: 'mesclado', tone: 'info' },
  CLOSED: { text: 'fechado', tone: 'error' },
};

const UNKNOWN_STATE: Label = { text: '—', tone: 'muted' };
const VERIFYING: Label = { text: 'verificando', tone: 'muted' };
const NO_REVIEW: Label = { text: 'sem revisão', tone: 'muted' };

const changeTone = (code: string): Tone => {
  if (code.includes('U') || code.includes('D')) return 'error';
  if (code.includes('?') || code.includes('R') || code.includes('C'))
    return 'info';
  return code.includes('A') ? 'success' : 'warning';
};

const textWidth = (columns: number): number =>
  Math.max(MIN_TEXT_WIDTH, columns - SIDE_MARGIN);

const labelled = (
  table: Record<string, Label>,
  value: string | null,
  fallback: Label,
): Label =>
  value === null ? fallback : (table[value] ?? { text: value, tone: 'muted' });

const unavailable = (ui: Ui, snap: Collected<unknown> | null): JSX.Element => {
  if (snap === null) return EmptyState(ui, 'carregando…');
  const { Text } = ui;
  const reason = snap.isOk ? '' : snap.error;
  return (
    <Text key="unavailable" dimColor italic>
      {reason ? `indisponível — ${clip(reason, 60)}` : 'indisponível'}
    </Text>
  );
};

const remainder = (ui: Ui, count: number, key: string): JSX.Element => {
  const { Text } = ui;
  return (
    <Text key={key} dimColor>
      {`+${count} mais`}
    </Text>
  );
};

const changeRow = (
  ui: Ui,
  change: GitChange,
  index: number,
  width: number,
): JSX.Element => {
  const { Box, Text } = ui;
  const code = (change.code.trim() || '?').padEnd(2);
  return (
    <Box key={`change-${index}`} flexDirection="row" columnGap={1}>
      <Text bold {...toneProps(changeTone(change.code))}>
        {code}
      </Text>
      <Text wrap="truncate-end">{clip(change.path, width)}</Text>
    </Box>
  );
};

const commitRow = (ui: Ui, commit: GitCommit, width: number): JSX.Element => {
  const { Box, Text } = ui;
  return (
    <Box key={`commit-${commit.hash}`} flexDirection="row" columnGap={1}>
      <Text {...toneProps('warning')}>{commit.hash}</Text>
      <Text wrap="truncate-end">{clip(commit.subject, width)}</Text>
    </Box>
  );
};

const syncRow = (ui: Ui, git: GitSnapshot): JSX.Element => {
  const { Box, Text } = ui;
  if (git.ahead === null || git.behind === null)
    return (
      <Text key="sync" dimColor>
        {`${git.base ?? 'branch base'} indisponível`}
      </Text>
    );
  return (
    <Box key="sync" flexDirection="row" columnGap={1}>
      {Badge(ui, `↑ ${git.ahead} à frente`, git.ahead > 0 ? 'info' : 'muted')}
      {Badge(ui, `↓ ${git.behind} atrás`, git.behind > 0 ? 'warning' : 'muted')}
      <Text dimColor>{`de ${git.base}`}</Text>
    </Box>
  );
};

const treeSummary = (ui: Ui, git: GitSnapshot): JSX.Element => {
  const { Text } = ui;
  const count = git.changes.length;
  if (count === 0)
    return (
      <Text key="tree-summary" {...toneProps('success')}>
        Árvore limpa ✔
      </Text>
    );
  const plural = count === 1 ? '' : 's';
  return (
    <Text key="tree-summary" {...toneProps('warning')}>
      {`${count} arquivo${plural} alterado${plural}`}
    </Text>
  );
};

const treeContent = (
  ui: Ui,
  git: GitSnapshot,
  width: number,
): readonly JSX.Element[] => {
  const shown = git.changes.slice(0, MAX_CHANGES);
  const rest = git.changes.length - shown.length;
  return [
    KV(ui, 'Branch', git.branch, git.isProtected ? 'error' : 'success'),
    syncRow(ui, git),
    treeSummary(ui, git),
    ...shown.map((change, index) => changeRow(ui, change, index, width)),
    ...(rest > 0 ? [remainder(ui, rest, 'changes-more')] : []),
  ];
};

const aheadContent = (
  ui: Ui,
  git: GitSnapshot,
  width: number,
): readonly JSX.Element[] => {
  const shown = git.commitsAhead.slice(0, MAX_COMMITS);
  if (shown.length === 0)
    return [EmptyState(ui, `Nenhum commit à frente de ${git.base ?? 'base'}`)];
  const rest = Math.max(git.ahead ?? 0, shown.length) - shown.length;
  return [
    ...shown.map((commit) => commitRow(ui, commit, width)),
    ...(rest > 0 ? [remainder(ui, rest, 'commits-more')] : []),
  ];
};

const gitCards = (
  ui: Ui,
  snap: Collected<GitSnapshot> | null,
  width: number,
): readonly JSX.Element[] => {
  if (snap === null || !snap.isOk)
    return [
      Card(ui, 'Árvore de trabalho', unavailable(ui, snap)),
      Card(ui, 'Commits à frente', unavailable(ui, snap)),
    ];
  return [
    Card(ui, 'Árvore de trabalho', treeContent(ui, snap.data, width)),
    Card(
      ui,
      `Commits à frente de ${snap.data.base ?? 'base'}`,
      aheadContent(ui, snap.data, width),
    ),
  ];
};

const checkRow = (ui: Ui, check: PrCheck, width: number): JSX.Element => {
  const { Box, Text, Link } = ui;
  return (
    <Box key={`check-${check.name}`} flexDirection="row" columnGap={1}>
      {StatusIcon(ui, check.status)}
      <Box flexGrow={1} flexShrink={1}>
        <Text wrap="truncate-end">{clip(check.name, width)}</Text>
      </Box>
      <Text dimColor>{durationText(check.durationSec)}</Text>
      {check.url ? (
        <Link href={check.url} label="abrir" />
      ) : (
        <Text dimColor>—</Text>
      )}
    </Box>
  );
};

const summaryLine = (ui: Ui, pr: PrData): JSX.Element => {
  const { Box, Text } = ui;
  const { ok, fail, pending, skip } = pr.summary;
  return (
    <Box key="checks-summary" flexDirection="row" columnGap={2}>
      <Text {...toneProps(ok > 0 ? 'success' : 'muted')}>{`✔ ${ok}`}</Text>
      <Text {...toneProps(fail > 0 ? 'error' : 'muted')}>{`✖ ${fail}`}</Text>
      <Text {...toneProps(pending > 0 ? 'warning' : 'muted')}>
        {`⏳ ${pending}`}
      </Text>
      <Text dimColor>{`– ${skip}`}</Text>
    </Box>
  );
};

const prHeader = (
  ui: Ui,
  pr: PrData,
  width: number,
): readonly JSX.Element[] => {
  const { Box, Text } = ui;
  const state = labelled(STATE_LABELS, pr.state, UNKNOWN_STATE);
  const merge = labelled(MERGE_LABELS, pr.mergeable, VERIFYING);
  const review = labelled(REVIEW_LABELS, pr.reviewDecision, NO_REVIEW);
  return [
    <Box key="pr-title" flexDirection="row" columnGap={1}>
      {Badge(ui, state.text, state.tone)}
      <Text bold>{`#${pr.number}`}</Text>
      <Text wrap="truncate-end">{clip(pr.title, width)}</Text>
    </Box>,
    KV(ui, 'Merge', merge.text, merge.tone),
    KV(ui, 'Revisão', review.text, review.tone),
  ];
};

const checksContent = (
  ui: Ui,
  pr: PrData,
  width: number,
): readonly JSX.Element[] => {
  if (pr.checks.length === 0)
    return [EmptyState(ui, 'Nenhum check reportado ainda')];
  const sorted = [...pr.checks].sort(
    (a, b) => CHECK_ORDER[a.status] - CHECK_ORDER[b.status],
  );
  const shown = sorted.slice(0, MAX_CHECKS);
  const rest = sorted.length - shown.length;
  return [
    summaryLine(ui, pr),
    ...shown.map((check) => checkRow(ui, check, width)),
    ...(rest > 0 ? [remainder(ui, rest, 'checks-more')] : []),
  ];
};

const prContent = (
  ui: Ui,
  snap: Collected<PrSnapshot> | null,
  width: number,
): readonly JSX.Element[] => {
  if (snap === null || !snap.isOk) return [unavailable(ui, snap)];
  if (snap.data === null)
    return [EmptyState(ui, 'Sem PR aberto para esta branch — use /pr')];
  const { Link } = ui;
  return [
    ...prHeader(ui, snap.data, width),
    <Link key="pr-link" href={snap.data.url} label="↗ Abrir PR" />,
    Section(ui, 'Checks', checksContent(ui, snap.data, width)),
  ];
};

const pressFor = (
  actions: PanelActions,
  action: (typeof ACTIONS)[number],
): (() => void) =>
  action.mode === 'args'
    ? () => actions.runWithArgs('pr')
    : () => actions.run(action.command);

const actionsContent = (
  ui: Ui,
  actions: PanelActions,
): readonly JSX.Element[] => {
  const { Box, Text } = ui;
  return [
    <Box key="actions" flexDirection="row" flexWrap="wrap" columnGap={1}>
      {ACTIONS.map((action) =>
        ActionButton(ui, action.command, pressFor(actions, action), {
          hotkey: action.hotkey,
        }),
      )}
    </Box>,
    <Text key="actions-hint" dimColor>
      {ACTIONS.map((action) => `${action.command}: ${action.hint}`).join(' · ')}
    </Text>,
    <Text key="actions-keys" dimColor>
      {hotkeyHint(
        ACTIONS.map((action) => ({
          key: action.hotkey,
          label: action.command,
        })),
      )}
    </Text>,
    <Text key="actions-note" dimColor italic>
      Os botões pedem confirmação antes de enviar; nada vai ao prompt sem você
      escolher "Enviar".
    </Text>,
  ];
};

export function GitPrView({
  ui,
  columns,
  data,
  actions,
}: ViewProps): JSX.Element {
  const { Box } = ui;
  const width = textWidth(columns);
  return (
    <Box flexDirection="column" gap={1}>
      {gitCards(ui, data.git, width)}
      {Card(ui, 'Pull request', prContent(ui, data.pr, width))}
      {Card(ui, 'Ações', actionsContent(ui, actions))}
    </Box>
  );
}
