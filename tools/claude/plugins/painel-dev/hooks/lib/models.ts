import type { AgentRunStatus } from '../../types/index';

export const FAMILIES = ['opus', 'sonnet', 'haiku', 'fable'] as const;

export type Family = (typeof FAMILIES)[number];

export const FAMILY_COLOR: Record<Family, string> = {
  opus: 'warning',
  sonnet: 'cyan',
  haiku: 'success',
  fable: 'magenta',
};

export const familyOf = (model: string | null): Family | null => {
  const id = model?.toLowerCase() ?? '';
  return FAMILIES.find((family) => id.includes(family)) ?? null;
};

export const STATUS_LABEL: Record<AgentRunStatus, string> = {
  pending: 'pendente',
  running: 'rodando',
  waiting: 'aguardando',
  idle: 'ocioso',
  completed: 'pronto',
  failed: 'falhou',
  killed: 'interrompido',
};
