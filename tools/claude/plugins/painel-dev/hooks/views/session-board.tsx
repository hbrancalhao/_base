import { emptyRegistry } from '../lib/agents';
import { BOARD_TITLES, COLUMN_GAP, boardModel } from '../lib/timeline';
import type { BoardInput, BoardModel } from '../lib/timeline';
import { EmptyState, Section } from '../ui/kit';
import type { Ui } from '../ui/kit';
import type { ViewProps } from '../ui/props';
import { AgentControls, hasControls } from './agent-controls';

export type SessionBoardSnapshot = BoardInput;

const SECTION_TITLE = 'Sessão · agentes, tempo e consumo';

const snapshotOf = ({
  data,
  columns,
  rows,
}: ViewProps): SessionBoardSnapshot => {
  const registry = data.agents ?? emptyRegistry();
  const config = data.flowConfig?.isOk ? data.flowConfig.data : null;
  return {
    now: data.now,
    columns,
    rows,
    lead: registry.lead,
    agents: registry.agents,
    segments: registry.segments,
    log: registry.log,
    labels: config?.modelLabels ?? {},
  };
};

function Line(ui: Ui, text: string, index: number, isDim = false): JSX.Element {
  const { Text } = ui;
  return (
    <Text key={`line-${index}`} wrap="truncate-end" dimColor={isDim}>
      {text}
    </Text>
  );
}

function Block(
  ui: Ui,
  key: string,
  title: string,
  lines: JSX.Element[],
): JSX.Element {
  const { Box, Text } = ui;
  return (
    <Box key={key} flexDirection="column" marginTop={1}>
      <Text bold>{title}</Text>
      {lines}
    </Box>
  );
}

function StageBlock(ui: Ui, model: BoardModel): JSX.Element {
  const lines = model.stage.map((text, index) => Line(ui, text, index));
  if (model.stageNote !== null)
    lines.push(Line(ui, model.stageNote, lines.length, true));
  return Block(ui, 'session-stage', BOARD_TITLES.stage, lines);
}

function TimelineBlock(ui: Ui, model: BoardModel): JSX.Element {
  const lines = model.timeline.map((row, index) =>
    Line(ui, row.text, index, !row.hasData),
  );
  return Block(ui, 'session-timeline', BOARD_TITLES.timeline, lines);
}

function VisibilityBlock(ui: Ui, model: BoardModel): JSX.Element {
  const lines = model.visibility.flatMap((row, index) => [
    Line(ui, row.head, index * 2),
    Line(ui, row.counts, index * 2 + 1, true),
  ]);
  return Block(ui, 'session-visibility', BOARD_TITLES.visibility, lines);
}

function LogBlock(ui: Ui, model: BoardModel): JSX.Element {
  const lines =
    model.log.length === 0
      ? [EmptyState(ui, 'nenhum evento ainda')]
      : model.log.map((text, index) => Line(ui, text, index));
  return Block(ui, 'session-log', BOARD_TITLES.log, lines);
}

function StaticBoard(props: ViewProps, reason: string): JSX.Element {
  const { Box } = props.ui;
  const snapshot = snapshotOf(props);
  const model = boardModel(snapshot, snapshot.now);
  return (
    <Box flexDirection="column">
      {EmptyState(props.ui, `animação indisponível: ${reason}`)}
      <Box
        key="session-columns"
        flexDirection={model.isTwoColumns ? 'row' : 'column'}
        columnGap={COLUMN_GAP}
      >
        <Box flexDirection="column" width={model.blockWidth}>
          {StageBlock(props.ui, model)}
          {TimelineBlock(props.ui, model)}
        </Box>
        <Box flexDirection="column" width={model.blockWidth}>
          {VisibilityBlock(props.ui, model)}
          {LogBlock(props.ui, model)}
        </Box>
      </Box>
    </Box>
  );
}

export function SessionBoardView(props: ViewProps): JSX.Element {
  const { Box, Client } = props.ui;
  const { clientFault } = props.data;
  const isControlsFirst = hasControls(props);
  return (
    <Box flexDirection="column">
      {isControlsFirst ? AgentControls(props) : null}
      {Section(props.ui, SECTION_TITLE)}
      {clientFault === null ? (
        <Client
          key="session-board"
          module="./session-board-client.tsx"
          props={snapshotOf(props)}
        />
      ) : (
        StaticBoard(props, clientFault)
      )}
      {isControlsFirst ? null : AgentControls(props)}
    </Box>
  );
}
