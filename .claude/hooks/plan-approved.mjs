#!/usr/bin/env node
// PostToolUse (ExitPlanMode): quando um plano é aprovado, orienta a criação da PRD.
// O ID da PRD é sequencial no mês (antes era sempre -001 e colidia).
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

const RECENT_MS = 5 * 60 * 1000;

const readStdin = async () => {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return data ? JSON.parse(data) : {};
};

const latestPlan = (plansDir) => {
  if (!existsSync(plansDir)) return null;
  const now = Date.now();
  return readdirSync(plansDir)
    .filter((name) => name.endsWith('.md') && !name.startsWith('README'))
    .map((name) => ({ path: join(plansDir, name), mtime: statSync(join(plansDir, name)).mtimeMs }))
    .filter(({ mtime }) => now - mtime < RECENT_MS)
    .sort((a, b) => b.mtime - a.mtime)[0]?.path ?? null;
};

const nextPrdId = (tasksDir) => {
  const month = new Date().toISOString().slice(0, 7);
  const taken = readdirSync(tasksDir).filter((name) => name.startsWith(`PRD-${month}-`)).length;
  return `PRD-${month}-${String(taken + 1).padStart(3, '0')}`;
};

const main = async () => {
  const input = await readStdin();
  const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
  const plan = latestPlan(join(projectDir, '.agent', 'Plans'));
  if (!plan) return;

  const tasksDir = join(projectDir, '.agent', 'Tasks');
  mkdirSync(tasksDir, { recursive: true });
  const slug = basename(plan, '.md').toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_-]/g, '');
  const prdFile = join(tasksDir, `${nextPrdId(tasksDir)}_${slug}.md`);

  const message = [
    `Plano aprovado: ${plan}. A PRD correspondente vai em ${prdFile}.`,
    'Próximos passos do fluxo: investigar contexto com subagentes (Explore para padrões do código, Plan para validar arquitetura),',
    'escrever a PRD seguindo o template de .agent/Tasks/README.md e arquivar o plano em .agent/Plans/archive/.',
  ].join(' ');
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: message } }));
};

main().catch(() => process.exit(0));
