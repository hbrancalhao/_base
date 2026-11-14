import type {
  ComplexityLevel,
  FlowCommand,
  FlowConfigSnapshot,
} from '../../types/index';
import {
  ActionButton,
  Card,
  EmptyState,
  Section,
  clip,
  hotkeyHint,
  toneProps,
} from '../ui/kit';
import type { HotkeyPair, Tone, Ui } from '../ui/kit';
import type { ViewProps } from '../ui/props';
import { LocalEnvBody } from './local-env';

const LOCAL_STEP = 'qa local';
const PIPELINE = [
  'plan',
  'spec',
  'task',
  'validate',
  LOCAL_STEP,
  'commit',
  'pr',
] as const;
const COMMAND_STEPS: readonly string[] = PIPELINE.filter(
  (name) => name !== LOCAL_STEP,
);

const MODEL_TONE: Record<string, Tone> = {
  fable: 'info',
  opus: 'warning',
  sonnet: 'success',
  haiku: 'muted',
};

const LEVEL_TONE: Record<string, Tone> = {
  mecânico: 'muted',
  S: 'success',
  M: 'warning',
  L: 'error',
};

const NAME_WIDTH = 14;
const MODEL_WIDTH = 8;
const LEVEL_WIDTH = 10;
const EFFORT_WIDTH = 8;
const NARROW_COLUMNS = 80;
const MIN_TEXT_WIDTH = 16;

const COMMAND_HOTKEYS: ReadonlyMap<string, string> = new Map([
  ['plan', 'l'],
  ['spec', 's'],
  ['task', 't'],
  ['validate', 'v'],
  ['commit', 'c'],
  ['pr', 'p'],
]);

const TRIAGE_HOTKEY = 'g';
const TRIAGE_LABEL = 'Triar';

const toneOf = (map: Record<string, Tone>, key: string): Tone =>
  (Object.hasOwn(map, key) ? map[key] : undefined) ?? 'info';

const modelLabel = (config: FlowConfigSnapshot, model: string): string =>
  (Object.hasOwn(config.modelLabels, model)
    ? config.modelLabels[model]
    : undefined) ?? model;

const isCurrentModel = (model: string, sessionModel: string | null): boolean =>
  sessionModel !== null && sessionModel.toLowerCase().includes(model);

const findCommand = (
  config: FlowConfigSnapshot,
  name: string,
): FlowCommand | undefined => config.commands.find((c) => c.name === name);

function PipelineStep(
  ui: Ui,
  config: FlowConfigSnapshot,
  name: string,
  isLast: boolean,
  isActive: boolean,
): JSX.Element {
  const { Box, Text } = ui;
  const isLocal = name === LOCAL_STEP;
  const command = isLocal ? undefined : findCommand(config, name);
  const tone = isLocal
    ? 'info'
    : command
      ? toneOf(MODEL_TONE, command.model)
      : 'muted';
  const sub = isLocal ? 'local' : (command?.model ?? '—');
  return (
    <Box key={`step-${name}`} flexDirection="row" columnGap={1}>
      <Box flexDirection="column" alignItems="center">
        <Text bold inverse={isActive} {...toneProps(tone)}>
          {isLocal ? ` ${name} ` : ` /${name} `}
        </Text>
        <Text dimColor>{sub}</Text>
      </Box>
      {isLast ? null : <Text dimColor>→</Text>}
    </Box>
  );
}

function Pipeline(
  ui: Ui,
  config: FlowConfigSnapshot,
  lastCommand: string | null,
): JSX.Element {
  const { Box, Text } = ui;
  return (
    <Box flexDirection="column" gap={1}>
      <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
        {PIPELINE.map((name, index) =>
          PipelineStep(
            ui,
            config,
            name,
            index === PIPELINE.length - 1,
            lastCommand === name,
          ),
        )}
      </Box>
      <Text dimColor wrap="wrap">
        Pequena e sem PRD: /task descrição · bug: /debug erro · revisão: /review
        · padrão de projeto: /suggest-pattern problema
      </Text>
    </Box>
  );
}

