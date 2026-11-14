import type { EngineInterface } from 'claude-code';

import type { ComplexityLevel } from '../../types/index';

export const SENDABLE: readonly string[] = [
  'validate',
  'commit',
  'pr',
  'review',
  'spec',
  'task',
];

const SEND_NOTES: ReadonlyMap<string, string> = new Map([
  ['review', ' Roda o gate de revisão com subagentes.'],
]);

export type SendOutcome = 'sent' | 'filled' | 'dismissed' | 'failed';

export type AskOptions = { options: string[]; header: string };

export type SendPorts = {
  ask: (question: string, options: AskOptions) => Promise<string>;
  run: (command: string, args: string) => Promise<void>;
  fill: (text: string) => Promise<void>;
  toast: (text: string) => void;
};

export type ArgCommand = 'task' | 'spec' | 'pr';

type ArgSpec = {
  question: string;
  options: string[];
  fixed: ReadonlyMap<string, string | null>;
};

const SLASH = /^\/([a-z0-9-]+)(?:\s+([\s\S]*))?$/;
const SEND_LABEL = 'Enviar';
const FILL_LABEL = 'Só preencher';
const QUEUE_NOTE = ' O lead está rodando: entra na fila.';
const SEND_FAILED = 'o comando não pôde ser enviado';
const FLOW_TASK = '/task';
const FLOW_PLAN = '/plan';
const FLOW_DEBUG = '/debug';
const LEVEL_NAMES = ['S', 'M', 'L'] as const;
const TRIAGE_FLOWS: readonly string[] = [FLOW_TASK, FLOW_PLAN, FLOW_DEBUG];

const ARG_SPECS: Record<ArgCommand, ArgSpec> = {
  task: {
    question: 'Argumento do /task? Escreva um ID ou uma descrição em Other.',
    options: ['Spec pendente', 'Cancelar'],
    fixed: new Map([
      ['Spec pendente', ''],
      ['Cancelar', null],
    ]),
  },
  spec: {
    question: 'Qual fonte do /spec? Escreva o ID do PRD em Other.',
    options: ['Todas as aprovadas', 'Cancelar'],
    fixed: new Map([
      ['Todas as aprovadas', ''],
      ['Cancelar', null],
    ]),
  },
  pr: {
    question: 'Argumento do /pr? Escreva um título ou o número do PR em Other.',
    options: ['Título do commit', 'review'],
    fixed: new Map([
      ['Título do commit', ''],
      ['review', 'review'],
    ]),
  },
};

const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim();

const reasonOf = (error: unknown): string =>
  error instanceof Error && error.message !== '' ? error.message : SEND_FAILED;

async function askOrNull(
  ports: SendPorts,
  question: string,
  options: AskOptions,
): Promise<string | null> {
  try {
    const answer = await ports.ask(question, options);
    return typeof answer === 'string' && answer !== '' ? answer : null;
  } catch {
    return null;
  }
}

/**
 * Binds the four send ports to the engine: the confirmation dialog, the
 * slash-command run, the prompt fill and the toast.
 */
export function portsFor($: EngineInterface): SendPorts {
  return {
    ask: (question, options) => $.ui.ask(question, options),
    run: async (command, args) => {
      await $.command.run({ command, args });
    },
    fill: async (text) => {
      await $.prompt.fill({ text, mode: 'replace' });
    },
    toast: (text) => $.ui.toast(text),
  };
}

/**
 * Splits a slash line into command and arguments; `null` for anything that is
 * not a lowercase slash command (shell lines, free text, empty).
 */
export function parseSlash(
  text: string,
): { command: string; args: string } | null {
  const match = SLASH.exec(text.trimStart());
  if (match === null) return null;
  const [, command = '', args = ''] = match;
  return { command, args: args.trim() };
}

/**
 * True only for a slash command on the closed `SENDABLE` list.
 */
export function canSend(text: string): boolean {
  const parsed = parseSlash(text);
  return parsed !== null && SENDABLE.includes(parsed.command);
}

async function runConfirmed(
  ports: SendPorts,
  command: string,
  args: string,
): Promise<SendOutcome> {
  try {
    await ports.run(command, args);
    return 'sent';
  } catch (error) {
    ports.toast(reasonOf(error));
    return 'failed';
  }
}

async function fillWith(ports: SendPorts, text: string): Promise<SendOutcome> {
  await ports.fill(text);
  return 'filled';
}

