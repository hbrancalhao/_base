import {
  ActionButton,
  Badge,
  ageText,
  TABS,
  TabBar,
  toneProps,
} from '../ui/kit';
import type { ViewProps } from '../ui/props';
import type { TabId } from '../../types/index';
import { fullNote, resizeHint } from '../lib/pane';
import { AgentsView } from './agents';
import { FlowView } from './flow';
import { GitPrView } from './gitpr';
import { GuideView } from './guide';
import { SessionBoardView } from './session-board';
import { UsageView } from './usage';

const BRAND = '◆ Painel Dev';
const FOCUS_HINT = 'ctrl+x tab para usar as teclas';

const VIEWS: Record<TabId, (props: ViewProps) => JSX.Element> = {
  usage: UsageView,
  agents: AgentsView,
  session: SessionBoardView,
  gitpr: GitPrView,
  flow: FlowView,
  guide: GuideView,
};

const newestAt = (props: ViewProps): number | null => {
  const { git, pr, session, flowConfig } = props.data;
  const times = [git, pr, session, flowConfig].flatMap((snap) =>
    snap ? [snap.at] : [],
  );
  return times.length === 0 ? null : Math.max(...times);
};

function SizeRow(props: ViewProps): JSX.Element {
  const { Box, Text } = props.ui;
  const { data, actions, ui } = props;
  const label = data.size === 'full' ? '⤡ Normal' : '⤢ Expandir';
  const seat = props.placement === 'dock' ? 'docado' : 'inline';
  return (
    <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
      {ActionButton(ui, label, actions.toggleSize, {
        key: 'size',
        hotkey: 'e',
      })}
      <Text dimColor>{`${props.columns}×${props.rows} · ${seat}`}</Text>
      <Text dimColor>{resizeHint(props.placement)}</Text>
      {data.size === 'full' ? (
        <Text dimColor>{fullNote(props.placement)}</Text>
      ) : null}
      {props.isFocused ? null : <Text dimColor>{FOCUS_HINT}</Text>}
    </Box>
  );
}

function Header(props: ViewProps): JSX.Element {
  const { Box, Text } = props.ui;
  const { data, actions, ui } = props;
  const git = data.git?.isOk ? data.git.data : null;
  const session = data.session?.isOk ? data.session.data : null;
  const at = newestAt(props);
  return (
    <Box flexDirection="column">
      <Text bold color="cyan">
        {BRAND}
      </Text>
      <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
        {git ? (
          Badge(ui, `⎇ ${git.branch}`, git.isProtected ? 'error' : 'success')
        ) : (
          <Text dimColor>⎇ —</Text>
        )}
        <Text {...toneProps('info')}>{session?.model ?? '—'}</Text>
        <Text dimColor>
          {session?.lastCommand ? `/${session.lastCommand}` : '—'}
        </Text>
        <Text dimColor>
          {at === null ? 'sem dados' : `atualizado ${ageText(data.now - at)}`}
        </Text>
        {ActionButton(ui, '↻ Atualizar', actions.refresh, { key: 'refresh' })}
      </Box>
      {SizeRow(props)}
    </Box>
  );
}

/**
 * Whole panel: header, tab strip and the view of the active tab.
 * @param tab - active tab id, from `$.state`
 */
export function PanelShell(props: ViewProps & { tab: TabId }): JSX.Element {
  const { Box } = props.ui;
  return (
    <Box flexDirection="column" gap={1}>
      {Header(props)}
      {TabBar(props.ui, TABS, props.tab, props.actions.setTab)}
      {VIEWS[props.tab](props)}
    </Box>
  );
}
