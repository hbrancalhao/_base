import type {
  AgentNode,
  FlowLogEntry,
  LeadNode,
  SessionSegment,
} from '../../types/index';
import { clip, spanText } from '../ui/kit';
import { LEAD_ACTOR, isActive, offStageNote, onStage, plural } from './agents';
import { meter } from './meter';
import { STATUS_LABEL, familyOf } from './models';

export const TWO_COLUMNS_FROM = 96;
export const LIST_BELOW_COLUMNS = 40;
export const LABEL_WIDTH = 16;
export const BAR_MIN_WIDTH = 20;
export const COLUMN_GAP = 1;
export const VISIBILITY_BAR_WIDTH = 12;
const VISIBILITY_BAR_MIN_WIDTH = 4;
const VISIBILITY_FIXED_WIDTH = 36;
export const STACKED_RESERVED_ROWS = 28;
export const TWO_COLUMN_RESERVED_ROWS = 16;
export const LOG_MIN_LINES = 5;
export const LOG_MAX_LINES = 30;

const LOG_ACTION_WIDTH = 14;
const DESCRIPTION_WIDTH = 40;
const NO_DATA = 'sem dado';
const SECONDS_PER_MINUTE = 60;
const THOUSAND = 1000;
const MILLION = 1_000_000;

export const BOARD_TITLES = {
  stage: 'Palco da sessão',
  timeline: 'Timeline da sessão',
  visibility: 'Quem vê o quê',
  log: 'Log da sessão',
} as const;

export type Layout = {
  isTwoColumns: boolean;
  blockWidth: number;
};

export type TimelineGeometry = {
  mode: 'bar' | 'list';
  barWidth: number;
};

export type TimelineRow = {
  actor: string;
  label: string;
  hasData: boolean;
  bar: string | null;
  detail: string;
};

export type VisibilityRow = {
  actor: string;
  label: string;
  turns: number;
  steps: number;
  tools: number;
  tokensIn: number;
  tokensOut: number;
  total: number;
  ratio: number;
};

export type BoardInput = {
  now: number;
  columns: number;
  rows: number;
  lead: LeadNode;
  agents: AgentNode[];
  segments: SessionSegment[];
  log: FlowLogEntry[];
  labels: Record<string, string>;
};

export type BoardModel = {
  isTwoColumns: boolean;
  blockWidth: number;
  stage: string[];
  stageNote: string | null;
  timeline: { text: string; hasData: boolean }[];
  visibility: { head: string; counts: string }[];
  log: string[];
};

type Counted = {
  turnCount: number;
  stepCount: number;
  toolCount: number;
  tokensIn: number;
  tokensOut: number;
};

type Actor = { id: string; label: string };
type Window = { start: number; duration: number };

export function layoutFor(columns: number): Layout {
  const isTwoColumns = columns >= TWO_COLUMNS_FROM;
  const blockWidth = isTwoColumns
    ? Math.floor((columns - COLUMN_GAP) / 2)
    : columns;
  return { isTwoColumns, blockWidth };
}

export function timelineGeometry(width: number): TimelineGeometry {
  return {
    mode: width < LIST_BELOW_COLUMNS ? 'list' : 'bar',
    barWidth: Math.max(BAR_MIN_WIDTH, width - LABEL_WIDTH - 1),
  };
}

export function logLinesFor(rows: number, isTwoColumns: boolean): number {
  const reserved = isTwoColumns
    ? TWO_COLUMN_RESERVED_ROWS
    : STACKED_RESERVED_ROWS;
  return Math.min(LOG_MAX_LINES, Math.max(LOG_MIN_LINES, rows - reserved));
}

export function elapsedText(ms: number): string {
  const total = Math.max(0, Math.floor(ms / THOUSAND));
  if (total < SECONDS_PER_MINUTE) return `${total}s`;
  const rest = String(total % SECONDS_PER_MINUTE).padStart(2, '0');
  return `${Math.floor(total / SECONDS_PER_MINUTE)}m${rest}s`;
}

const byStart = (left: AgentNode, right: AgentNode): number =>
  left.startedAt - right.startedAt || left.id.localeCompare(right.id);

const padLabel = (text: string): string =>
  clip(text, LABEL_WIDTH).padEnd(LABEL_WIDTH);

const leadActor = (): Actor => ({
  id: LEAD_ACTOR,
  label: padLabel(LEAD_ACTOR),
});

const agentActor = (agent: AgentNode): Actor => ({
  id: agent.id,
  label: padLabel(agent.name ?? agent.type),
});

const sortedAgents = (agents: readonly AgentNode[]): AgentNode[] =>
  [...agents].sort(byStart);

const actorsOf = (agents: readonly AgentNode[]): Actor[] => [
  leadActor(),
  ...sortedAgents(agents).map(agentActor),
];

