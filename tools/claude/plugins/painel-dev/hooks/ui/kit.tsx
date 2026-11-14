import type { Color, Elements } from 'claude-code';

import type { CheckStatus, TabId } from '../../types/index';

export type Ui = Elements['terminal'];

export type Tone = 'success' | 'warning' | 'error' | 'info' | 'muted';

export type Content = JSX.Element | readonly JSX.Element[];

export type TabDef = { id: TabId; label: string; hotkey?: string };

export const TABS: readonly TabDef[] = [
  { id: 'usage', label: 'Uso', hotkey: '1' },
  { id: 'agents', label: 'Agentes', hotkey: '2' },
  { id: 'session', label: 'Sessão', hotkey: '3' },
  { id: 'gitpr', label: 'Git & PR', hotkey: '4' },
  { id: 'flow', label: 'Fluxo', hotkey: '5' },
  { id: 'guide', label: 'Guia', hotkey: '6' },
];

export const STATUS_GLYPH: Record<CheckStatus, string> = {
  ok: '✔',
  fail: '✖',
  pending: '⏳',
  skip: '–',
};

const STATUS_TONE: Record<CheckStatus, Tone> = {
  ok: 'success',
  fail: 'error',
  pending: 'warning',
  skip: 'muted',
};

const KEY_WIDTH = 12;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const MS_PER_SECOND = 1000;
const HOURS_PER_DAY = 24;

const TONE_COLOR: Record<Exclude<Tone, 'muted'>, Color> = {
  success: 'success',
  warning: 'warning',
  error: 'error',
  info: 'cyan',
};

/**
 * Text props for a semantic tone: green success, yellow warning, red error,
 * cyan info and dimmed (gray) muted. Spread into a `Text`.
 */
export const toneProps = (
  tone?: Tone,
): { color?: Color; dimColor?: boolean } => {
  if (tone === undefined) return {};
  return tone === 'muted' ? { dimColor: true } : { color: TONE_COLOR[tone] };
};

/**
 * Shortens `text` to `max` characters, ending with an ellipsis when cut.
 */
