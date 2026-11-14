import type {
  EngineInterface,
  SessionCost,
  SessionRateLimit,
} from 'claude-code';

import type { UsageSnapshot } from '../../types/index';

type UsageFigures = {
  context: { tokens?: number; window: number; percent?: number };
  rateLimits: readonly SessionRateLimit[];
  cost?: SessionCost;
};

export const toUsage = (
  figures: UsageFigures,
  at: number,
  startedAt: number | null,
): UsageSnapshot => ({
  at,
  startedAt,
  limits: figures.rateLimits.map((limit) => ({
    kind: limit.kind,
    percentUsed: limit.percentUsed,
    resetsAt: limit.resetsAt ?? null,
  })),
  costUsd: figures.cost?.usd ?? null,
  tokens: figures.context.tokens ?? null,
  window: figures.context.window,
  contextPercent: figures.context.percent ?? null,
});

export async function readUsage(
  $: EngineInterface,
): Promise<UsageSnapshot | null> {
  try {
    const usage = await $.session.usage();
    return toUsage(usage, await $.clock.now(), usage.startedAt);
  } catch {
    return null;
  }
}
