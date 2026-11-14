import type {
  AgentSpawnInput,
  AgentSpawnResult,
  EngineInterface,
  Register,
  Timer,
  TurnCompleteInput,
} from 'claude-code';

import type { PanelSize, TabId } from '../types/index';
import { fetchOrigin } from './data/git';
import { clearLastCommand, rememberCommand } from './data/session';
import {
  PANE_ID,
  PANE_TITLE,
  isPaneOpen,
  openPane,
  rememberViewport,
} from './data/host';
import { AlertBand } from './extras/band';
import { FooterEntry } from './extras/footer';
import { footerParts } from './extras/status';
import { summaryText } from './extras/summary';
import { bandAlerts } from './lib/alerts';
import {
  PANEL_ARGUMENT_HINT,
  parsePanelArgument,
  validArgumentsText,
} from './lib/command-args';
import type { PanelArgument } from './lib/command-args';
import { askArgs, confirmAndRun, guidedTriage, portsFor } from './lib/send';
import type { ArgCommand, SendOutcome } from './lib/send';
import { FULL_REPLY } from './lib/pane';
import { toastFor } from './lib/toasts';
import {
  clearAgents,
  clearUsage,
  readContext,
  readFlowCommands,
  readFooterInput,
  readGit,
  readLevels,
  readPanelData,
  readPr,
  readSize,
  readSummaryInput,
  readTab,
  refreshAll,
  setContext,
  setClientFault,
  setSize,
  setTab,
  setTriage,
  storeUsage,
  trackAgentEvent,
} from './state';
import { TABS } from './ui/kit';
import type { PanelActions } from './ui/props';
import { GUIDE_MARKDOWN } from './views/guide';
import { PanelShell } from './views/shell';

