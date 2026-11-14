import type { EngineInterface } from 'claude-code';

import type { Collected, PanelSize } from '../../types/index';
import { paneRequest } from '../lib/pane';

const COMMAND_TIMEOUT_MS = 4000;

export const PANE_ID = 'painel';
export const PANE_TITLE = 'Painel Dev';

let viewportColumns: number | null = null;

export type ProcessOutput = {
  exitCode: number;
  stdout: string;
  stderr: string;
};

export type RunOptions = {
  timeoutMs?: number;
  cwd?: string;
};

export async function runProcess(
  $: EngineInterface,
  argv: readonly string[],
  { timeoutMs = COMMAND_TIMEOUT_MS, cwd }: RunOptions = {},
): Promise<ProcessOutput | null> {
  try {
    const { exitCode, stdout, stderr } = await $.process.run(argv, {
      timeoutMs,
      cwd,
    });
    return { exitCode, stdout, stderr };
  } catch {
    return null;
  }
}

export async function runCommand(
  $: EngineInterface,
  argv: readonly string[],
  options: RunOptions = {},
): Promise<string | null> {
  const output = await runProcess($, argv, options);
  return output && output.exitCode === 0 ? output.stdout : null;
}

/**
 * Top of the git work tree of the session; the session root itself when git
 * does not answer. `$.session.root()` is where Claude started, which may be a
 * subfolder.
 */
export async function repoRoot($: EngineInterface): Promise<string> {
  const base = await $.session.root();
  const top = await runCommand($, ['git', 'rev-parse', '--show-toplevel'], {
    cwd: base,
  });
  const path = top?.trim() ?? '';
  return path === '' ? base : path;
}

export async function isPaneOpen($: EngineInterface): Promise<boolean> {
  const panes = await $.ui.panes().catch(() => []);
  return panes.some((pane) => pane.id === PANE_ID);
}

/**
 * Remembers the terminal width the last command reported. `null` forgets it;
 * anything that is not a positive finite number keeps the previous value.
 */
export function rememberViewport(columns: number | null | undefined): void {
  if (columns === null) viewportColumns = null;
  else if (
    typeof columns === 'number' &&
    Number.isFinite(columns) &&
    columns > 0
  )
    viewportColumns = columns;
}

export type OpenPaneOptions = { isResize?: boolean; focus?: boolean };

/**
 * Opens the panel asking the engine for the size. On a resize with the panel
 * already open it closes first, since reopening the same id may keep the old
 * size. `focus` only asks the engine to give the panel the keyboard; it never
 * closes the panel.
 */
export async function openPane(
  $: EngineInterface,
  size: PanelSize,
  { isResize = false, focus = false }: OpenPaneOptions = {},
): Promise<void> {
  if (isResize && (await isPaneOpen($)))
    await $.ui.close({ id: PANE_ID }).catch(() => undefined);
  await $.ui.open({
    id: PANE_ID,
    title: PANE_TITLE,
    ...(focus ? { focus: true } : {}),
    ...paneRequest(size, viewportColumns),
  });
}

export async function readText(
  $: EngineInterface,
  path: string,
): Promise<string | null> {
  try {
    const content = await $.fs.read(path);
    return typeof content === 'string' ? content : null;
  } catch {
    return null;
  }
}

export async function collect<T>(
  $: EngineInterface,
  gather: () => Promise<T>,
): Promise<Collected<T>> {
  const at = await $.clock.now();
  try {
    return { isOk: true, at, data: await gather() };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'indisponível';
    return { isOk: false, at, error: message };
  }
}
