import type { ClientElements, ClientModule } from 'claude-code';

import { BOARD_TITLES, COLUMN_GAP, boardModel } from '../lib/timeline';
import type { BoardModel } from '../lib/timeline';
import type { SessionBoardSnapshot } from './session-board';

const TICK_MS = 1000;

type TickState = { tick: number };

type Surface = Parameters<ClientModule<SessionBoardSnapshot, TickState>>[1];

let anchor = { now: 0, tick: 0 };

const clockAt = (propsNow: number, tick: number): number => {
  if (propsNow !== anchor.now || tick < anchor.tick)
    anchor = { now: propsNow, tick };
  return propsNow + (tick - anchor.tick) * TICK_MS;
};

function ensureTicker(surface: Surface): void {
  if (surface.state !== undefined) return;
  surface.every(TICK_MS, () => {
    surface.setState({ tick: (surface.state?.tick ?? 0) + 1 });
  });
  surface.setState({ tick: 0 });
}

function Line(
  el: ClientElements,
  text: string,
  index: number,
  isDim = false,
): JSX.Element {
  const { Text } = el;
  return (
    <Text key={`line-${index}`} wrap="truncate-end" dimColor={isDim}>
      {text}
    </Text>
  );
}

function Block(
  el: ClientElements,
  key: string,
  title: string,
  lines: JSX.Element[],
): JSX.Element {
  const { Box, Text } = el;
  return (
    <Box key={key} flexDirection="column" marginTop={1}>
      <Text bold>{title}</Text>
      {lines}
    </Box>
  );
}

function StageBlock(el: ClientElements, model: BoardModel): JSX.Element {
  const lines = model.stage.map((text, index) => Line(el, text, index));
  if (model.stageNote !== null)
    lines.push(Line(el, model.stageNote, lines.length, true));
  return Block(el, 'session-stage', BOARD_TITLES.stage, lines);
}

function TimelineBlock(el: ClientElements, model: BoardModel): JSX.Element {
  const lines = model.timeline.map((row, index) =>
    Line(el, row.text, index, !row.hasData),
  );
  return Block(el, 'session-timeline', BOARD_TITLES.timeline, lines);
}

function VisibilityBlock(el: ClientElements, model: BoardModel): JSX.Element {
  const lines = model.visibility.flatMap((row, index) => [
    Line(el, row.head, index * 2),
    Line(el, row.counts, index * 2 + 1, true),
  ]);
  return Block(el, 'session-visibility', BOARD_TITLES.visibility, lines);
}

function LogBlock(el: ClientElements, model: BoardModel): JSX.Element {
  const { Text } = el;
  const lines =
    model.log.length === 0
      ? [
          <Text key="empty" dimColor italic>
            nenhum evento ainda
          </Text>,
        ]
      : model.log.map((text, index) => Line(el, text, index));
  return Block(el, 'session-log', BOARD_TITLES.log, lines);
}

const SessionBoard: ClientModule<SessionBoardSnapshot, TickState> = (
  props,
  surface,
) => {
  ensureTicker(surface);
  const el = surface.elements;
  const { Box } = el;
  const now = clockAt(props.now, surface.state?.tick ?? 0);
  const model = boardModel(props, now);
  return (
    <Box
      key="session-columns"
      flexDirection={model.isTwoColumns ? 'row' : 'column'}
      columnGap={COLUMN_GAP}
    >
      <Box flexDirection="column" width={model.blockWidth}>
        {StageBlock(el, model)}
        {TimelineBlock(el, model)}
      </Box>
      <Box flexDirection="column" width={model.blockWidth}>
        {VisibilityBlock(el, model)}
        {LogBlock(el, model)}
      </Box>
    </Box>
  );
};

export default SessionBoard;
