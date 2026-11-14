import { toneProps } from '../ui/kit';
import type { Ui } from '../ui/kit';
import type { FooterParts } from './status';

/**
 * The footer under the prompt: the engine's own mode labels, dim and joined by
 * " & ", then the panel entry, whose brand and leading problem take the tone.
 */
export function FooterEntry(
  ui: Ui,
  modes: readonly string[],
  parts: FooterParts,
): JSX.Element {
  const { Box, Text } = ui;
  return (
    <Box flexDirection="row" columnGap={1}>
      {modes.length > 0 ? (
        <Text dimColor>{`${modes.join(' & ')} &`}</Text>
      ) : null}
      {parts.prefix === null ? null : (
        <Text {...toneProps(parts.tone)}>{`${parts.prefix} ·`}</Text>
      )}
      <Text bold {...toneProps(parts.tone)}>
        {parts.brand}
      </Text>
      <Text dimColor wrap="truncate-end">
        {parts.body}
      </Text>
    </Box>
  );
}
