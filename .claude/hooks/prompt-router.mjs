#!/usr/bin/env node
// UserPromptSubmit: injeta o lembrete de fluxo certo para o pedido.
// - Branch design/ decidida por git.
// - Intenção (scaffold | migration | implementation) por regex; nada casou → sem lembrete.
// Input: JSON no stdin. Output: texto puro no stdout vira contexto para o Claude.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const REMINDERS = {
  design:
    'Branch design/ ativa: seguir .agent/SOPs/design_to_dev_workflow.md e .agent/Tasks/TEMPLATE_design_prd.md. PrimeNG components (não directives), surface colors do dark mode, data-testid em elementos interativos, standalone + signals, @if/@for. Mock data em __fixtures__/.',
  scaffold:
    'Pedido de scaffold: usar /scaffold ou @domain-scaffolder. Criar domain + data-access + data-source + feature, seguir architecture-knowledge/11-MONOREPO-ARCHITECTURE.md, tags type: + scope:, atualizar paths no tsconfig.base.json.',
  migration:
    'Pedido de migração: usar /migrate ou @migration-assistant. Referência: architecture-knowledge/12-FRONTEND-PATTERNS.md (NgModules→standalone, *ngIf→@if, decorators→funções, BehaviorSubject→signals).',
  implementation:
    'Pedido de implementação: ler .agent/System/libs_architecture_pattern.md e .agent/System/base_rules.md antes. Facade Pattern, standalone components, imports diretos.',
};

const CODE_NOUNS =
  'component\\w*|componente\\w*|servi[cç]o\\w*|service\\w*|facade\\w*|endpoint\\w*|rotas?|routes?|p[aá]ginas?|pages?|features?|telas?|form\\w*|guards?|pipes?|directives?|diretivas?|repositor\\w*|stores?|signals?|testes?|tests?|dtos?|interfaces?|m[eé]todos?|fun[cç](?:[aã]o|[oõ]es)|filtros?|campos?|bot[aã]o|bot[oõ]es|modal\\w*|valida[cç]\\w*|controller\\w*|entit\\w*|entidades?';

// Ordem importa: o primeiro que casar vence.
const RULES = [
  ['scaffold', /\bscaffold|\bnew (domain|lib|library|entity)\b|\b(criar|crie|gerar|gere)\s+(um\s+|uma\s+|o\s+|a\s+|novo\s+|nova\s+)*(dom[ií]nio|lib|biblioteca|entidade)\b|\bnova (lib|entidade|biblioteca)\b|\bnovo dom[ií]nio\b|\bnx g\b/i],
  ['migration', /\bmigr(ar|a[cç][aã]o|ate|ation)\b|\bupgrade pattern|\bmoderni[sz]|\bconvert\w*\s+(\*?ngif|\*?ngfor|to signals|para signals)|\bngmodule\w*\s*(→|->|para|to)\s*standalone/i],
  ['implementation', new RegExp(`\\b(implement\\w*|refator\\w*|refactor\\w*)\\b|\\b(criar|crie|adicionar|adicione|gerar|gere|build|develop|create|add)\\w*\\s+(\\S+\\s+){0,4}?(${CODE_NOUNS})\\b`, 'i')],
];

const readStdin = async () => {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return data ? JSON.parse(data) : {};
};

const currentBranch = (cwd) => {
  try {
    return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
};

export const classify = (prompt) => RULES.find(([, re]) => re.test(prompt))?.[0] ?? null;

const main = async () => {
  const input = await readStdin();
  const prompt = input.prompt ?? '';
  if (currentBranch(input.cwd ?? process.cwd()).startsWith('design/')) return process.stdout.write(REMINDERS.design);

  const intent = classify(prompt);
  if (intent) process.stdout.write(REMINDERS[intent]);
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(() => process.exit(0)); // hook nunca bloqueia o prompt
