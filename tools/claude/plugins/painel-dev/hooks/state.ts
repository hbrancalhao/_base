import { atom, read, update } from 'claude-code';
import type { EngineInterface, SessionMeasureInput, Timer } from 'claude-code';

import type {
  AgentsRegistry,
  Collected,
  ComplexityLevel,
  GitSnapshot,
  GoalSnapshot,
  LocalEnvSnapshot,
  PanelSize,
  PrSnapshot,
  TabId,
  UsageSnapshot,
} from '../types/index';
import { DEFAULT_FLOW_CONFIG, collectFlow } from './data/flow';
import { collectGit } from './data/git';
import { collectGoal } from './data/goal';
import { isPaneOpen } from './data/host';
import { collectLocalEnv } from './data/local-env';
import { collectPr } from './data/pr';
import { collectSession } from './data/session';
import { readUsage, toUsage } from './data/usage';
import { ciToast } from './extras/ci';
import { applyAll, emptyRegistry, isRegistry } from './lib/agents';
import type { AgentEvent } from './lib/agents';
import { TABS } from './ui/kit';
import type { PanelData } from './ui/props';

const DEFAULT_TAB: TabId = 'agents';
const DEFAULT_SIZE: PanelSize = 'normal';

const tabState = atom(
  { plugin: 'painel-dev', key: 'tab' } as const,
  DEFAULT_TAB,
  { shape: 'tab-3' },
);
const sizeState = atom(
  { plugin: 'painel-dev', key: 'size' } as const,
  DEFAULT_SIZE,
  { shape: 'size-1' },
);
const triageState = atom({ plugin: 'painel-dev', key: 'triage' } as const, '');
const gitState = atom({ plugin: 'painel-dev', key: 'git' } as const, null, {
  shape: 'git-3',
});
const prState = atom({ plugin: 'painel-dev', key: 'pr' } as const, null, {
  shape: 'pr-2',
});
const goalState = atom({ plugin: 'painel-dev', key: 'goal' } as const, null, {
  shape: 'goal-3',
});
const sessionState = atom(
  { plugin: 'painel-dev', key: 'session' } as const,
  null,
  { shape: 'session-2' },
);
const flowConfigState = atom(
  { plugin: 'painel-dev', key: 'flowConfig' } as const,
  null,
  { shape: 'flow-config-1' },
);
const localEnvState = atom(
  { plugin: 'painel-dev', key: 'localEnv' } as const,
  null,
  { shape: 'local-env-2' },
);
const previousCiState = atom(
  { plugin: 'painel-dev', key: 'previousCi' } as const,
  null,
  { shape: 'previous-ci-2' },
);
const contextState = atom(
  { plugin: 'painel-dev', key: 'contextPercent' } as const,
  null,
);

const usageState = atom({ plugin: 'painel-dev', key: 'usage' } as const, null, {
  shape: 'usage-1',
});

const agentsState = atom(
  { plugin: 'painel-dev', key: 'agents' } as const,
  null,
  { shape: 'agents-2' },
);

const AGENTS_FLUSH_MS = 300;
const MAX_PENDING_EVENTS = 500;

let inFlight: Promise<void> | null = null;
let isRerunQueued = false;
let pendingEvents: AgentEvent[] = [];
let isFlushScheduled = false;
let flushTimer: Timer | null = null;
let flushChain: Promise<void> = Promise.resolve();
let clientFault: string | null = null;

export function setClientFault(reason: string | null): void {
  clientFault = reason;
}

async function writeAgents(
  $: EngineInterface,
  events: readonly AgentEvent[],
): Promise<void> {
  const stored = await read($, agentsState);
  const known = isRegistry(stored) ? stored : emptyRegistry();
  if (applyAll(known, events) === known) return;
  await update($, agentsState, (current) => {
    const base = isRegistry(current) ? current : emptyRegistry();
    const next = applyAll(base, events);
    return next === base ? current : next;
  });
}

function flushAgents($: EngineInterface): Promise<void> {
  flushTimer?.cancel();
  flushTimer = null;
  isFlushScheduled = false;
  const events = pendingEvents;
  pendingEvents = [];
  flushChain = flushChain
    .then(() => (events.length > 0 ? writeAgents($, events) : undefined))
    .catch(() => undefined);
  return flushChain;
}

