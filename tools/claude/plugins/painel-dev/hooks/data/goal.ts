import type { EngineInterface } from 'claude-code';

import type { Collected, GoalQueue, GoalSnapshot } from '../../types/index';
import { collect, readText, repoRoot } from './host';

const GOAL_DIR = '.agent/Tasks/goal';
const DELIVERED = /\*\*(\d+)\/(\d+) entregues\*\*/;

export const parseProgress = (
  text: string,
): Pick<GoalQueue, 'done' | 'total'> => {
  const delivered = text.match(DELIVERED);
  return {
    done: delivered ? Number(delivered[1]) : null,
    total: delivered ? Number(delivered[2]) : null,
  };
};

const sumKnown = (values: readonly (number | null)[]): number | null => {
  const known = values.filter((value): value is number => value !== null);
  return known.length === 0 ? null : known.reduce((a, b) => a + b, 0);
};

async function readQueue(
  $: EngineInterface,
  root: string,
  name: string,
): Promise<GoalQueue | null> {
  const path = `${root}/${GOAL_DIR}/${name}/FILA.md`;
  if (!(await $.fs.exists(path).catch(() => false))) return null;
  const content = await readText($, path);
  if (content === null) return null;
  return { name, ...parseProgress(content) };
}

async function gather($: EngineInterface): Promise<GoalSnapshot> {
  const root = await repoRoot($);
  const entries = await $.fs.list(`${root}/${GOAL_DIR}`);
  const names = entries
    .filter((entry) => entry.kind === 'dir')
    .map((entry) => entry.name)
    .sort();
  const read = await Promise.all(names.map((name) => readQueue($, root, name)));
  const queues = read.filter((queue): queue is GoalQueue => queue !== null);
  return {
    queues,
    done: sumKnown(queues.map((queue) => queue.done)),
    total: sumKnown(queues.map((queue) => queue.total)),
  };
}

export function collectGoal(
  $: EngineInterface,
): Promise<Collected<GoalSnapshot>> {
  return collect($, () => gather($));
}
