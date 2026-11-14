import type { AgentInfo } from 'claude-code';

import type {
  AgentNode,
  AgentRunStatus,
  AgentsRegistry,
  EffortValue,
  FlowLogEntry,
  LeadNode,
  LogTone,
  SessionSegment,
} from '../../types/index';

export const MAX_AGENTS = 20;
export const MAX_LOG = 30;
export const RETURN_FLOW_MS = 6000;
export const LEAD_ACTOR = 'lead';
export const MAX_SEGMENTS_PER_ACTOR = 12;
export const MAX_SEGMENTS = 150;

const MS_PER_SECOND = 1000;

const FINAL_STATUS: Record<string, AgentRunStatus> = {
  answer: 'completed',
  error: 'failed',
  refusal: 'failed',
  aborted: 'killed',
};

const FINAL_TONE: Record<string, LogTone> = {
  completed: 'success',
  failed: 'error',
  killed: 'warning',
};

export const FINAL_STATUSES: readonly AgentRunStatus[] = [
  'completed',
  'failed',
  'killed',
];

const ACTIVE_STATUSES: readonly AgentRunStatus[] = [
  'running',
  'pending',
  'waiting',
];

const RESTING_STATUSES: readonly AgentRunStatus[] = [...FINAL_STATUSES, 'idle'];

export type AgentEvent =
  | {
      kind: 'spawn';
      at: number;
      id: string;
      type: string;
      name: string | null;
      description: string;
      model: string;
      parentId: string | null;
      background: boolean;
    }
  | { kind: 'denied'; at: number; type: string; reason: string }
  | { kind: 'start'; at: number; agentId: string | null; turnId: string | null }
  | {
      kind: 'step';
      agentId: string | null;
      model: string;
      effort: EffortValue;
    }
  | { kind: 'tool'; agentId: string | null; tool: string }
  | {
      kind: 'complete';
      at: number;
      agentId: string | null;
      turnId: string | null;
      reason: string;
      durationMs: number;
      tokensIn: number;
      tokensOut: number;
    }
  | { kind: 'message'; at: number; agentId: string }
  | { kind: 'reconcile'; at: number; listed: readonly AgentInfo[] };

export const emptyLead = (): LeadNode => ({
  model: null,
  effort: null,
  status: 'idle',
  turnStartedAt: null,
  stepCount: 0,
  toolCount: 0,
  lastTool: null,
  tokensIn: 0,
  tokensOut: 0,
  turnCount: 0,
  turnId: null,
});

export const emptyRegistry = (): AgentsRegistry => ({
  lead: emptyLead(),
  agents: [],
  log: [],
  segments: [],
});

const isNode = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isStringOrNull = (value: unknown): boolean =>
  value === null || typeof value === 'string';

const isSegment = (value: unknown): value is SessionSegment =>
  isNode(value) &&
  typeof value.actor === 'string' &&
  isStringOrNull(value.turnId) &&
  typeof value.start === 'number' &&
  (value.end === null || typeof value.end === 'number') &&
  isStringOrNull(value.reason);

const isLead = (value: unknown): value is LeadNode =>
  isNode(value) &&
  typeof value.status === 'string' &&
  typeof value.tokensIn === 'number' &&
  typeof value.tokensOut === 'number' &&
  typeof value.turnCount === 'number' &&
  isStringOrNull(value.turnId);

/**
 * Accepts a stored registry only when the lead, every agent, every log line and every segment have the fields the panel reads.
 */
export const isRegistry = (value: unknown): value is AgentsRegistry =>
  isNode(value) &&
  isLead(value.lead) &&
  Array.isArray(value.agents) &&
  value.agents.every(
    (agent) =>
      isNode(agent) &&
      typeof agent.id === 'string' &&
      typeof agent.type === 'string' &&
      typeof agent.description === 'string' &&
      typeof agent.status === 'string' &&
      typeof agent.startedAt === 'number' &&
      typeof agent.turnCount === 'number',
  ) &&
  Array.isArray(value.log) &&
  value.log.every(
    (line) =>
      isNode(line) &&
      typeof line.actor === 'string' &&
      typeof line.action === 'string' &&
      typeof line.at === 'number',
  ) &&
  Array.isArray(value.segments) &&
  value.segments.every(isSegment);

