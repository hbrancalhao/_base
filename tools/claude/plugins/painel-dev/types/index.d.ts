export type GitStatus = {
  conflicts: number;
  behind: number;
  upstream: string | null;
};

export type PlanLimit = { kind: string; percent: number };

export type Usage = {
  contextPercent: number | null;
  limit: PlanLimit | null;
};

export type AlertTone = 'error' | 'warning';

export type Alert = {
  key: string;
  text: string;
  tone: AlertTone;
  fill?: string;
};

declare module 'claude-code' {
  interface PluginState {
    'painel-dev': {
      gitStatus: GitStatus | null;
      usage: Usage;
      dismissed: string | null;
    };
  }
}
