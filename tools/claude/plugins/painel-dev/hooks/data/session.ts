import { atom, read, update } from 'claude-code';
import type { EngineInterface } from 'claude-code';

import type { Collected, SessionSnapshot } from '../../types/index';
import { collect } from './host';

const lastCommandState = atom(
  { plugin: 'painel-dev', key: 'lastCommand' } as const,
  null,
);

/**
 * Remembers the last workflow command the session ran; anything outside the
 * flow (`/compact`, `/model`, the panel's own) keeps the previous step.
 */
export async function rememberCommand(
  $: EngineInterface,
  command: string,
  flowCommands: readonly string[],
): Promise<void> {
  if (!flowCommands.includes(command)) return;
  await update($, lastCommandState, () => command);
}

export async function clearLastCommand($: EngineInterface): Promise<void> {
  await update($, lastCommandState, () => null);
}

async function gather($: EngineInterface): Promise<SessionSnapshot> {
  const [sessionId, model, lastCommand] = await Promise.all([
    $.session.id(),
    $.session.model().catch(() => null),
    read($, lastCommandState),
  ]);
  return { sessionId, lastCommand, model: model ?? null };
}

export function collectSession(
  $: EngineInterface,
): Promise<Collected<SessionSnapshot>> {
  return collect($, () => gather($));
}