const TEXT_MAX = 120;

const clipText = (text: string): string =>
  text.length <= TEXT_MAX ? text : `${text.slice(0, TEXT_MAX - 1)}…`;

export const isActive = (agent: AgentNode): boolean =>
  ACTIVE_STATUSES.includes(agent.status);

export const isReturning = (agent: AgentNode, now: number): boolean =>
  !isActive(agent) &&
  agent.endedAt !== null &&
  now - agent.endedAt < RETURN_FLOW_MS;

const byStart = (left: AgentNode, right: AgentNode): number =>
  left.startedAt - right.startedAt;

/**
 * Agents drawn on the stage: the active ones by start time, then those that just stopped and are still animating the return to the lead.
 */
export const onStage = (
  agents: readonly AgentNode[],
  now: number,
): AgentNode[] => [
  ...agents.filter(isActive).sort(byStart),
  ...agents.filter((agent) => isReturning(agent, now)),
];

export const plural = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

export const offStageNote = (hidden: number): string | null =>
  hidden <= 0
    ? null
    : `${plural(
        hidden,
        'fora do palco (concluído ou ocioso)',
        'fora do palco (concluídos ou ociosos)',
      )} · ver log da sessão`;

const isEnded = (agent: AgentNode): boolean =>
  RESTING_STATUSES.includes(agent.status);

function dropExcess(agents: AgentNode[]): AgentNode[] {
  let excess = agents.length - MAX_AGENTS;
  if (excess <= 0) return agents;
  const dropped = new Set<string>();
  for (const pick of [isEnded, () => true]) {
    for (const agent of agents) {
      if (excess > 0 && !dropped.has(agent.id) && pick(agent)) {
        dropped.add(agent.id);
        excess -= 1;
      }
    }
  }
  return agents.filter((agent) => !dropped.has(agent.id));
}

function keepNewestPerActor(
  segments: readonly SessionSegment[],
): SessionSegment[] {
  const seen = new Map<string, number>();
  const kept: SessionSegment[] = [];
  for (const segment of [...segments].reverse()) {
    const count = seen.get(segment.actor) ?? 0;
    seen.set(segment.actor, count + 1);
    if (count < MAX_SEGMENTS_PER_ACTOR) kept.push(segment);
  }
  return kept.reverse();
}

function capTotal(segments: SessionSegment[]): SessionSegment[] {
  let excess = segments.length - MAX_SEGMENTS;
  return segments.filter((segment) => {
    if (segment.end === null || excess <= 0) return true;
    excess -= 1;
    return false;
  });
}

function pruneSegments(
  segments: readonly SessionSegment[],
  agents: readonly AgentNode[],
): SessionSegment[] {
  const actors = new Set([LEAD_ACTOR, ...agents.map((agent) => agent.id)]);
  const known = segments.filter((segment) => actors.has(segment.actor));
  return capTotal(keepNewestPerActor(known));
}

export function trim(registry: AgentsRegistry): AgentsRegistry {
  const agents = dropExcess(registry.agents);
  return {
    ...registry,
    agents,
    log: registry.log.slice(-MAX_LOG),
    segments: pruneSegments(registry.segments, agents),
  };
}

const withLog = (
  registry: AgentsRegistry,
  entry: FlowLogEntry,
): AgentsRegistry => ({ ...registry, log: [...registry.log, entry] });

const entry = (
  at: number,
  actor: string,
  action: string,
  outcome: string | null,
  tone: LogTone,
): FlowLogEntry => ({ at, actor, action, outcome, tone });