const REFRESH_DELAY_MS = 300;
const REFRESH_INTERVAL_MS = 60_000;
const STATUS_WAIT_MS = 6000;
const NO_VIEW = 'não foi possível trocar a vista';
const NO_SEND = 'não foi possível enviar a mensagem';
const TURN_ENDED = 'o turno já terminou';
const AGENT_ENDED = 'agente encerrado: não recebe mensagem';
const MESSAGE_SENT = 'mensagem enviada';
const ABORT_LABEL = 'Interromper';
const ABORT_CANCEL = 'Cancelar';
const RECEIVING_STATUSES: readonly string[] = ['running', 'waiting', 'idle'];
const GIT_OR_GH =
  /(?:^|[;&|(]|\$\()\s*(?:[A-Za-z_]\w*=\S*\s+)*(?:git|gh)(?=\s|$)/m;

let timer: Timer | null = null;
let leadTurnId: string | null = null;

function refreshSafely($: EngineInterface, delayMs: number): void {
  $.clock.after(delayMs, () => void refreshAll($).catch(() => undefined));
}

async function tick($: EngineInterface): Promise<void> {
  if (await isPaneOpen($)) await refreshAll($);
  else stopTimer();
}

function stopTimer(): void {
  timer?.cancel();
  timer = null;
}

function ensureTimer($: EngineInterface): void {
  timer ??= $.clock.every(
    REFRESH_INTERVAL_MS,
    () => void tick($).catch(() => undefined),
  );
}

async function refreshWithin(
  $: EngineInterface,
  budgetMs: number,
): Promise<boolean> {
  const wait = new AbortController();
  const done = refreshAll($).then(
    () => true,
    () => true,
  );
  const late = $.clock.sleep(budgetMs, { signal: wait.signal }).then(
    () => false,
    () => false,
  );
  try {
    return await Promise.race([done, late]);
  } finally {
    wait.abort();
  }
}

async function statusReply($: EngineInterface): Promise<{ text: string }> {
  const isFresh = await refreshWithin($, STATUS_WAIT_MS);
  const input = await readSummaryInput($);
  const staleSeconds = isFresh ? null : input.ageSeconds;
  return { text: summaryText({ ...input, staleSeconds }) };
}

async function traceSpawn(
  $: EngineInterface,
  e: AgentSpawnInput,
  spawned: AgentSpawnResult,
): Promise<void> {
  try {
    const at = await $.clock.now();
    if (spawned.deny !== undefined)
      trackAgentEvent($, {
        kind: 'denied',
        at,
        type: e.subagentType,
        reason: spawned.deny,
      });
    else if (spawned.agentId !== undefined)
      trackAgentEvent($, {
        kind: 'spawn',
        at,
        id: spawned.agentId,
        type: e.subagentType,
        name: e.name ?? null,
        description: e.description,
        model: spawned.model,
        parentId: e.parentAgentId ?? null,
        background: e.background,
      });
  } catch {
    return;
  }
}

async function traceStart(
  $: EngineInterface,
  agentId: string | undefined,
  turnId: string | undefined,
): Promise<void> {
  try {
    const at = await $.clock.now();
    trackAgentEvent($, {
      kind: 'start',
      at,
      agentId: agentId ?? null,
      turnId: turnId ?? null,
    });
  } catch {
    return;
  }
}

async function traceComplete(
  $: EngineInterface,
  e: TurnCompleteInput,
): Promise<void> {
  try {
    const at = await $.clock.now();
    trackAgentEvent($, {
      kind: 'complete',
      at,
      agentId: e.agentId ?? null,
      turnId: e.turnId ?? null,
      reason: e.reason,
      durationMs: e.durationMs,
      tokensIn: e.usage?.input_tokens ?? 0,
      tokensOut: e.usage?.output_tokens ?? 0,
    });
  } catch {
    return;
  }
}

const sizeReply = (size: PanelSize): string =>
  size === 'full' ? FULL_REPLY : 'Painel em tamanho normal.';

async function applySize($: EngineInterface, size: PanelSize): Promise<void> {
  await setSize($, size).catch(() => undefined);
  await openPane($, size, { isResize: true });
}

async function toggleSize($: EngineInterface): Promise<PanelSize> {
  const next = (await readSize($)) === 'full' ? 'normal' : 'full';
  await applySize($, next);
  return next;
}

const tabLabel = (tab: TabId): string =>
  TABS.find((known) => known.id === tab)?.label ?? tab;

const replyFor = (parsed: PanelArgument): string => {
  if (parsed.kind === 'tab')
    return `Painel aberto na aba ${tabLabel(parsed.tab)}.`;
  if (parsed.kind === 'unknown')
    return `Argumento desconhecido "${parsed.value}". Válidos: ${validArgumentsText()}.`;
  return 'Painel Dev aberto.';
};

async function openFromArgument(
  $: EngineInterface,
  args: string | undefined,
): Promise<string> {
  const parsed = parsePanelArgument(args);
  if (parsed.kind === 'size') {
    await applySize($, parsed.size);
    return sizeReply(parsed.size);
  }
  if (parsed.kind === 'tab') await setTab($, parsed.tab).catch(() => undefined);
  await openPane($, await readSize($));
  return replyFor(parsed);
}

const isLeadRunning = (): boolean => leadTurnId !== null;

async function refocusPane($: EngineInterface): Promise<void> {
  try {
    if (!(await isPaneOpen($))) return;
    await openPane($, await readSize($), { focus: true });
  } catch {
    return;
  }
}

async function refocusIfStayed(
  $: EngineInterface,
  outcome: SendOutcome,
): Promise<void> {
  if (outcome === 'dismissed' || outcome === 'failed') await refocusPane($);
}

async function sendLine($: EngineInterface, line: string): Promise<void> {
  const outcome = await confirmAndRun(portsFor($), line, {
    isLeadRunning: isLeadRunning(),
  });
  await refocusIfStayed($, outcome);
}

async function runWithArgs(
  $: EngineInterface,
  command: ArgCommand,
): Promise<void> {
  const args = await askArgs(portsFor($), command);
  if (args === null) return refocusPane($);
  await sendLine($, args === '' ? `/${command}` : `/${command} ${args}`);
}

async function triage($: EngineInterface, description: string): Promise<void> {
  const levels = await readLevels($).catch(() => []);
  const outcome = await guidedTriage(portsFor($), levels, description, {
    isLeadRunning: isLeadRunning(),
  });
  await refocusIfStayed($, outcome);
}

async function viewAgent(
  $: EngineInterface,
  agentId: string | null,
): Promise<void> {
  try {
    const shown = await $.ui.view(agentId === null ? {} : { agentId });
    if (shown.deny !== undefined) $.ui.toast(shown.deny);
  } catch {
    $.ui.toast(NO_VIEW);
  }
}

async function sendToAgent(
  $: EngineInterface,
  agentId: string,
  text: string,
): Promise<void> {
  if (text.trim() === '') return;
  try {
    const target = (await $.agent.list()).find((agent) => agent.id === agentId);
    if (target === undefined || !RECEIVING_STATUSES.includes(target.status)) {
      $.ui.toast(AGENT_ENDED);
      return;
    }
    const sent = await $.session.send({ to: { agentId }, text });
    if (!sent.isDelivered) {
      $.ui.toast(sent.reason);
      return;
    }
    trackAgentEvent($, {
      kind: 'message',
      at: await $.clock.now(),
      agentId,
    });
    $.ui.toast(MESSAGE_SENT);
  } catch {
    $.ui.toast(NO_SEND);
  }
}

async function confirmAbort($: EngineInterface): Promise<boolean> {
  try {
    const answer = await $.ui.ask('Interromper o turno do lead?', {
      options: [ABORT_CANCEL, ABORT_LABEL],
      header: ABORT_LABEL,
    });
    return answer === ABORT_LABEL;
  } catch {
    return false;
  }
}

async function abortLead($: EngineInterface): Promise<void> {
  const turnId = leadTurnId;
  if (turnId === null) {
    $.ui.toast(TURN_ENDED);
    return;
  }
  if (!(await confirmAbort($))) return refocusPane($);
  if (leadTurnId !== turnId) {
    $.ui.toast(TURN_ENDED);
    return;
  }
  try {
    await $.turn.abort({ turnId });
  } catch {
    $.ui.toast(TURN_ENDED);
  }
}

function actionsFor($: EngineInterface): PanelActions {
  return {
    run: (text) => void sendLine($, text).catch(() => undefined),
    runWithArgs: (command) =>
      void runWithArgs($, command).catch(() => undefined),
    triage: (description) => void triage($, description).catch(() => undefined),
    viewAgent: (agentId) => void viewAgent($, agentId).catch(() => undefined),
    sendToAgent: (agentId, text) =>
      void sendToAgent($, agentId, text).catch(() => undefined),
    abortLead: () => void abortLead($).catch(() => undefined),
    fill: (text) =>
      void $.prompt.fill({ text, mode: 'replace' }).catch(() => undefined),
    setTriage: (text) => void setTriage($, text).catch(() => undefined),
    setTab: (tab: TabId) => void setTab($, tab).catch(() => undefined),
    toggleSize: () => void toggleSize($).catch(() => undefined),
    refresh: () =>
      void fetchOrigin($)
        .then(() => refreshAll($))
        .catch(() => undefined),
  };
}

async function registerCommands($: EngineInterface): Promise<void> {
  await $.command.register({
    name: 'painel',
    description:
      'Abre o painel Painel Dev (uso, agentes, sessão, git e PR, fluxo e guia)',
    argumentHint: PANEL_ARGUMENT_HINT,
  });
  await $.command.register({
    name: 'painel-guia',
    description: 'Guia rápido do fluxo de trabalho com o Claude Code',
  });
  await $.command.register({
    name: 'painel-status',
    description:
      'Resumo em texto de branch, PR, CI e goal para colar na conversa',
  });
  await $.command.register({
    name: 'painel-sessao',
    description: 'Abre o painel Painel Dev na aba Sessão',
  });
  await $.command.register({
    name: 'painel-tamanho',
    description: 'Alterna o painel entre tamanho normal e cheio',
  });
}

export const register: Register = (on) => {
  on('session.start', async ($, e, next) => {
    leadTurnId = null;
    rememberViewport(null);
    await registerCommands($).catch(() => undefined);
    $.ui.status(undefined);
    refreshSafely($, 0);

    return next(e);
  }).catch(($, e, next) => next(e));

  on('command.run', { command: 'painel' }, async ($, e) => {
    rememberViewport(e.presentation?.columns);
    const text = await openFromArgument($, e.args);
    ensureTimer($);
    refreshSafely($, 0);

    return { text };
  });

  on('command.run', { command: 'painel-sessao' }, async ($, e) => {
    rememberViewport(e.presentation?.columns);
    await setTab($, 'session').catch(() => undefined);
    await openPane($, await readSize($));
    ensureTimer($);
    refreshSafely($, 0);

    return { text: 'Painel aberto na aba Sessão.' };
  });

  on('command.run', { command: 'painel-tamanho' }, async ($, e) => {
    rememberViewport(e.presentation?.columns);
    const size = await toggleSize($);
    ensureTimer($);
    refreshSafely($, 0);

    return { text: sizeReply(size) };
  });

  on('command.run', { command: 'painel-guia' }, () => ({
    text: GUIDE_MARKDOWN,
  }));

  on('command.run', { command: 'painel-status' }, ($) => statusReply($)).catch(
    async ($) => ({ text: summaryText(await readSummaryInput($)) }),
  );

  on('command.run', async ($, e, next) => {
    await readFlowCommands($)
      .then((flow) => rememberCommand($, e.command, flow))
      .catch(() => undefined);

    return next(e);
  }).catch(($, e, next) => next(e));

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const ran = await next(e);
    const branch = (await readGit($))?.branch ?? null;
    const toast = toastFor(e.command, ran, branch);
    if (toast) $.ui.toast(toast);
    if (GIT_OR_GH.test(e.command)) refreshSafely($, REFRESH_DELAY_MS);

    return ran;
  }).catch(($, e, next) => next(e));

  on('agent.spawn', async ($, e, next) => {
    const spawned = await next(e);
    await traceSpawn($, e, spawned);

    return spawned;
  }).catch(($, e, next) => next(e));

  on('turn.start', async ($, e, next) => {
    const started = await next(e);
    if (e.agentId === undefined) leadTurnId = e.turnId;
    await traceStart($, e.agentId, e.turnId);

    return started;
  }).catch(($, e, next) => next(e));

  on('turn.step', async function* ($, e, next) {
    trackAgentEvent($, {
      kind: 'step',
      agentId: e.agentId ?? null,
      model: e.model,
      effort: e.effort ?? null,
    });

    return yield* next(e);
  }).catch(async function* ($, e, next) {
    return yield* next(e);
  });

  on('tool.call', ($, e, next) => {
    trackAgentEvent($, {
      kind: 'tool',
      agentId: e.agentId ?? null,
      tool: e.tool,
    });

    return next(e);
  }).catch(($, e, next) => next(e));

  on('turn.complete', async ($, e, next) => {
    const completed = await next(e);
    if (e.agentId === undefined && e.turnId === leadTurnId) leadTurnId = null;
    await traceComplete($, e);

    return completed;
  }).catch(($, e, next) => next(e));

  on('session.end', async ($, e, next) => {
    if (e.reason === 'clear') {
      leadTurnId = null;
      await Promise.all([clearAgents($), clearUsage($), clearLastCommand($)]);
    }

    return next(e);
  }).catch(($, e, next) => next(e));

  on('ui.fault', ($, e, next) => {
    setClientFault(e.reason);
    $.ui.log(
      `painel-dev: Client ${e.element} falhou (${e.phase}): ${e.reason}`,
    );

    return next(e);
  }).catch(($, e, next) => next(e));

  on('session.measure', async ($, e, next) => {
    await setContext($, e.context.percent ?? null).catch(() => undefined);
    await storeUsage($, e).catch(() => undefined);

    return next(e);
  }).catch(($, e, next) => next(e));

  on('ui.render', { component: 'Pane', requestId: PANE_ID }, async ($, e) => {
    if (e.surface !== 'terminal') {
      const { Text } = $.ui.resolve(e);
      return <Text>{`${PANE_TITLE}: abra o painel no terminal.`}</Text>;
    }
    ensureTimer($);
    const tab = await readTab($);

    return PanelShell({
      ui: $.ui.resolve(e),
      columns: e.props.bodyColumns,
      rows: e.props.scroll.bodyRows,
      placement: e.props.placement === 'inline' ? 'inline' : 'dock',
      isFocused: e.props.isFocused,
      viewAgentId: e.props.view.agentId ?? null,
      data: { ...(await readPanelData($, tab)), canAbortLead: isLeadRunning() },
      actions: actionsFor($),
      tab,
    });
  }).catch(($, e, next) => {
    const { Text } = $.ui.resolve(e);
    const reason = next.error.message ?? 'erro desconhecido';
    return <Text dimColor>{`painel indisponível: ${reason}`}</Text>;
  });

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const alerts = e.props.hasSurvey
      ? []
      : bandAlerts(await readGit($), await readPr($), await readContext($));
    if (alerts.length === 0) return next(e);

    return e.surface === 'terminal'
      ? AlertBand($.ui.resolve(e), alerts)
      : next(e);
  }).catch(($, e, next) => next(e));

  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    if (e.surface !== 'terminal') return next(e);
    const parts = footerParts(await readFooterInput($));

    return FooterEntry($.ui.resolve(e), e.props.modes, parts);
  }).catch(($, e, next) => next(e));
};
