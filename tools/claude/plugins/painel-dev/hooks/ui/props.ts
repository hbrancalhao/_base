import type {
  AgentsRegistry,
  Collected,
  FlowConfigSnapshot,
  GitSnapshot,
  LocalEnvSnapshot,
  PanelSize,
  PrSnapshot,
  SessionSnapshot,
  TabId,
  UsageSnapshot,
} from '../../types/index';
import type { ArgCommand } from '../lib/send';
import type { Ui } from './kit';

export type PanelData = {
  git: Collected<GitSnapshot> | null;
  pr: Collected<PrSnapshot> | null;
  session: Collected<SessionSnapshot> | null;
  flowConfig: Collected<FlowConfigSnapshot> | null;
  localEnv: Collected<LocalEnvSnapshot> | null;
  usage: UsageSnapshot | null;
  contextPercent: number | null;
  agents: AgentsRegistry | null;
  clientFault: string | null;
  triage: string;
  size: PanelSize;
  canAbortLead: boolean;
  now: number;
};

export type PanelActions = {
  fill: (text: string) => void;
  setTriage: (text: string) => void;
  setTab: (tab: TabId) => void;
  toggleSize: () => void;
  refresh: () => void;
  run: (text: string) => void;
  runWithArgs: (command: ArgCommand) => void;
  triage: (description: string) => void;
  viewAgent: (agentId: string | null) => void;
  sendToAgent: (agentId: string, text: string) => void;
  abortLead: () => void;
};

export type ViewProps = {
  ui: Ui;
  columns: number;
  rows: number;
  placement: 'dock' | 'inline';
  isFocused: boolean;
  viewAgentId: string | null;
  data: PanelData;
  actions: PanelActions;
};