function ModelLegend(
  ui: Ui,
  config: FlowConfigSnapshot,
  sessionModel: string | null,
): JSX.Element {
  const { Box, Text } = ui;
  const models = Object.keys(MODEL_TONE).filter((m) =>
    config.commands.some((c) => c.model === m),
  );
  return (
    <Box flexDirection="row" flexWrap="wrap" columnGap={2}>
      {models.map((model) => (
        <Text key={`legend-${model}`} {...toneProps(toneOf(MODEL_TONE, model))}>
          {`${isCurrentModel(model, sessionModel) ? '● ' : '○ '}${modelLabel(config, model)}`}
        </Text>
      ))}
    </Box>
  );
}

function pressFor(actions: ViewProps['actions'], name: string): () => void {
  if (name === 'task' || name === 'spec' || name === 'pr')
    return () => actions.runWithArgs(name);
  if (name === 'validate' || name === 'commit')
    return () => actions.run(`/${name}`);
  return () => actions.fill(`/${name} `);
}

function CommandRow(props: ViewProps, command: FlowCommand): JSX.Element {
  const { ui, columns, actions } = props;
  const { Box, Text } = ui;
  const useWidth = Math.max(
    MIN_TEXT_WIDTH,
    columns - NAME_WIDTH - MODEL_WIDTH - 8,
  );
  return (
    <Box key={`cmd-${command.name}`} flexDirection="row" columnGap={1}>
      <Box width={NAME_WIDTH}>
        {ActionButton(ui, `/${command.name}`, pressFor(actions, command.name), {
          key: `fill-${command.name}`,
          hotkey: COMMAND_HOTKEYS.get(command.name),
        })}
      </Box>
      <Box width={MODEL_WIDTH}>
        <Text {...toneProps(toneOf(MODEL_TONE, command.model))}>
          {command.model}
        </Text>
      </Box>
      <Text dimColor wrap="truncate-end">
        {clip(command.use, useWidth)}
      </Text>
    </Box>
  );
}

const commandHotkeys = (commands: readonly FlowCommand[]): HotkeyPair[] => [
  ...commands.flatMap((command) => {
    const key = COMMAND_HOTKEYS.get(command.name);
    return key === undefined ? [] : [{ key, label: `/${command.name}` }];
  }),
  { key: TRIAGE_HOTKEY, label: TRIAGE_LABEL },
];

function CommandTable(
  props: ViewProps,
  config: FlowConfigSnapshot,
): JSX.Element {
  const { Box, Text } = props.ui;
  const inPipeline = new Set<string>(COMMAND_STEPS);
  const ordered = [
    ...COMMAND_STEPS.flatMap((name) => findCommand(config, name) ?? []),
    ...config.commands.filter((c) => !inPipeline.has(c.name)),
  ];
  return (
    <Box flexDirection="column">
      <Box flexDirection="row" columnGap={1}>
        <Box width={NAME_WIDTH}>
          <Text dimColor>comando</Text>
        </Box>
        <Box width={MODEL_WIDTH}>
          <Text dimColor>modelo</Text>
        </Box>
        <Text dimColor>quando usar</Text>
      </Box>
      {ordered.map((command) => CommandRow(props, command))}
      <Text dimColor>{hotkeyHint(commandHotkeys(ordered))}</Text>
    </Box>
  );
}

function LevelRow(
  ui: Ui,
  level: ComplexityLevel,
  columns: number,
): JSX.Element {
  const { Box, Text } = ui;
  const whenWidth = Math.max(
    MIN_TEXT_WIDTH,
    columns - LEVEL_WIDTH - EFFORT_WIDTH - 8,
  );
  return (
    <Box key={`level-${level.level}`} flexDirection="row" columnGap={1}>
      <Box width={LEVEL_WIDTH}>
        <Text bold inverse {...toneProps(toneOf(LEVEL_TONE, level.level))}>
          {` ${level.level} `}
        </Text>
      </Box>
      <Box width={EFFORT_WIDTH}>
        <Text bold>{level.effort}</Text>
      </Box>
      <Text dimColor wrap="truncate-end">
        {clip(level.when, whenWidth)}
      </Text>
    </Box>
  );
}

