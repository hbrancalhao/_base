import type { ClientElements, ClientModule } from 'claude-code';

import type {
  AgentNode,
  AgentsSnapshot,
  EffortValue,
  FlowLogEntry,
  LeadNode,
  LogTone,
} from '../../types/index';
import {
  FINAL_STATUSES,
  isReturning,
  offStageNote,
  onStage,
  plural,
} from '../lib/agents';
import { FAMILY_COLOR, STATUS_LABEL, familyOf } from '../lib/models';

const FRAME_MS = 120;
const SPINNER = ['◐', '◓', '◑', '◒'] as const;
const FLOW_STEP_FRAMES = 2;
const NARROW_COLUMNS = 70;
const CARD_MIN_WIDTH = 34;
const CARD_CHROME = 4;
const DEFAULT_COLUMNS = 80;
const LOG_LINES = 8;
const LOG_ACTOR_WIDTH = 16;
const LOG_ACTION_WIDTH = 14;
const SECONDS_PER_MINUTE = 60;
const TEXT_MIN = 12;

type FlowState = { frame: number };

type Draw = {
  el: ClientElements;
  frame: number;
  now: number;
  labels: Record<string, string>;
  actorModels: Record<string, string | null>;
};

const TONE_COLOR: Record<LogTone, string | undefined> = {
  success: 'success',
  warning: 'warning',
  error: 'error',
  info: 'cyan',
  muted: undefined,
};

const EFFORT_LEVEL: Record<string, number> = {
  low: 1,
  medium: 2,
  high: 3,
  xhigh: 4,
  max: 4,
};

const EFFORT_SLOTS = 4;
const FLOW_ROWS = 3;

let anchor = { now: 0, frame: 0 };

