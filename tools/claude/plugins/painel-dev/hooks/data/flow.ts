import type { EngineInterface } from 'claude-code';

import type {
  Collected,
  ComplexityLevel,
  FlowCommand,
  FlowConfigSnapshot,
} from '../../types/index';
import { collect, readText, repoRoot } from './host';

const CONFIG_NAME = 'painel-dev.json';
const LEGACY_CONFIG_PATH = '.claude/hooks/prompt-router.config.json';

/**
 * Flow used when neither the repository nor the home folder holds one: the
 * plan → spec → task → validate → commit → pr pipeline with the model tier
 * each command runs on.
 */
export const DEFAULT_FLOW_CONFIG: FlowConfigSnapshot = {
  commands: [
    {
      name: 'plan',
      model: 'opus',
      use: 'investigar e escrever a PRD (fable aprova)',
    },
    { name: 'spec', model: 'sonnet', use: 'PRD aprovada → specs executáveis' },
    {
      name: 'task',
      model: 'sonnet',
      use: 'implementar uma spec ou uma descrição pequena',
    },
    { name: 'validate', model: 'haiku', use: 'lint, testes e build + revisão' },
    {
      name: 'commit',
      model: 'haiku',
      use: 'commit convencional depois do validate',
    },
    { name: 'pr', model: 'sonnet', use: 'abrir o pull request do branch' },
    { name: 'review', model: 'fable', use: 'gate de revisão do diff' },
    {
      name: 'debug',
      model: 'opus',
      use: 'causa raiz de um bug antes de corrigir',
    },
  ],
  levels: [
    {
      level: 'mecânico',
      effort: 'low',
      when: 'commit, lookup trivial, comando de pipeline',
    },
    {
      level: 'S',
      effort: 'medium',
      when: '0–1 sinal: ajuste localizado, pergunta, doc',
    },
    {
      level: 'M',
      effort: 'high',
      when: '2–3 sinais, ou plano/review/debug de causa não óbvia',
    },
    {
      level: 'L',
      effort: 'xhigh',
      when: '≥4 sinais, ou trabalho agentic longo (mais de 30 min)',
    },
  ],
  signals:
    'conte: ≥3 libs ou cruza FE↔BE · auth/permissões · contrato de API novo ou migração de dados · diff esperado > 300 linhas',
  modelLabels: {
    fable: 'Fable 5.1',
    opus: 'Opus 5.5',
    sonnet: 'Sonnet 5.5',
    haiku: 'Haiku 5.5',
  },
};

type Dict = Record<string, unknown>;

const isDict = (value: unknown): value is Dict =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const asText = (value: unknown): string | null =>
  typeof value === 'string' && value !== '' ? value : null;

export const parseCommands = (value: unknown): FlowCommand[] =>
  Object.entries(isDict(value) ? value : {}).flatMap(([name, entry]) => {
    const model = isDict(entry) ? asText(entry.model) : null;
    return model === null
      ? []
      : [{ name, model, use: asText((entry as Dict).use) ?? '' }];
  });

export const parseLevels = (value: unknown): ComplexityLevel[] =>
  Object.entries(isDict(value) ? value : {}).flatMap(([level, entry]) => {
    const effort = isDict(entry) ? asText(entry.effort) : null;
    return effort === null
      ? []
      : [{ level, effort, when: asText((entry as Dict).when) ?? '' }];
  });

export const parseFlowConfig = (content: string): FlowConfigSnapshot => {
  const data = JSON.parse(content) as Dict;
  const complexity = isDict(data.complexity) ? data.complexity : {};
  const labels = isDict(data.models) ? data.models : {};
  return {
    commands: parseCommands(data.commands),
    levels: parseLevels(complexity.levels),
    signals: asText(complexity.signals),
    modelLabels: Object.fromEntries(
      Object.entries(labels).flatMap(([key, label]) =>
        typeof label === 'string' ? [[key, label]] : [],
      ),
    ),
  };
};

async function configPaths($: EngineInterface): Promise<string[]> {
  const root = await repoRoot($);
  const home = await $.env.get('HOME').catch(() => undefined);
  return [
    `${root}/.claude/${CONFIG_NAME}`,
    `${root}/${LEGACY_CONFIG_PATH}`,
    ...(home ? [`${home}/.claude/${CONFIG_NAME}`] : []),
  ];
}

/**
 * First flow file found among the repository's `.claude/painel-dev.json`, its
 * prompt-router config and `~/.claude/painel-dev.json`; the built-in flow when
 * none exists. An empty file counts as absent; one that does not parse is
 * reported, not skipped.
 */
async function gather($: EngineInterface): Promise<FlowConfigSnapshot> {
  for (const path of await configPaths($)) {
    const content = await readText($, path);
    if (content !== null && content.trim() !== '')
      return parseFlowConfig(content);
  }
  return DEFAULT_FLOW_CONFIG;
}

export function collectFlow(
  $: EngineInterface,
): Promise<Collected<FlowConfigSnapshot>> {
  return collect($, () => gather($));
}