const isValid = (segment: SessionSegment): boolean =>
  segment.end === null || segment.end >= segment.start;

const endOf = (segment: SessionSegment, now: number): number =>
  segment.end ?? now;

const windowOf = (
  segments: readonly SessionSegment[],
  now: number,
): Window | null => {
  if (segments.length === 0) return null;
  const start = Math.min(...segments.map((segment) => segment.start));
  return { start, duration: Math.max(1, now - start) };
};

const isCellFilled = (
  segments: readonly SessionSegment[],
  from: number,
  to: number,
  now: number,
): boolean =>
  segments.some((segment) => segment.start < to && endOf(segment, now) >= from);

function barFor(
  segments: readonly SessionSegment[],
  window: Window,
  barWidth: number,
  now: number,
): string {
  const step = window.duration / barWidth;
  return Array.from({ length: barWidth }, (_, index) => {
    const from = window.start + index * step;
    return isCellFilled(segments, from, from + step, now) ? '█' : '░';
  }).join('');
}

const listDetail = (
  segments: readonly SessionSegment[],
  turns: number,
  now: number,
): string => {
  const spent = segments.reduce(
    (sum, segment) => sum + Math.max(0, endOf(segment, now) - segment.start),
    0,
  );
  return `${plural(turns, 'turno', 'turnos')} · ${spanText(spent)}`;
};

type RowView = {
  window: Window | null;
  geometry: TimelineGeometry;
  now: number;
};

function rowFor(
  actor: Actor,
  own: readonly SessionSegment[],
  turns: number,
  { window, geometry, now }: RowView,
): TimelineRow {
  const base = { actor: actor.id, label: actor.label };
  if (own.length === 0 || window === null)
    return { ...base, hasData: false, bar: null, detail: NO_DATA };
  if (geometry.mode === 'list')
    return {
      ...base,
      hasData: true,
      bar: null,
      detail: listDetail(own, turns, now),
    };
  const bar = barFor(own, window, geometry.barWidth, now);
  return { ...base, hasData: true, bar, detail: '' };
}

/**
 * One row per actor, lead first. The window runs from the earliest segment to
 * `now`; an open segment reaches `now`. An actor without a segment has no bar.
 * In list mode the turn count comes from `turnCounts`, falling back to the
 * number of segments.
 */
export function timelineRows(
  segments: readonly SessionSegment[],
  agents: readonly AgentNode[],
  now: number,
  width: number,
  turnCounts: ReadonlyMap<string, number> = new Map(),
): TimelineRow[] {
  const valid = segments.filter(isValid);
  const view = {
    window: windowOf(valid, now),
    geometry: timelineGeometry(width),
    now,
  };
  return actorsOf(agents).map((actor) => {
    const own = valid.filter((segment) => segment.actor === actor.id);
    return rowFor(actor, own, turnCounts.get(actor.id) ?? own.length, view);
  });
}

export const timelineLine = (row: TimelineRow): string =>
  row.bar === null ? `${row.label} · ${row.detail}` : `${row.label} ${row.bar}`;

const compactTokens = (tokens: number): string => {
  if (tokens >= MILLION) return `${+(tokens / MILLION).toFixed(1)}M`;
  return tokens >= THOUSAND ? `${Math.round(tokens / THOUSAND)}k` : `${tokens}`;
};

const countedRow = (
  actor: Actor,
  node: Counted,
): Omit<VisibilityRow, 'ratio'> => ({
  actor: actor.id,
  label: actor.label,
  turns: node.turnCount,
  steps: node.stepCount,
  tools: node.toolCount,
  tokensIn: node.tokensIn,
  tokensOut: node.tokensOut,
  total: node.tokensIn + node.tokensOut,
});

/**
 * Counts and token totals per actor, with each total as a share of the
 * largest one. Never carries conversation text.
 */
export function visibility(
  lead: LeadNode,
  agents: readonly AgentNode[],
): VisibilityRow[] {
  const rows = [
    countedRow(leadActor(), lead),
    ...sortedAgents(agents).map((agent) =>
      countedRow(agentActor(agent), agent),
    ),
  ];
  const max = Math.max(0, ...rows.map((row) => row.total));
  return rows.map((row) => ({
    ...row,
    ratio: max === 0 ? 0 : row.total / max,
  }));
}

const visibilityBarWidth = (blockWidth: number): number =>
  Math.max(
    VISIBILITY_BAR_MIN_WIDTH,
    Math.min(VISIBILITY_BAR_WIDTH, blockWidth - VISIBILITY_FIXED_WIDTH),
  );

export const visibilityHead = (
  row: VisibilityRow,
  blockWidth: number,
): string =>
  `${row.label} ${meter(row.ratio, visibilityBarWidth(blockWidth))} in ${compactTokens(row.tokensIn)} · out ${compactTokens(row.tokensOut)}`;

