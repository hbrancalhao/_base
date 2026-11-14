export type TabId = 'usage' | 'agents' | 'session' | 'gitpr' | 'flow' | 'guide';

export type PanelSize = 'normal' | 'full';

export type Collected<T> =
  | { isOk: true; at: number; data: T }
  | { isOk: false; at: number; error: string };

export type GitChange = {
  code: string;
  path: string;
};

export type GitCommit = {
  hash: string;
  subject: string;
};

export type GitSnapshot = {
  branch: string;
  base: string | null;
  upstream: string | null;
  isProtected: boolean;
  ahead: number | null;
  behind: number | null;
  changes: GitChange[];
  commitsAhead: GitCommit[];
  lastCommit: GitCommit | null;
};

export type CheckStatus = 'ok' | 'fail' | 'pending' | 'skip';

export type CiState = 'pass' | 'fail' | 'pending' | 'none';

export type PrCheck = {
  name: string;
  status: CheckStatus;
  durationSec: number | null;
  url: string | null;
};

export type PrChecksSummary = {
  ok: number;
  fail: number;
  pending: number;
  skip: number;
};

export type PrData = {
  number: number;
  title: string;
  state: string;
  url: string;
  mergeable: string;
  reviewDecision: string | null;
  checks: PrCheck[];
  summary: PrChecksSummary;
  ci: CiState;
};

export type PrSnapshot = PrData | null;

export type CiMark = {
  number: number;
  ci: CiState;
};

export type GoalQueue = {
  name: string;
  done: number | null;
  total: number | null;
};

export type GoalSnapshot = {
  queues: GoalQueue[];
  done: number | null;
  total: number | null;
};

export type SessionSnapshot = {
  sessionId: string;
  model: string | null;
  lastCommand: string | null;
};

export type UsageLimit = {
  kind: string;
  percentUsed: number;
  resetsAt: string | null;
};

export type UsageSnapshot = {
  at: number;
  startedAt: number | null;
  limits: UsageLimit[];
  costUsd: number | null;
  tokens: number | null;
  window: number | null;
  contextPercent: number | null;
};

export type FlowCommand = {
  name: string;
  model: string;
  use: string;
};

export type ComplexityLevel = {
  level: string;
  effort: string;
  when: string;
};

export type FlowConfigSnapshot = {
  commands: FlowCommand[];
  levels: ComplexityLevel[];
  signals: string | null;
  modelLabels: Record<string, string>;
};

export type PackageManager = 'pnpm' | 'npm' | 'yarn' | 'bun';

export type ComposeState = 'up' | 'down' | 'unknown';

export type ComposeSnapshot = {
  file: string;
  state: ComposeState;
  running: number;
};

export type LocalEnvSnapshot = {
  manager: PackageManager | null;
  isNx: boolean;
  scripts: string[];
  compose: ComposeSnapshot | null;
};

export type EffortValue = string | number | null;

export type LogTone = 'success' | 'warning' | 'error' | 'info' | 'muted';

export type AgentRunStatus =
  | 'pending'
  | 'running'
  | 'waiting'
  | 'idle'
  | 'completed'
  | 'failed'
  | 'killed';

export type SessionSegment = {
  actor: string;
  turnId: string | null;
  start: number;
  end: number | null;
  reason: string | null;
};

export type LeadNode = {
  model: string | null;
  effort: EffortValue;
  status: 'running' | 'idle';
  turnStartedAt: number | null;
  stepCount: number;
  toolCount: number;
  lastTool: string | null;
  tokensIn: number;
  tokensOut: number;
  turnCount: number;
  turnId: string | null;
};

export type AgentNode = {
  id: string;
  type: string;
  name: string | null;
  description: string;
  model: string | null;
  effort: EffortValue;
  parentId: string | null;
  background: boolean;
  status: AgentRunStatus;
  startedAt: number;
  endedAt: number | null;
  stepCount: number;
  toolCount: number;
  lastTool: string | null;
  tokensIn: number;
  tokensOut: number;
  turnCount: number;
  reason: string | null;
};

export type FlowLogEntry = {
  at: number;
  actor: string;
  action: string;
  outcome: string | null;
  tone: LogTone;
};

export type AgentsRegistry = {
  lead: LeadNode;
  agents: AgentNode[];
  log: FlowLogEntry[];
  segments: SessionSegment[];
};

export type AgentsSnapshot = {
  now: number;
  lead: LeadNode;
  agents: AgentNode[];
  log: FlowLogEntry[];
  segments: SessionSegment[];
  labels: Record<string, string>;
};

declare module 'claude-code' {
  interface PluginState {
    'painel-dev': {
      tab: Shaped<TabId>;
      size: Shaped<PanelSize>;
      triage: string;
      git: Shaped<Collected<GitSnapshot> | null>;
      pr: Shaped<Collected<PrSnapshot> | null>;
      goal: Shaped<Collected<GoalSnapshot> | null>;
      session: Shaped<Collected<SessionSnapshot> | null>;
      flowConfig: Shaped<Collected<FlowConfigSnapshot> | null>;
      localEnv: Shaped<Collected<LocalEnvSnapshot> | null>;
      previousCi: Shaped<CiMark | null>;
      lastCommand: string | null;
      contextPercent: number | null;
      usage: Shaped<UsageSnapshot | null>;
      agents: Shaped<AgentsRegistry | null>;
    };
  }
}
