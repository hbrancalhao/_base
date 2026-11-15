import { atom, read, update } from 'claude-code';
import type {
  EngineInterface,
  Register,
  SessionMeasureInput,
} from 'claude-code';

import type { Alert, Usage } from '../types/index';
import { gitAlerts, signatureOf, usageAlerts } from './alerts';
import { readGitStatus } from './git';

const EMPTY_USAGE: Usage = { contextPercent: null, limit: null };

const gitState = atom(
  { plugin: 'painel-dev', key: 'gitStatus' } as const,
  null,
);
const usageState = atom(
  { plugin: 'painel-dev', key: 'usage' } as const,
  EMPTY_USAGE,
);
const dismissedState = atom(
  { plugin: 'painel-dev', key: 'dismissed' } as const,
  null,
);

let isRefreshing = false;
let isClosing = false;

/**
 * Re-reads the local git state; one reading at a time, none once the
 * session is closing, so nothing is left running at exit.
 */
async function refreshGit($: EngineInterface): Promise<void> {
  if (isRefreshing || isClosing) return;
  isRefreshing = true;
  const status = await readGitStatus($).finally(() => (isRefreshing = false));
  await update($, gitState, () => status);
}

function highestLimit(e: SessionMeasureInput): Usage['limit'] {
  const top = [...e.rateLimits].sort(
    (a, b) => b.percentUsed - a.percentUsed,
  )[0];
  return top === undefined
    ? null
    : { kind: top.kind, percent: top.percentUsed };
}

function toUsage(e: SessionMeasureInput): Usage {
  return { contextPercent: e.context.percent ?? null, limit: highestLimit(e) };
}

async function currentAlerts($: EngineInterface): Promise<Alert[]> {
  const [git, usage] = await Promise.all([
    read($, gitState),
    read($, usageState),
  ]);
  return [...gitAlerts(git), ...usageAlerts(usage)];
}

function AlertRow(
  $: EngineInterface,
  ui: ReturnType<EngineInterface['ui']['resolve']>,
  alert: Alert,
): JSX.Element {
  const { Box, Button, Text } = ui;
  const fill = alert.fill;
  return (
    <Box key={alert.key}>
      <Text color={alert.tone}>{`${alert.text} `}</Text>
      {fill === undefined ? null : (
        <Button
          key={`fill-${alert.key}`}
          label={fill}
          onPress={() => $.prompt.fill({ text: fill })}
        />
      )}
    </Box>
  );
}

export const register: Register = (on) => {
  on('session.start', async ($, e, next) => {
    isClosing = false;
    const started = await next(e);
    void refreshGit($).catch(() => undefined);
    return started;
  }).catch(($, e, next) => next(e));

  on('turn.complete', async ($, e, next) => {
    const completed = await next(e);
    void refreshGit($).catch(() => undefined);
    return completed;
  }).catch(($, e, next) => next(e));

  on('session.measure', async ($, e, next) => {
    await update($, usageState, () => toUsage(e));
    return next(e);
  }).catch(($, e, next) => next(e));

  on('session.end', ($, e, next) => {
    isClosing = true;
    return next(e);
  });

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const alerts = await currentAlerts($);
    const signature = signatureOf(alerts);
    const isQuiet =
      alerts.length === 0 ||
      e.props.hasSurvey ||
      signature === (await read($, dismissedState));
    if (isQuiet) return next(e);
    const ui = $.ui.resolve(e);
    return (
      <ui.Box flexDirection="row" flexWrap="wrap">
        {alerts.map((alert) => AlertRow($, ui, alert))}
        <ui.Button
          key="dismiss"
          label="ocultar"
          onPress={() => update($, dismissedState, () => signature)}
        />
      </ui.Box>
    );
  }).catch(($, e, next) => next(e));
};