export function visibilityCounts(
  row: VisibilityRow,
  blockWidth: number,
): string {
  const text = `${plural(row.turns, 'turno', 'turnos')} · ${plural(row.steps, 'passo', 'passos')} · ${row.tools} ferr.`;
  const indent = Math.min(
    LABEL_WIDTH + 1,
    Math.max(0, blockWidth - text.length),
  );
  return `${' '.repeat(indent)}${text}`;
}

const activeActors = (
  lead: LeadNode,
  agents: readonly AgentNode[],
): Set<string> =>
  new Set([
    ...(lead.status === 'running' ? [LEAD_ACTOR] : []),
    ...agents.filter(isActive).map((agent) => agent.id),
  ]);

const knownEnd = (
  segment: SessionSegment,
  segments: readonly SessionSegment[],
  agents: readonly AgentNode[],
): number => {
  const agentEnd = agents.find((agent) => agent.id === segment.actor)?.endedAt;
  const closedEnds = segments.flatMap((other) =>
    other.actor === segment.actor &&
    other.end !== null &&
    other.end >= segment.start
      ? [other.end]
      : [],
  );
  return Math.max(segment.start, agentEnd ?? 0, ...closedEnds);
};

/**
 * Ends every open segment whose actor is not running at the last moment known
 * for that actor, never at the collection time: only an active actor has an
 * "now" that keeps moving.
 */
export function freezeInactive(
  segments: readonly SessionSegment[],
  lead: LeadNode,
  agents: readonly AgentNode[],
): SessionSegment[] {
  const live = activeActors(lead, agents);
  return segments.map((segment) =>
    segment.end === null && !live.has(segment.actor)
      ? { ...segment, end: knownEnd(segment, segments, agents) }
      : segment,
  );
}

const modelText = (
  model: string | null,
  labels: Record<string, string>,
): string => {
  const family = familyOf(model);
  return (family !== null && labels[family]) || (model ?? '—');
};

const leadStage = (
  lead: LeadNode,
  now: number,
  labels: Record<string, string>,
): string => {
  const spent = now - (lead.turnStartedAt ?? now);
  const state =
    lead.status === 'running' ? `rodando ${elapsedText(spent)}` : 'ocioso';
  const steps = plural(lead.stepCount, 'passo', 'passos');
  return `lead · ${modelText(lead.model, labels)} · ${state} · ${steps}`;
};

const agentStage = (
  agent: AgentNode,
  now: number,
  labels: Record<string, string>,
): string => {
  const state =
    agent.status === 'running'
      ? `rodando ${elapsedText(now - agent.startedAt)}`
      : STATUS_LABEL[agent.status];
  const description = clip(agent.description, DESCRIPTION_WIDTH);
  return `${agent.name ?? agent.type} · ${modelText(agent.model, labels)} · ${state} · ${description}`;
};

const clockText = (at: number): string => {
  const date = new Date(at);
  const part = (value: number): string => String(value).padStart(2, '0');
  return `${part(date.getHours())}:${part(date.getMinutes())}:${part(date.getSeconds())}`;
};

export const logLineText = (entry: FlowLogEntry): string =>
  `${clockText(entry.at)} ${padLabel(entry.actor)} ${entry.action.padEnd(LOG_ACTION_WIDTH)} ${entry.outcome ?? ''}`.trimEnd();

/**
 * Everything the Sessão tab draws, as plain strings. `input.now` is the
 * moment of collection; `now` is the clock the timeline and the stage use.
 */
export function boardModel(input: BoardInput, now: number): BoardModel {
  const { isTwoColumns, blockWidth } = layoutFor(input.columns);
  const staged = onStage(input.agents, now);
  const segments = freezeInactive(input.segments, input.lead, input.agents);
  const turnCounts = new Map<string, number>([
    [LEAD_ACTOR, input.lead.turnCount],
    ...input.agents.map((agent): [string, number] => [
      agent.id,
      agent.turnCount,
    ]),
  ]);
  return {
    isTwoColumns,
    blockWidth,
    stage: [
      leadStage(input.lead, now, input.labels),
      ...staged.map((agent) => agentStage(agent, now, input.labels)),
    ],
    stageNote: offStageNote(input.agents.length - staged.length),
    timeline: timelineRows(
      segments,
      input.agents,
      now,
      blockWidth,
      turnCounts,
    ).map((row) => ({ text: timelineLine(row), hasData: row.hasData })),
    visibility: visibility(input.lead, input.agents).map((row) => ({
      head: visibilityHead(row, blockWidth),
      counts: visibilityCounts(row, blockWidth),
    })),
    log: input.log
      .slice(-logLinesFor(input.rows, isTwoColumns))
      .map(logLineText),
  };
}