const patchAgent = (
  registry: AgentsRegistry,
  id: string,
  patch: (agent: AgentNode) => AgentNode,
): AgentsRegistry =>
  registry.agents.some((agent) => agent.id === id)
    ? {
        ...registry,
        agents: registry.agents.map((agent) =>
          agent.id === id ? patch(agent) : agent,
        ),
      }
    : registry;

const patchLead = (
  registry: AgentsRegistry,
  patch: (lead: LeadNode) => LeadNode,
): AgentsRegistry => ({ ...registry, lead: patch(registry.lead) });

function endOpenSegments(
  segments: readonly SessionSegment[],
  actor: string,
  end: number,
  reason: string,
): SessionSegment[] {
  return segments.map((segment) =>
    segment.actor === actor && segment.end === null
      ? { ...segment, end, reason }
      : segment,
  );
}

function openSegment(
  registry: AgentsRegistry,
  actor: string,
  event: Extract<AgentEvent, { kind: 'start' }>,
): AgentsRegistry {
  const closed = endOpenSegments(
    registry.segments,
    actor,
    event.at,
    'superseded',
  );
  const opened = {
    actor,
    turnId: event.turnId,
    start: event.at,
    end: null,
    reason: null,
  };
  return { ...registry, segments: [...closed, opened] };
}

function matchesOpen(
  segment: SessionSegment,
  actor: string,
  turnId: string | null,
): boolean {
  return (
    segment.actor === actor &&
    segment.end === null &&
    (turnId === null || segment.turnId === turnId)
  );
}

function lastIndexWhere(
  segments: readonly SessionSegment[],
  test: (segment: SessionSegment) => boolean,
): number {
  for (let at = segments.length - 1; at >= 0; at -= 1) {
    const segment = segments[at];
    if (segment !== undefined && test(segment)) return at;
  }
  return -1;
}

function closeTarget(
  segments: readonly SessionSegment[],
  actor: string,
  turnId: string | null,
): number {
  const open = lastIndexWhere(segments, (segment) =>
    matchesOpen(segment, actor, turnId),
  );
  if (open >= 0 || turnId === null) return open;
  return lastIndexWhere(
    segments,
    (segment) => segment.actor === actor && segment.turnId === turnId,
  );
}

function closeSegment(
  registry: AgentsRegistry,
  actor: string,
  event: Extract<AgentEvent, { kind: 'complete' }>,
): AgentsRegistry {
  const reason = clipText(event.reason);
  const index = closeTarget(registry.segments, actor, event.turnId);
  if (index < 0) {
    const start = Math.max(0, event.at - event.durationMs);
    const added = { actor, turnId: event.turnId, start, end: event.at, reason };
    return { ...registry, segments: [...registry.segments, added] };
  }
  const segments = registry.segments.map((segment, at) =>
    at === index ? { ...segment, end: event.at, reason } : segment,
  );
  return { ...registry, segments };
}

const seconds = (ms: number): string =>
  `${Math.max(0, Math.round(ms / MS_PER_SECOND))}s`;

const newNode = (event: Extract<AgentEvent, { kind: 'spawn' }>): AgentNode => ({
  id: event.id,
  type: event.type,
  name: event.name,
  description: clipText(event.description),
  model: event.model,
  effort: null,
  parentId: event.parentId,
  background: event.background,
  status: 'running',
  startedAt: event.at,
  endedAt: null,
  stepCount: 0,
  toolCount: 0,
  lastTool: null,
  tokensIn: 0,
  tokensOut: 0,
  turnCount: 0,
  reason: null,
});

const actorOf = (registry: AgentsRegistry, parentId: string | null): string =>
  registry.agents.find((agent) => agent.id === parentId)?.type ?? 'lead';

export function recordSpawn(
  registry: AgentsRegistry,
  event: Extract<AgentEvent, { kind: 'spawn' }>,
): AgentsRegistry {
  const known = registry.agents.some((agent) => agent.id === event.id);
  const agents = known ? registry.agents : [...registry.agents, newNode(event)];
  const actor = actorOf(registry, event.parentId);
  return withLog(
    { ...registry, agents },
    entry(event.at, actor, 'delegou', `→ ${event.type}`, 'info'),
  );
}

