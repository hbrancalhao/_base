import type { AgentsSnapshot } from '../../types/index';
import { emptyRegistry, offStageNote, onStage } from '../lib/agents';
import { FAMILIES, FAMILY_COLOR, STATUS_LABEL } from '../lib/models';
import { EmptyState, KV, Section } from '../ui/kit';
import type { ViewProps } from '../ui/props';
import { AgentControls, hasControls } from './agent-controls';
import { OverviewCards } from './overview';

function Legend({ ui }: ViewProps): JSX.Element {
  const { Box, Text } = ui;
  return (
    <Box flexDirection="row" columnGap={2}>
      {FAMILIES.map((family) => (
        <Text color={FAMILY_COLOR[family]}>{`● ${family}`}</Text>
      ))}
    </Box>
  );
}

const snapshotOf = ({ data }: ViewProps): AgentsSnapshot => {
  const registry = data.agents ?? emptyRegistry();
  const config = data.flowConfig?.isOk ? data.flowConfig.data : null;
  return {
    now: data.now,
    lead: registry.lead,
    agents: registry.agents,
    log: registry.log,
    segments: registry.segments,
    labels: config?.modelLabels ?? {},
  };
};

function offStageText(ui: ViewProps['ui'], hidden: number): JSX.Element | null {
  const note = offStageNote(hidden);
  return note === null ? null : <ui.Text dimColor>{note}</ui.Text>;
}

function StaticFlow(props: ViewProps, reason: string): JSX.Element {
  const { Box } = props.ui;
  const registry = props.data.agents ?? emptyRegistry();
  const staged = onStage(registry.agents, props.data.now);
  return (
    <Box flexDirection="column">
      {EmptyState(props.ui, `animação indisponível: ${reason}`)}
      {staged.map((agent) =>
        KV(
          props.ui,
          agent.type,
          `${STATUS_LABEL[agent.status] ?? agent.status} · ${agent.description}`,
        ),
      )}
      {offStageText(props.ui, registry.agents.length - staged.length)}
    </Box>
  );
}

export function AgentsView(props: ViewProps): JSX.Element {
  const { Box, Client } = props.ui;
  const isControlsFirst = hasControls(props);
  return (
    <Box flexDirection="column">
      {isControlsFirst ? AgentControls(props) : null}
      {OverviewCards(props)}
      {Section(props.ui, 'Agentes da sessão', Legend(props))}
      <Box marginTop={1}>
        {props.data.clientFault === null ? (
          <Client
            key="agents-flow"
            module="./agents-client.tsx"
            props={snapshotOf(props)}
          />
        ) : (
          StaticFlow(props, props.data.clientFault)
        )}
      </Box>
      {isControlsFirst ? null : AgentControls(props)}
    </Box>
  );
}