function askSend(
  ports: SendPorts,
  text: string,
  isLeadRunning: boolean,
): Promise<string | null> {
  const command = parseSlash(text)?.command ?? '';
  const cost = SEND_NOTES.get(command) ?? '';
  const queue = isLeadRunning ? QUEUE_NOTE : '';
  return askOrNull(ports, `Enviar ${text.trim()}?${cost}${queue}`, {
    options: [FILL_LABEL, SEND_LABEL],
    header: 'Comando',
  });
}

/**
 * Sends a sendable slash command only after the person answers "Enviar" in the
 * dialog; anything else fills the prompt, and dismissing does nothing.
 */
export async function confirmAndRun(
  ports: SendPorts,
  text: string,
  options: { isLeadRunning: boolean },
): Promise<SendOutcome> {
  const parsed = canSend(text) ? parseSlash(text) : null;
  if (parsed === null) return fillWith(ports, text);
  const answer = await askSend(ports, text, options.isLeadRunning);
  if (answer === null) return 'dismissed';
  if (answer !== SEND_LABEL) return fillWith(ports, text);
  return runConfirmed(ports, parsed.command, parsed.args);
}

/**
 * Asks for the argument of `/task`, `/spec` or `/pr` from fixed options or
 * free text; `null` when dismissed, cancelled or empty free text.
 */
export async function askArgs(
  ports: SendPorts,
  command: ArgCommand,
): Promise<string | null> {
  const spec = ARG_SPECS[command];
  const answer = await askOrNull(ports, spec.question, {
    options: spec.options,
    header: 'Argumento',
  });
  if (answer === null) return null;
  if (spec.fixed.has(answer)) return spec.fixed.get(answer) ?? null;
  const free = oneLine(answer);
  return free === '' ? null : free;
}

function levelOptions(levels: readonly ComplexityLevel[]): string[] {
  return LEVEL_NAMES.map((name) => {
    const effort = levels.find((level) => level.level === name)?.effort;
    return effort === undefined ? name : `${name} · ${effort}`;
  });
}

function announceEffort(
  ports: SendPorts,
  levels: readonly ComplexityLevel[],
  answer: string,
  options: string[],
): void {
  const name = LEVEL_NAMES.find((_, index) => options[index] === answer);
  const effort = levels.find((level) => level.level === name)?.effort;
  if (name !== undefined && effort !== undefined)
    ports.toast(`complexidade ${name}: effort recomendado ${effort}`);
}

function pickFlow(ports: SendPorts): Promise<string | null> {
  return askOrNull(ports, 'Qual fluxo para esta tarefa?', {
    options: [...TRIAGE_FLOWS, FILL_LABEL],
    header: 'Fluxo',
  });
}

async function pickLevel(
  ports: SendPorts,
  levels: readonly ComplexityLevel[],
): Promise<string | null> {
  const choices = levelOptions(levels);
  const level = await askOrNull(ports, 'Qual a complexidade da tarefa?', {
    options: choices,
    header: 'Complexidade',
  });
  if (level !== null) announceEffort(ports, levels, level, choices);
  return level;
}

async function finishTriage(
  ports: SendPorts,
  flow: string,
  description: string,
  options: { isLeadRunning: boolean },
): Promise<SendOutcome> {
  const line = `${flow} ${description}`;
  if (flow === FLOW_TASK) return confirmAndRun(ports, line, options);
  await ports.fill(line);
  return 'filled';
}

/**
 * Guided triage: flow, then complexity (toast with the recommended effort,
 * nothing is switched), then the line. Only `/task` can be sent, through
 * `confirmAndRun`; `/plan`, `/debug` and "Só preencher" only fill.
 */
export async function guidedTriage(
  ports: SendPorts,
  levels: readonly ComplexityLevel[],
  description: string,
  options: { isLeadRunning: boolean },
): Promise<SendOutcome> {
  const text = oneLine(description);
  if (text === '') return 'dismissed';
  const flow = await pickFlow(ports);
  if (flow === null) return 'dismissed';
  if (!TRIAGE_FLOWS.includes(flow))
    return fillWith(ports, `${FLOW_TASK} ${text}`);
  if ((await pickLevel(ports, levels)) === null) return 'dismissed';
  return finishTriage(ports, flow, text, options);
}
