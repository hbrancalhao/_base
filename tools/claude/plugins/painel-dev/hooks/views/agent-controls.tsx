import type { AgentNode } from '../../types/index';
import { emptyRegistry, plural } from '../lib/agents';
import { STATUS_LABEL } from '../lib/models';
import { ActionButton, EmptyState, Section, hotkeyHint } from '../ui/kit';
import type { HotkeyPair } from '../ui/kit';
import type { ViewProps } from '../ui/props';

const MAX_CONTROLLED = 8;
const BACK_HOTKEY = 'b';
const BACK_LABEL = 'voltar ao lead';
const ABORT_HOTKEY = 'i';
const ABORT_LABEL = 'interromper lead';
const CONTROLLABLE: readonly string[] = ['running', 'waiting', 'idle'];

const byStart = (left: AgentNode, right: AgentNode): number =>
  left.startedAt - right.startedAt;

const eligibleAgents = (props: ViewProps): AgentNode[] =>
  (props.data.agents ?? emptyRegistry()).agents
    .filter((agent) => CONTROLLABLE.includes(agent.status))
    .sort(byStart);

const isLeadInterruptible = (props: ViewProps): boolean =>
  props.data.canAbortLead &&
  (props.data.agents ?? emptyRegistry()).lead.status === 'running';

/**
 * True when the controls have something to act on: an interruptible lead, an
 * eligible agent or an agent in view.
 */
export function hasControls(props: ViewProps): boolean {
  return (
    isLeadInterruptible(props) ||
    props.viewAgentId !== null ||
    eligibleAgents(props).length > 0
  );
}

function ViewingRow(props: ViewProps, agents: AgentNode[]): JSX.Element | null {
  const { ui, actions, viewAgentId } = props;
  const { Box, Text } = ui;
  if (viewAgentId === null) return null;
  const viewed = agents.find((agent) => agent.id === viewAgentId);
  return (
    <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
      <Text color="cyan">{`em vista: ${viewed?.type ?? viewAgentId} · o próximo Enter vai para este agente`}</Text>
      {ActionButton(ui, BACK_LABEL, () => actions.viewAgent(null), {
        key: 'view-lead',
        hotkey: BACK_HOTKEY,
      })}
    </Box>
  );
}

function LeadRow(props: ViewProps, isInterruptible: boolean): JSX.Element {
  const { ui, actions } = props;
  const { Box, Text } = ui;
  const isRunning =
    (props.data.agents ?? emptyRegistry()).lead.status === 'running';
  const status = isRunning ? STATUS_LABEL.running : STATUS_LABEL.idle;
  return (
    <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
      <Text>{`lead · ${status}`}</Text>
      {isInterruptible
        ? ActionButton(ui, ABORT_LABEL, () => actions.abortLead(), {
            key: 'abort-lead',
            hotkey: ABORT_HOTKEY,
          })
        : null}
    </Box>
  );
}

function controlHotkeys(
  isViewing: boolean,
  isLeadRunning: boolean,
): HotkeyPair[] {
  return [
    ...(isLeadRunning ? [{ key: ABORT_HOTKEY, label: ABORT_LABEL }] : []),
    ...(isViewing ? [{ key: BACK_HOTKEY, label: BACK_LABEL }] : []),
  ];
}

function HotkeyLine(
  props: ViewProps,
  isLeadRunning: boolean,
): JSX.Element | null {
  const { Text } = props.ui;
  const hint = hotkeyHint(
    controlHotkeys(props.viewAgentId !== null, isLeadRunning),
  );
  return hint === '' ? null : <Text dimColor>{hint}</Text>;
}

function AgentRow(props: ViewProps, agent: AgentNode): JSX.Element {
  const { ui, actions } = props;
  const { Box, Input, Text } = ui;
  return (
    <Box key={agent.id} flexDirection="column">
      <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
        <Text>{`${agent.type} · ${STATUS_LABEL[agent.status]}`}</Text>
        {ActionButton(ui, 'ver', () => actions.viewAgent(agent.id), {
          key: `view-${agent.id}`,
        })}
      </Box>
      <Input
        key={`msg-${agent.id}`}
        label="mensagem"
        placeholder="ex.: pare e resuma o que achou"
        submitLabel="enviar"
        onSubmit={(value) => actions.sendToAgent(agent.id, value)}
      />
    </Box>
  );
}

function HiddenNote(ui: ViewProps['ui'], hidden: number): JSX.Element | null {
  if (hidden <= 0) return null;
  const count = plural(hidden, 'agente', 'agentes');
  return <ui.Text dimColor>{`+${count} fora da lista`}</ui.Text>;
}

/**
 * Controls shared by the Agents and Session tabs: which transcript is in view,
 * interrupting the lead and messaging each live agent. Typed text goes straight
 * to the action and is never kept in a prop or in state.
 */
export function AgentControls(props: ViewProps): JSX.Element {
  const { Box } = props.ui;
  const registry = props.data.agents ?? emptyRegistry();
  const isInterruptible = isLeadInterruptible(props);
  const eligible = eligibleAgents(props);
  const controlled = eligible.slice(0, MAX_CONTROLLED);
  const isEmpty = controlled.length === 0 && !isInterruptible;
  return Section(
    props.ui,
    'Controle',
    <Box flexDirection="column">
      {ViewingRow(props, registry.agents)}
      {isEmpty ? (
        EmptyState(props.ui, 'nenhum agente ativo para controlar')
      ) : (
        <Box flexDirection="column">
          {LeadRow(props, isInterruptible)}
          {controlled.map((agent) => AgentRow(props, agent))}
          {HiddenNote(props.ui, eligible.length - controlled.length)}
        </Box>
      )}
      {HotkeyLine(props, isInterruptible)}
    </Box>,
  );
}