/**
 * Queues an event for the agents registry. Never throws: tracking must not
 * break the call it observes. Events are written together by one delayed
 * write, so a burst of steps and tool calls costs one redraw.
 */
export function trackAgentEvent($: EngineInterface, event: AgentEvent): void {
  try {
    pendingEvents.push(event);
    const isOverflow = pendingEvents.length > MAX_PENDING_EVENTS;
    if (isOverflow) pendingEvents = pendingEvents.slice(-MAX_PENDING_EVENTS);
    if (isFlushScheduled && !isOverflow) return;
    flushTimer?.cancel();
    isFlushScheduled = true;
    flushTimer = $.clock.after(AGENTS_FLUSH_MS, () => void flushAgents($));
  } catch {
    flushTimer = null;
    isFlushScheduled = false;
  }
}

async function reconcileAgents($: EngineInterface): Promise<void> {
  const listed = await $.agent.list().catch(() => []);
  const at = await $.clock.now();
  trackAgentEvent($, { kind: 'reconcile', at, listed });
  await flushAgents($);
}

/**
 * Drops the agents registry and any event still queued for it.
 */
export async function clearAgents($: EngineInterface): Promise<void> {
  pendingEvents = [];
  await flushChain;
  await update($, agentsState, () => null);
}

async function announceCiTransition(
  $: EngineInterface,
  pr: Collected<PrSnapshot>,
): Promise<void> {
  if (!pr.isOk) return;
  const previous = await read($, previousCiState);
  const current = pr.data ? { number: pr.data.number, ci: pr.data.ci } : null;
  await update($, previousCiState, () => current);
  const toast = ciToast(previous, pr.data);
  if (toast) $.ui.toast(toast);
}

const isTab = (value: unknown): value is TabId =>
  TABS.some((tab) => tab.id === value);

const isSize = (value: unknown): value is PanelSize =>
  value === 'normal' || value === 'full';

const okData = <T>(snap: Collected<T> | null): T | null =>
  snap?.isOk ? snap.data : null;

const newest = (
  previous: UsageSnapshot | null,
  next: UsageSnapshot,
): UsageSnapshot => (previous && previous.at >= next.at ? previous : next);

async function keepNewestUsage(
  $: EngineInterface,
  usage: UsageSnapshot,
): Promise<void> {
  await update($, usageState, (current) => newest(current, usage));
}

async function collectLocalEnvWhenOpen(
  $: EngineInterface,
): Promise<Collected<LocalEnvSnapshot> | null> {
  return (await isPaneOpen($)) ? collectLocalEnv($) : null;
}

async function collectAndStore($: EngineInterface): Promise<void> {
  const [git, pr, goal, session, flowConfig, localEnv, usage] =
    await Promise.all([
      collectGit($),
      collectPr($),
      collectGoal($),
      collectSession($),
      collectFlow($),
      collectLocalEnvWhenOpen($),
      readUsage($),
    ]);
  await Promise.all([
    update($, gitState, () => git),
    update($, prState, () => pr),
    update($, goalState, () => goal),
    update($, sessionState, () => session),
    update($, flowConfigState, () => flowConfig),
    localEnv ? update($, localEnvState, () => localEnv) : undefined,
    usage ? keepNewestUsage($, usage) : undefined,
  ]);
  await announceCiTransition($, pr);
  await reconcileAgents($).catch(() => undefined);
}

async function drainRefreshes($: EngineInterface): Promise<void> {
  try {
    do {
      isRerunQueued = false;
      await collectAndStore($);
    } while (isRerunQueued);
  } finally {
    inFlight = null;
  }
}

/**
 * Collects git, PR, goal, session, flow config and local env in parallel and
 * stores the snapshots in `$.state`. A call made while another runs queues one
 * more pass after it and resolves only when that pass is done, so a change
 * made mid-collection is never lost and the caller reads fresh state.
 */
export function refreshAll($: EngineInterface): Promise<void> {
  if (inFlight) {
    isRerunQueued = true;
    return inFlight;
  }
  inFlight = drainRefreshes($);
  return inFlight;
}

export async function readAgents(
  $: EngineInterface,
): Promise<AgentsRegistry | null> {
  const stored = await read($, agentsState);
  return isRegistry(stored) ? stored : null;
}

