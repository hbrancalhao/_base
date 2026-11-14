import type { PanelSize, TabId } from '../../types/index';

export const PANEL_ARGUMENT_HINT =
  '[uso|agentes|sessao|git|fluxo|guia|cheio|normal]';

export type PanelArgument =
  | { kind: 'none' }
  | { kind: 'tab'; tab: TabId }
  | { kind: 'size'; size: PanelSize }
  | { kind: 'unknown'; value: string };

const VALUE_MAX = 20;

const TAB_ARGUMENTS = new Map<string, TabId>([
  ['uso', 'usage'],
  ['agentes', 'agents'],
  ['sessao', 'session'],
  ['git', 'gitpr'],
  ['fluxo', 'flow'],
  ['guia', 'guide'],
]);

const SIZE_ARGUMENTS = new Map<string, PanelSize>([
  ['cheio', 'full'],
  ['normal', 'normal'],
]);

const firstWord = (args: string): string =>
  args
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .split(/\s+/)[0] ?? '';

/**
 * Reads what the person typed after `/painel`: a tab, a size, nothing
 * or something the command does not know.
 */
export function parsePanelArgument(args: string | undefined): PanelArgument {
  const word = firstWord(args ?? '');
  if (word === '') return { kind: 'none' };
  const tab = TAB_ARGUMENTS.get(word);
  if (tab !== undefined) return { kind: 'tab', tab };
  const size = SIZE_ARGUMENTS.get(word);
  if (size !== undefined) return { kind: 'size', size };
  return { kind: 'unknown', value: word.slice(0, VALUE_MAX) };
}

export function validArgumentsText(): string {
  return [...TAB_ARGUMENTS.keys(), ...SIZE_ARGUMENTS.keys()].join(', ');
}