const clip = (text: string, max: number): string =>
  text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1))}…`;

const colorOf = (model: string | null): string | undefined => {
  const family = familyOf(model);
  return family === null ? undefined : FAMILY_COLOR[family];
};

const labelOf = (
  model: string | null,
  labels: Record<string, string>,
): string => {
  const family = familyOf(model);
  if (family !== null && labels[family]) return labels[family];
  return model ?? '—';
};

const effortBar = (effort: EffortValue): string => {
  const level = typeof effort === 'string' ? (EFFORT_LEVEL[effort] ?? 0) : 0;
  return '█'.repeat(level) + '░'.repeat(EFFORT_SLOTS - level);
};

const effortLabel = (effort: EffortValue): string =>
  effort === null ? '—' : String(effort);

const elapsedText = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  if (total < SECONDS_PER_MINUTE) return `${total}s`;
  const rest = String(total % SECONDS_PER_MINUTE).padStart(2, '0');
  return `${Math.floor(total / SECONDS_PER_MINUTE)}m${rest}s`;
};

const clockAt = (propsNow: number, frame: number): number => {
  if (propsNow !== anchor.now) anchor = { now: propsNow, frame };
  return propsNow + (frame - anchor.frame) * FRAME_MS;
};

const spinnerAt = (frame: number): string =>
  SPINNER[frame % SPINNER.length] ?? SPINNER[0];

const flowRow = (frame: number): number =>
  Math.floor(frame / FLOW_STEP_FRAMES) % FLOW_ROWS;

type Phase = 'down' | 'up' | 'still';

const phaseOf = (agent: AgentNode, now: number): Phase => {
  if (agent.status === 'running') return 'down';
  const isReturnable = agent.status === 'completed' || agent.status === 'idle';
  return isReturnable && isReturning(agent, now) ? 'up' : 'still';
};

const connectorGlyph = (phase: Phase, row: number, dotRow: number): string => {
  if (phase !== 'still' && row === dotRow) return '•';
  if (phase === 'up' && row === 0) return '▲';
  return phase === 'down' && row === FLOW_ROWS - 1 ? '▼' : '│';
};

function Connector(draw: Draw, agent: AgentNode): JSX.Element {
  const { Box, Text } = draw.el;
  const phase = phaseOf(agent, draw.now);
  const dotRow =
    phase === 'up' ? FLOW_ROWS - 1 - flowRow(draw.frame) : flowRow(draw.frame);
  return (
    <Box flexDirection="column" marginLeft={2}>
      {Array.from({ length: FLOW_ROWS }, (_, row) => (
        <Text
          color={phase === 'still' ? undefined : colorOf(agent.model)}
          dimColor={phase === 'still'}
        >
          {connectorGlyph(phase, row, dotRow)}
        </Text>
      ))}
    </Box>
  );
}

const statusOf = (
  draw: Draw,
  agent: AgentNode,
): { icon: string; text: string; color: string | undefined } => {
  const spent = (agent.endedAt ?? draw.now) - agent.startedAt;
  switch (agent.status) {
    case 'running':
      return {
        icon: spinnerAt(draw.frame),
        text: `${STATUS_LABEL.running} ${elapsedText(spent)}`,
        color: colorOf(agent.model),
      };
    case 'completed':
      return {
        icon: '✓',
        text: `${STATUS_LABEL.completed} · ${elapsedText(spent)}`,
        color: 'success',
      };
    case 'failed':
      return {
        icon: '✖',
        text: `${STATUS_LABEL.failed} · ${elapsedText(spent)}`,
        color: 'error',
      };
    case 'killed':
      return {
        icon: '✖',
        text: `${STATUS_LABEL.killed} · ${elapsedText(spent)}`,
        color: 'error',
      };
    case 'waiting':
      return { icon: '…', text: STATUS_LABEL.waiting, color: 'warning' };
    case 'idle':
      return { icon: '◌', text: STATUS_LABEL.idle, color: undefined };
    default:
      return { icon: '…', text: STATUS_LABEL.pending, color: undefined };
  }
};

const toolsText = (node: {
  toolCount: number;
  lastTool: string | null;
}): string => {
  const count = plural(node.toolCount, 'ferramenta', 'ferramentas');
  return node.lastTool === null ? count : `${count} · ${node.lastTool}`;
};

function AgentCard(draw: Draw, agent: AgentNode, width: number): JSX.Element {
  const { Box, Text } = draw.el;
  const status = statusOf(draw, agent);
  const color = colorOf(agent.model);
  const inner = Math.max(TEXT_MIN, width - CARD_CHROME);
  return (
    <Box key={`agent-${agent.id}`} flexDirection="column" width={width}>
      {Connector(draw, agent)}
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor={agent.status === 'running' ? color : undefined}
        borderDimColor={agent.status !== 'running'}
        paddingX={1}
        width={width}
      >
        <Box flexDirection="row" columnGap={1}>
          <Text color={status.color} dimColor={status.color === undefined}>
            {status.icon}
          </Text>
          <Text bold wrap="truncate-end">
            {clip(agent.name ?? agent.type, inner - 4)}
          </Text>
        </Box>
        <Text color={color} wrap="truncate-end">
          {clip(`${agent.type} · ${labelOf(agent.model, draw.labels)}`, inner)}
        </Text>
        <Text dimColor wrap="truncate-end">
          {clip(agent.description, inner)}
        </Text>
        <Text
          color={color}
        >{`effort ${effortBar(agent.effort)} ${effortLabel(agent.effort)}`}</Text>
        <Text dimColor wrap="truncate-end">
          {clip(toolsText(agent), inner)}
        </Text>
        <Text color={status.color} dimColor={status.color === undefined}>
          {status.text}
        </Text>
      </Box>
    </Box>
  );
}

function LeadBox(draw: Draw, lead: LeadNode): JSX.Element {
  const { Box, Text } = draw.el;
  const color = colorOf(lead.model);
  const isRunning = lead.status === 'running';
  const spent = lead.turnStartedAt === null ? 0 : draw.now - lead.turnStartedAt;
  return (
    <Box
      key="lead"
      flexDirection="column"
      borderStyle="round"
      borderColor={isRunning ? color : undefined}
      borderDimColor={!isRunning}
      paddingX={1}
    >
      <Box flexDirection="row" columnGap={1}>
        <Text color={color}>{isRunning ? spinnerAt(draw.frame) : '●'}</Text>
        <Text bold>sessão principal · lead</Text>
        <Text color={color}>{labelOf(lead.model, draw.labels)}</Text>
      </Box>
      <Text dimColor>
        {`planeja e decide · effort ${effortBar(lead.effort)} ${effortLabel(lead.effort)}`}
      </Text>
      <Text dimColor>
        {`${isRunning ? `rodando ${elapsedText(spent)}` : 'ocioso'} · ${plural(lead.stepCount, 'passo', 'passos')} · ${toolsText(lead)}`}
      </Text>
    </Box>
  );
}

const isWave = (lead: LeadNode, agents: readonly AgentNode[]): boolean =>
  lead.status === 'running' &&
  agents.length > 0 &&
  agents.every(
    (agent) => agent.status === 'idle' || FINAL_STATUSES.includes(agent.status),
  );

function BackBox(draw: Draw, isLit: boolean): JSX.Element {
  const { Box, Text } = draw.el;
  return (
    <Box
      key="back"
      flexDirection="row"
      borderStyle="round"
      borderColor={isLit ? 'cyan' : undefined}
      borderDimColor={!isLit}
      paddingX={1}
      columnGap={1}
    >
      <Text color={isLit ? 'cyan' : undefined} dimColor={!isLit}>
        {isLit ? spinnerAt(draw.frame) : '◂'}
      </Text>
      <Text bold={isLit} dimColor={!isLit}>
        de volta ao lead · revisar e verificar
      </Text>
    </Box>
  );
}

const clockText = (at: number): string => {
  const date = new Date(at);
  const part = (value: number): string => String(value).padStart(2, '0');
  return `${part(date.getHours())}:${part(date.getMinutes())}:${part(date.getSeconds())}`;
};

function LogLine(draw: Draw, line: FlowLogEntry, index: number): JSX.Element {
  const { Box, Text } = draw.el;
  const actorColor = colorOf(draw.actorModels[line.actor] ?? null);
  return (
    <Box key={`log-${index}`} flexDirection="row" columnGap={1}>
      <Text dimColor>{clockText(line.at)}</Text>
      <Text bold={line.actor === 'lead'} color={actorColor}>
        {clip(line.actor, LOG_ACTOR_WIDTH).padEnd(LOG_ACTOR_WIDTH)}
      </Text>
      <Text>{line.action.padEnd(LOG_ACTION_WIDTH)}</Text>
      <Text
        color={TONE_COLOR[line.tone]}
        dimColor={line.tone === 'muted'}
        wrap="truncate-end"
      >
        {line.outcome ?? ''}
      </Text>
    </Box>
  );
}

function LogBox(draw: Draw, log: readonly FlowLogEntry[]): JSX.Element {
  const { Box, Text } = draw.el;
  const lines = log.slice(-LOG_LINES);
  return (
    <Box key="log" flexDirection="column" marginTop={1}>
      <Text bold>log da sessão</Text>
      {lines.length === 0 ? (
        <Text dimColor italic>
          nenhum evento ainda
        </Text>
      ) : (
        lines.map((line, index) => LogLine(draw, line, index))
      )}
    </Box>
  );
}

const cardWidthFor = (columns: number): number => {
  if (columns < NARROW_COLUMNS) return Math.max(TEXT_MIN, columns);
  const perRow = Math.max(1, Math.floor((columns + 1) / (CARD_MIN_WIDTH + 1)));
  return Math.floor((columns - (perRow - 1)) / perRow);
};

function OffStageNote(draw: Draw, hidden: number): JSX.Element | null {
  const { Text } = draw.el;
  const note = offStageNote(hidden);
  return note === null ? null : (
    <Text key="off-stage" dimColor>
      {note}
    </Text>
  );
}

function Cards(
  draw: Draw,
  agents: readonly AgentNode[],
  columns: number,
): JSX.Element {
  const { Box, Text } = draw.el;
  if (agents.length === 0)
    return (
      <Text dimColor italic>
        nenhum subagente nesta sessão ainda
      </Text>
    );
  const width = cardWidthFor(columns);
  const staged = onStage(agents, draw.now);
  return (
    <Box flexDirection="column">
      <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
        {staged.map((agent) => AgentCard(draw, agent, width))}
      </Box>
      {OffStageNote(draw, agents.length - staged.length)}
    </Box>
  );
}

const actorModelsOf = (
  props: AgentsSnapshot,
): Record<string, string | null> => ({
  ...Object.fromEntries(props.agents.map((agent) => [agent.type, agent.model])),
  lead: props.lead.model,
});

function ensureTicker(
  surface: Parameters<ClientModule<AgentsSnapshot, FlowState>>[1],
): void {
  if (surface.state !== undefined) return;
  surface.every(FRAME_MS, () => {
    surface.setState({ frame: (surface.state?.frame ?? 0) + 1 });
  });
  surface.setState({ frame: 0 });
}

const AgentsFlow: ClientModule<AgentsSnapshot, FlowState> = (
  props,
  surface,
) => {
  ensureTicker(surface);
  const frame = surface.state?.frame ?? 0;
  const draw: Draw = {
    el: surface.elements,
    frame,
    now: clockAt(props.now, frame),
    labels: props.labels,
    actorModels: actorModelsOf(props),
  };
  const { Box } = draw.el;
  const columns = surface.columns || DEFAULT_COLUMNS;
  return (
    <Box flexDirection="column">
      {LeadBox(draw, props.lead)}
      {Cards(draw, props.agents, columns)}
      {props.agents.length > 0
        ? BackBox(draw, isWave(props.lead, props.agents))
        : null}
      {LogBox(draw, props.log)}
    </Box>
  );
};

export default AgentsFlow;