export async function readPanelData(
  $: EngineInterface,
  tab: TabId,
): Promise<Omit<PanelData, 'canAbortLead'>> {
  const [git, pr, session, flowConfig, localEnv, usage] = await Promise.all([
    read($, gitState),
    read($, prState),
    read($, sessionState),
    read($, flowConfigState),
    read($, localEnvState),
    read($, usageState),
  ]);
  return {
    git,
    pr,
    session,
    flowConfig,
    localEnv,
    usage,
    contextPercent: await read($, contextState),
    agents: tab === 'agents' || tab === 'session' ? await readAgents($) : null,
    clientFault,
    triage: await read($, triageState),
    size: await readSize($),
    now: await $.clock.now(),
  };
}

export async function readLevels(
  $: EngineInterface,
): Promise<readonly ComplexityLevel[]> {
  const config = await read($, flowConfigState);
  return config?.isOk ? config.data.levels : [];
}

export async function readFlowCommands(
  $: EngineInterface,
): Promise<readonly string[]> {
  const config = await read($, flowConfigState);
  const commands = config?.isOk
    ? config.data.commands
    : DEFAULT_FLOW_CONFIG.commands;
  return commands.map((command) => command.name);
}

export async function readTab($: EngineInterface): Promise<TabId> {
  const tab = await read($, tabState);
  return isTab(tab) ? tab : DEFAULT_TAB;
}

export async function readSize($: EngineInterface): Promise<PanelSize> {
  try {
    const size = await read($, sizeState);
    return isSize(size) ? size : DEFAULT_SIZE;
  } catch {
    return DEFAULT_SIZE;
  }
}

export async function setSize(
  $: EngineInterface,
  size: PanelSize,
): Promise<void> {
  await update($, sizeState, () => size);
}

export async function readGit($: EngineInterface): Promise<GitSnapshot | null> {
  const git = await read($, gitState);
  return git?.isOk ? git.data : null;
}

export async function readContext($: EngineInterface): Promise<number | null> {
  return read($, contextState);
}

export async function setTab($: EngineInterface, tab: TabId): Promise<void> {
  await update($, tabState, () => tab);
}

export async function setTriage(
  $: EngineInterface,
  text: string,
): Promise<void> {
  await update($, triageState, () => text);
}

export async function setContext(
  $: EngineInterface,
  percent: number | null,
): Promise<void> {
  await update($, contextState, () => percent);
}

export async function clearUsage($: EngineInterface): Promise<void> {
  await update($, usageState, () => null);
}

export async function storeUsage(
  $: EngineInterface,
  input: SessionMeasureInput,
): Promise<void> {
  const startedAt = (await readUsage($))?.startedAt ?? null;
  const snapshot = toUsage(input, await $.clock.now(), startedAt);
  await update($, usageState, () => snapshot);
}

export async function readFooterInput($: EngineInterface): Promise<{
  isLoading: boolean;
  git: GitSnapshot | null;
  pr: PrSnapshot | null;
  isPrKnown: boolean;
  contextPercent: number | null;
}> {
  const [git, pr, contextPercent] = await Promise.all([
    read($, gitState),
    read($, prState),
    read($, contextState),
  ]);
  return {
    isLoading: git === null,
    git: okData(git),
    pr: okData(pr),
    isPrKnown: pr?.isOk === true,
    contextPercent,
  };
}

export async function readSummaryInput($: EngineInterface): Promise<{
  git: GitSnapshot | null;
  pr: PrSnapshot | null;
  isPrKnown: boolean;
  goal: GoalSnapshot | null;
  ageSeconds: number | null;
}> {
  const [git, pr, goal, now] = await Promise.all([
    read($, gitState),
    read($, prState),
    read($, goalState),
    $.clock.now(),
  ]);
  const times = [git, pr, goal].flatMap((snap) => (snap ? [snap.at] : []));
  return {
    git: okData(git),
    pr: okData(pr),
    isPrKnown: pr?.isOk === true,
    goal: okData(goal),
    ageSeconds:
      times.length === 0
        ? null
        : Math.max(0, Math.round((now - Math.max(...times)) / 1000)),
  };
}

export async function readPr($: EngineInterface): Promise<PrSnapshot | null> {
  return okData(await read($, prState));
}