export function recordDenied(
  registry: AgentsRegistry,
  event: Extract<AgentEvent, { kind: 'denied' }>,
): AgentsRegistry {
  const outcome = clipText(`recusado: ${event.reason}`);
  return withLog(
    registry,
    entry(event.at, 'lead', 'delegou', outcome, 'error'),
  );
}

export function recordStart(
  registry: AgentsRegistry,
  event: Extract<AgentEvent, { kind: 'start' }>,
): AgentsRegistry {
  const { agentId } = event;
  if (agentId === null)
    return openSegment(
      patchLead(registry, (lead) => ({
        ...lead,
        status: 'running',
        turnStartedAt: event.at,
        turnId: event.turnId,
      })),
      LEAD_ACTOR,
      event,
    );
  const started = patchAgent(registry, agentId, (agent) => ({
    ...agent,
    status: 'running',
    endedAt: null,
  }));
  return registry.agents.some((agent) => agent.id === agentId)
    ? openSegment(started, agentId, event)
    : started;
}

export function recordStep(
  registry: AgentsRegistry,
  event: Extract<AgentEvent, { kind: 'step' }>,
): AgentsRegistry {
  if (event.agentId === null)
    return patchLead(registry, (lead) => ({
      ...lead,
      model: event.model,
      effort: event.effort,
      stepCount: lead.stepCount + 1,
    }));
  return patchAgent(registry, event.agentId, (agent) => ({
    ...agent,
    model: event.model,
    effort: event.effort,
    stepCount: agent.stepCount + 1,
  }));
}

export function recordTool(
  registry: AgentsRegistry,
  event: Extract<AgentEvent, { kind: 'tool' }>,
): AgentsRegistry {
  if (event.agentId === null)
    return patchLead(registry, (lead) => ({
      ...lead,
      toolCount: lead.toolCount + 1,
      lastTool: event.tool,
    }));
  return patchAgent(registry, event.agentId, (agent) => ({
    ...agent,
    toolCount: agent.toolCount + 1,
    lastTool: event.tool,
  }));
}

function completeAgent(
  registry: AgentsRegistry,
  agentId: string,
  event: Extract<AgentEvent, { kind: 'complete' }>,
): AgentsRegistry {
  const status = FINAL_STATUS[event.reason] ?? 'failed';
  const node = registry.agents.find((agent) => agent.id === agentId);
  const done = patchAgent(registry, agentId, (agent) => ({
    ...agent,
    status,
    endedAt: event.at,
    reason: clipText(event.reason),
    tokensIn: agent.tokensIn + event.tokensIn,
    tokensOut: agent.tokensOut + event.tokensOut,
    turnCount: agent.turnCount + 1,
  }));
  if (node === undefined) return done;
  const closed = closeSegment(done, agentId, event);
  const action =
    status === 'completed'
      ? 'concluiu'
      : status === 'killed'
        ? 'interrompido'
        : 'falhou';
  return withLog(
    closed,
    entry(
      event.at,
      node.type,
      action,
      seconds(event.durationMs),
      FINAL_TONE[status] ?? 'muted',
    ),
  );
}

export function recordComplete(
  registry: AgentsRegistry,
  event: Extract<AgentEvent, { kind: 'complete' }>,
): AgentsRegistry {
  if (event.agentId !== null)
    return completeAgent(registry, event.agentId, event);
  const idle = patchLead(registry, (lead) => ({
    ...lead,
    status: 'idle',
    tokensIn: lead.tokensIn + event.tokensIn,
    tokensOut: lead.tokensOut + event.tokensOut,
    turnCount: lead.turnCount + 1,
    turnId: null,
  }));
  return closeSegment(idle, LEAD_ACTOR, event);
}

const asStatus = (status: string): AgentRunStatus =>
  (
    [
      'pending',
      'running',
      'waiting',
      'idle',
      'completed',
      'failed',
      'killed',
    ] as const
  ).find((known) => known === status) ?? 'running';

