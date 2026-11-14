import type { Alert } from '../lib/alerts';
import { toneProps } from '../ui/kit';
import type { Ui } from '../ui/kit';

const HINT = 'ctrl+x p abre o painel';

const GLYPH: Record<Alert['level'], string> = { error: '✖', warning: '⚠' };

/**
 * Band above the prompt: one colored line per alert plus the panel shortcut.
 */
export function AlertBand(ui: Ui, alerts: readonly Alert[]): JSX.Element {
  const { Box, Text } = ui;
  return (
    <Box flexDirection="column">
      {alerts.map((alert) => (
        <Text key={alert.text} {...toneProps(alert.level)}>
          {`${GLYPH[alert.level]} ${alert.text}`}
        </Text>
      ))}
      <Text dimColor>{HINT}</Text>
    </Box>
  );
}
