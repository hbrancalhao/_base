import type {
  ComposeSnapshot,
  ComposeState,
  LocalEnvSnapshot,
  PackageManager,
} from '../../types/index';
import { ActionButton, EmptyState, Section, toneProps } from '../ui/kit';
import type { Tone } from '../ui/kit';
import type { ViewProps } from '../ui/props';

const GATE_SCRIPTS: readonly string[] = ['lint', 'typecheck', 'test', 'build'];
const RUN_SCRIPTS: readonly string[] = ['dev', 'start', 'e2e'];
const NX_GATE = 'affected -t lint test build';

type Fill = { key: string; label: string; text: string };

type Mark = { glyph: string; tone: Tone };

const COMPOSE_MARKS: Record<ComposeState, Mark> = {
  up: { glyph: '● de pé', tone: 'success' },
  down: { glyph: '○ derrubada', tone: 'muted' },
  unknown: { glyph: '? docker indisponível', tone: 'muted' },
};

const RUNNER: Record<PackageManager, string> = {
  pnpm: 'pnpm',
  npm: 'npm run',
  yarn: 'yarn',
  bun: 'bun run',
};

const EXEC: Record<PackageManager, string> = {
  pnpm: 'pnpm exec',
  npm: 'npx',
  yarn: 'yarn',
  bun: 'bunx',
};

const shellFill = (key: string, command: string): Fill => ({
  key,
  label: `! ${command}`,
  text: `! ${command}`,
});

const scriptFill = (manager: PackageManager, script: string): Fill =>
  shellFill(`script-${script}`, `${RUNNER[manager]} ${script}`);

function FillButton(props: ViewProps, fill: Fill): JSX.Element {
  const { ui, actions } = props;
  return ActionButton(ui, fill.label, () => actions.fill(fill.text), {
    key: fill.key,
  });
}

function Note(
  props: ViewProps,
  text: string,
  tone: Tone = 'muted',
): JSX.Element {
  const { Text } = props.ui;
  return (
    <Text wrap="wrap" {...toneProps(tone)}>
      {text}
    </Text>
  );
}

function Uncommitted(props: ViewProps): JSX.Element | null {
  const git = props.data.git;
  const count = git?.isOk ? git.data.changes.length : 0;
  if (count === 0) return null;
  const changes =
    count === 1 ? 'mudança não commitada' : 'mudanças não commitadas';
  return Note(props, `${count} ${changes}: valide antes do /commit`, 'warning');
}

function gateFills(data: LocalEnvSnapshot, manager: PackageManager): Fill[] {
  const nx = data.isNx
    ? [shellFill('nx-affected', `${EXEC[manager]} nx ${NX_GATE}`)]
    : [];
  const scripts = data.scripts
    .filter((script) => GATE_SCRIPTS.includes(script))
    .map((script) => scriptFill(manager, script));
  return [...nx, ...scripts];
}

function Gate(
  props: ViewProps,
  data: LocalEnvSnapshot,
  manager: PackageManager,
): JSX.Element {
  const { Box } = props.ui;
  const fills = gateFills(data, manager);
  return Section(
    props.ui,
    `Antes do commit · lint, testes e build (${manager}${data.isNx ? ' + nx' : ''})`,
    <Box flexDirection="column">
      {fills.length === 0
        ? EmptyState(props.ui, 'nenhum script lint/test/build no package.json')
        : fills.map((fill) => FillButton(props, fill))}
      {Uncommitted(props)}
    </Box>,
  );
}

function Run(
  props: ViewProps,
  data: LocalEnvSnapshot,
  manager: PackageManager,
): JSX.Element | null {
  const { Box } = props.ui;
  const scripts = data.scripts.filter((script) => RUN_SCRIPTS.includes(script));
  if (scripts.length === 0) return null;
  return Section(
    props.ui,
    'Rodar · comando longo: ctrl+b manda para segundo plano',
    <Box flexDirection="column">
      {scripts.map((script) => FillButton(props, scriptFill(manager, script)))}
    </Box>,
  );
}

function composeAction(compose: ComposeSnapshot): Fill {
  const base = `docker compose -f ${compose.file}`;
  return compose.state === 'up'
    ? shellFill('compose-down', `${base} down`)
    : shellFill('compose-up', `${base} up -d`);
}

function Compose(
  props: ViewProps,
  compose: ComposeSnapshot | null,
): JSX.Element | null {
  const { Box, Text } = props.ui;
  if (compose === null) return null;
  const mark = COMPOSE_MARKS[compose.state];
  const count =
    compose.state === 'up' ? ` · ${compose.running} contêiner(es)` : '';
  return Section(
    props.ui,
    `Docker compose · ${compose.file}`,
    <Box flexDirection="column">
      <Text {...toneProps(mark.tone)}>{`${mark.glyph}${count}`}</Text>
      {compose.state === 'unknown'
        ? null
        : FillButton(props, composeAction(compose))}
    </Box>,
  );
}

/**
 * Body of the "QA local" card: the lint/test/build gate for the project's
 * package manager (Nx affected when the repo is an Nx workspace), the run
 * scripts and the compose stack. Every button only fills the prompt.
 */
export function LocalEnvBody(props: ViewProps): JSX.Element {
  const { Box } = props.ui;
  const snapshot = props.data.localEnv;
  if (snapshot === null) return EmptyState(props.ui, 'carregando…');
  if (!snapshot.isOk)
    return EmptyState(props.ui, `indisponível: ${snapshot.error}`);
  const { data } = snapshot;
  if (data.manager === null && data.compose === null)
    return EmptyState(props.ui, 'sem package.json nem compose na raiz do repo');
  return (
    <Box flexDirection="column">
      {data.manager === null ? null : Gate(props, data, data.manager)}
      {data.manager === null ? null : Run(props, data, data.manager)}
      {Compose(props, data.compose)}
      {Note(
        props,
        'Os botões preenchem o prompt com "!" na frente, sem enviar.',
      )}
    </Box>
  );
}