const nodeFromInfo = (info: AgentInfo, at: number): AgentNode => ({
  id: info.id,
  type: info.type,
  name: info.name ?? null,
  description: clipText(info.description),
  model: null,
  effort: null,
  parentId: info.parentId ?? null,
  background: false,
  status: asStatus(info.status),
  startedAt: at,
  endedAt: RESTING_STATUSES.includes(asStatus(info.status)) ? at : null,
  stepCount: 0,
  toolCount: 0,
  lastTool: null,
  tokensIn: 0,
  tokensOut: 0,
  turnCount: 0,
  reason: null,
});

const isFullOfFinal = (
  registry: AgentsRegistry,
  status: AgentRunStatus,
): boolean =>
  RESTING_STATUSES.includes(status) && registry.agents.length >= MAX_AGENTS;

const isFinal = (status: AgentRunStatus): boolean =>
  FINAL_STATUSES.includes(status);

function settleAgent(
  registry: AgentsRegistry,
  known: AgentNode,
  status: AgentRunStatus,
  at: number,
): AgentsRegistry {
  const endedAt = RESTING_STATUSES.includes(status)
    ? (known.endedAt ?? at)
    : null;
  const patched = patchAgent(registry, known.id, (agent) => ({
    ...agent,
    status,
    endedAt,
  }));
  const settled =
    endedAt === null
      ? patched
      : {
          ...patched,
          segments: endOpenSegments(
            patched.segments,
            known.id,
            endedAt,
            status,
          ),
        };
  const wentIdle = status === 'idle' && isActive(known);
  return wentIdle
    ? withLog(settled, entry(at, known.type, 'ficou ocioso', null, 'muted'))
    : settled;
}

function reconcileOne(
  registry: AgentsRegistry,
  info: AgentInfo,
  at: number,
): AgentsRegistry {
  const status = asStatus(info.status);
  const known = registry.agents.find((agent) => agent.id === info.id);
  if (known === undefined && isFullOfFinal(registry, status)) return registry;
  if (known === undefined)
    return withLog(
      { ...registry, agents: [...registry.agents, nodeFromInfo(info, at)] },
      entry(at, info.type, 'detectado', null, 'muted'),
    );
  if (known.status === status) return registry;
  if (status === 'idle' && isFinal(known.status)) return registry;
  return settleAgent(registry, known, status, at);
}

export function reconcile(
  registry: AgentsRegistry,
  event: Extract<AgentEvent, { kind: 'reconcile' }>,
): AgentsRegistry {
  return event.listed.reduce(
    (current, info) => reconcileOne(current, info, event.at),
    registry,
  );
}

export function recordMessage(
  registry: AgentsRegistry,
  event: Extract<AgentEvent, { kind: 'message' }>,
): AgentsRegistry {
  const target =
    registry.agents.find((agent) => agent.id === event.agentId)?.type ??
    'agente';
  return withLog(
    registry,
    entry(event.at, 'você', 'mensagem enviada', `→ ${target}`, 'info'),
  );
}

export function applyEvent(
  registry: AgentsRegistry,
  event: AgentEvent,
): AgentsRegistry {
  switch (event.kind) {
    case 'spawn':
      return recordSpawn(registry, event);
    case 'denied':
      return recordDenied(registry, event);
    case 'start':
      return recordStart(registry, event);
    case 'step':
      return recordStep(registry, event);
    case 'tool':
      return recordTool(registry, event);
    case 'complete':
      return recordComplete(registry, event);
    case 'message':
      return recordMessage(registry, event);
    case 'reconcile':
      return reconcile(registry, event);
  }
}

export function applyAll(
  registry: AgentsRegistry,
  events: readonly AgentEvent[],
): AgentsRegistry {
  const next = events.reduce(
    (current, event) => applyEvent(current, event),
    registry,
  );
  return next === registry ? registry : trim(next);
}