function Complexity(props: ViewProps, config: FlowConfigSnapshot): JSX.Element {
  const { ui, columns } = props;
  const { Box, Text } = ui;
  return (
    <Box flexDirection="column">
      {config.levels.length === 0
        ? EmptyState(ui, '—')
        : config.levels.map((level) => LevelRow(ui, level, columns))}
      {config.signals ? (
        <Box marginTop={1}>
          <Text dimColor wrap="wrap">
            {config.signals}
          </Text>
        </Box>
      ) : null}
    </Box>
  );
}

function fillTask(actions: ViewProps['actions'], value: string): void {
  const text = value.trim();
  if (text !== '') actions.fill(`/task ${text}`);
}

function Triage(props: ViewProps): JSX.Element {
  const { ui, data, actions, columns } = props;
  const { Box, Input, Text } = ui;
  const text = data.triage.trim();
  return (
    <Box flexDirection="column" gap={1}>
      <Box
        flexDirection={columns < NARROW_COLUMNS ? 'column' : 'row'}
        columnGap={1}
      >
        <Box flexGrow={1}>
          <Input
            key="triage-input"
            label="Descreva a tarefa: "
            placeholder="ex.: ajustar o filtro da lista de processos"
            submitLabel="triar"
            onSubmit={(value) => {
              actions.setTriage(value);
              fillTask(actions, value);
            }}
          />
        </Box>
        {ActionButton(
          ui,
          TRIAGE_LABEL,
          () => {
            if (text !== '') actions.triage(text);
          },
          { key: 'triage-send', variant: 'primary', hotkey: TRIAGE_HOTKEY },
        )}
      </Box>
      {text === '' ? (
        EmptyState(
          ui,
          'Enter só preenche o prompt com "/task <descrição>"; "Triar" e os botões de comando pedem confirmação antes de enviar. O QA local só preenche.',
        )
      ) : (
        <Text wrap="truncate-end" {...toneProps('info')}>
          {`→ /task ${clip(text, Math.max(MIN_TEXT_WIDTH, columns - 10))}`}
        </Text>
      )}
    </Box>
  );
}

function Body(props: ViewProps): JSX.Element {
  const { ui, data } = props;
  const { Box } = ui;
  const snapshot = data.flowConfig;
  if (snapshot === null) return EmptyState(ui, 'carregando…');
  if (!snapshot.isOk) return EmptyState(ui, `indisponível: ${snapshot.error}`);
  const config = snapshot.data;
  const session = data.session?.isOk ? data.session.data : null;
  return (
    <Box flexDirection="column">
      {Pipeline(ui, config, session?.lastCommand ?? null)}
      {Section(
        ui,
        'Modelo por comando',
        <Box flexDirection="column">
          {ModelLegend(ui, config, session?.model ?? null)}
          {CommandTable(props, config)}
        </Box>,
      )}
      {Section(ui, 'Régua de complexidade → effort', Complexity(props, config))}
    </Box>
  );
}

/**
 * "Fluxo" tab: pipeline diagram, model per command with buttons that ask for
 * confirmation before sending, the complexity ruler, the local environment card and a task triage
 * input.
 */
export function FlowView(props: ViewProps): JSX.Element {
  const { Box } = props.ui;
  return (
    <Box flexDirection="column" gap={1}>
      {Card(props.ui, 'Fluxo de trabalho', Body(props))}
      {Card(props.ui, 'QA local · projeto', LocalEnvBody(props))}
      {Card(props.ui, 'Triar tarefa', Triage(props), { tone: 'info' })}
    </Box>
  );
}