export const clip = (text: string, max: number): string =>
  text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1))}…`;

/**
 * Elapsed time in Portuguese: "há 12s", "há 3min", "há 2h".
 * @param elapsedMs - milliseconds between the snapshot and now
 */
export const ageText = (elapsedMs: number): string => {
  const seconds = Math.max(0, Math.round(elapsedMs / MS_PER_SECOND));
  if (seconds < SECONDS_PER_MINUTE) return `há ${seconds}s`;
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  return minutes < MINUTES_PER_HOUR
    ? `há ${minutes}min`
    : `há ${Math.floor(minutes / MINUTES_PER_HOUR)}h`;
};

/**
 * Span in Portuguese: "<1min", "35min", "2h 05min", "3d 4h".
 * @param ms - milliseconds of the span
 */
export const spanText = (ms: number): string => {
  const minutes = Math.floor(
    Math.max(0, ms) / MS_PER_SECOND / SECONDS_PER_MINUTE,
  );
  if (minutes < 1) return '<1min';
  if (minutes < MINUTES_PER_HOUR) return `${minutes}min`;
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  if (hours >= HOURS_PER_DAY)
    return `${Math.floor(hours / HOURS_PER_DAY)}d ${hours % HOURS_PER_DAY}h`;
  const rest = String(minutes % MINUTES_PER_HOUR).padStart(2, '0');
  return `${hours}h ${rest}min`;
};

/**
 * Duration of a check: "45s", "2m05s", or "—" when unknown.
 */
export const durationText = (seconds: number | null): string => {
  if (seconds === null) return '—';
  if (seconds < SECONDS_PER_MINUTE) return `${seconds}s`;
  const rest = String(seconds % SECONDS_PER_MINUTE).padStart(2, '0');
  return `${Math.floor(seconds / SECONDS_PER_MINUTE)}m${rest}s`;
};

/**
 * Bordered card with a bold cyan title and the content below it.
 * @param width - cells or a percentage such as '50%'; absent, it grows to fit
 */
export function Card(
  ui: Ui,
  title: string,
  children: Content,
  options: { width?: number | string; tone?: Tone } = {},
): JSX.Element {
  const { Box, Text } = ui;
  return (
    <Box
      key={`card-${title}`}
      flexDirection="column"
      borderStyle="round"
      borderColor={
        options.tone
          ? TONE_COLOR[options.tone as keyof typeof TONE_COLOR]
          : undefined
      }
      borderDimColor={options.tone === undefined}
      paddingX={1}
      width={options.width}
      flexGrow={1}
    >
      <Text bold color="cyan">
        {title}
      </Text>
      {children}
    </Box>
  );
}

/**
 * One "label  value" row; the label is dim and padded to a fixed column.
 * @param tone - colors the value only
 */
export function KV(
  ui: Ui,
  label: string,
  value: string,
  tone?: Tone,
): JSX.Element {
  const { Box, Text } = ui;
  return (
    <Box flexDirection="row">
      <Text dimColor>{label.padEnd(KEY_WIDTH)}</Text>
      <Text wrap="truncate-end" {...toneProps(tone)}>
        {value}
      </Text>
    </Box>
  );
}

/**
 * Inverse colored chip: " ⎇ master " in red, for instance.
 */
export function Badge(ui: Ui, text: string, tone: Tone = 'info'): JSX.Element {
  const { Text } = ui;
  const color = tone === 'muted' ? 'gray' : TONE_COLOR[tone];
  return (
    <Text inverse color={color}>
      {` ${text} `}
    </Text>
  );
}

/**
 * Colored glyph for a check: ✔ ok, ✖ fail, ⏳ pending, – skip.
 */
export function StatusIcon(ui: Ui, status: CheckStatus): JSX.Element {
  const { Text } = ui;
  return (
    <Text {...toneProps(STATUS_TONE[status])}>{STATUS_GLYPH[status]}</Text>
  );
}

/**
 * Tab strip of plain Buttons keyed `tab-<id>`; the active one is bold and inverse.
 * @param onSelect - called with the pressed tab id
 */
export function TabBar(
  ui: Ui,
  tabs: readonly TabDef[],
  active: TabId,
  onSelect: (id: TabId) => void,
): JSX.Element {
  const { Box, Button, Text } = ui;
  return (
    <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
      {tabs.map((tab) => (
        <Button
          key={`tab-${tab.id}`}
          label={tab.label}
          plain
          hotkey={tab.hotkey}
          onPress={() => onSelect(tab.id)}
        >
          {tab.id === active ? (
            <Text bold inverse>{` ${tab.label} `}</Text>
          ) : (
            <Text dimColor>{` ${tab.label} `}</Text>
          )}
        </Button>
      ))}
    </Box>
  );
}

/**
 * Section heading "── Title" in bold cyan, with optional content below.
 */
export function Section(
  ui: Ui,
  title: string,
  children?: Content,
): JSX.Element {
  const { Box, Text } = ui;
  return (
    <Box flexDirection="column" marginTop={1}>
      <Text bold color="cyan">{`── ${title}`}</Text>
      {children}
    </Box>
  );
}

/**
 * Button that runs `onPress`. The key defaults to the label: pass `key` when
 * two buttons in the same view share a label. A `hotkey` only fires while the
 * panel is focused.
 */
export function ActionButton(
  ui: Ui,
  label: string,
  onPress: () => void,
  options: {
    key?: string;
    variant?: 'primary' | 'secondary';
    hotkey?: string;
  } = {},
): JSX.Element {
  const { Button } = ui;
  return (
    <Button
      key={options.key ?? label}
      label={label}
      variant={options.variant}
      hotkey={options.hotkey}
      onPress={() => onPress()}
    />
  );
}

export type HotkeyPair = { key: string; label: string };

/**
 * Line that tells which key fires each button while the panel has focus,
 * built from the same pairs that feed the buttons. Empty list gives an empty
 * string.
 */
export function hotkeyHint(pairs: readonly HotkeyPair[]): string {
  if (pairs.length === 0) return '';
  const items = pairs.map((pair) => `${pair.key} ${pair.label}`);
  return `teclas (com o painel em foco): ${items.join(' · ')}`;
}

/**
 * Dim italic line for a missing or unavailable section: "indisponível", "sem PR".
 */
export function EmptyState(ui: Ui, text: string): JSX.Element {
  const { Text } = ui;
  return (
    <Text dimColor italic>
      {text}
    </Text>
  );
}
