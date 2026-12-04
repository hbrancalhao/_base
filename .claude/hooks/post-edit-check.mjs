#!/usr/bin/env node
// PostToolUse (Write|Edit): aponta violações de padrão no arquivo recém-gravado.
// - *.component.ts: NgModule, @Input/@Output, BehaviorSubject, *ngIf/*ngFor.
// - *.ts: imports via barrel, comparando com as chaves de path de tsconfig.base.json
//   (só alias sem "/*" é barrel; '@angular/core' e afins não são flagrados).
// Output: JSON com hookSpecificOutput.additionalContext (stdout puro em PostToolUse não chega ao Claude).
import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const COMPONENT_RULES = [
  ['NgModule', /NgModule/],
  ['@Input', /@Input\(/],
  ['@Output', /@Output\(/],
  ['BehaviorSubject', /BehaviorSubject/],
  ['legacy-directives', /\*ngIf|\*ngFor/],
];

const readStdin = async () => {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return data ? JSON.parse(data) : {};
};

const loadBarrelAliases = (projectDir) => {
  const tsconfigPath = join(projectDir, 'tsconfig.base.json');
  if (!existsSync(tsconfigPath)) return new Set();
  const paths = JSON.parse(readFileSync(tsconfigPath, 'utf8')).compilerOptions?.paths ?? {};
  return new Set(Object.keys(paths).filter((alias) => !alias.endsWith('/*')));
};

const componentIssues = (file, source) =>
  file.endsWith('.component.ts') ? COMPONENT_RULES.filter(([, re]) => re.test(source)).map(([label]) => label) : [];

const barrelImports = (file, source, aliases) => {
  if (!file.endsWith('.ts') || aliases.size === 0) return [];
  const specifiers = [...source.matchAll(/from\s+['"]([^'"]+)['"]/g)].map(([, spec]) => spec);
  return [...new Set(specifiers.filter((spec) => aliases.has(spec)))];
};

const buildMessage = (file, issues, barrels) => {
  const parts = [];
  if (issues.length) parts.push(`${basename(file)} usa padrões fora do projeto (${issues.join(', ')}). O padrão é standalone, input()/output(), signals e @if/@for — ref: .agent/System/architecture-knowledge/12-FRONTEND-PATTERNS.md.`);
  if (barrels.length) parts.push(`${basename(file)} importa via barrel: ${barrels.join(', ')}. O projeto usa import direto (@scope/lib/caminho/arquivo) — ref: .agent/System/barrel_best_practices.md.`);
  return parts.join(' ');
};

const main = async () => {
  const input = await readStdin();
  const file = input.tool_input?.file_path;
  if (!file || !file.endsWith('.ts') || !existsSync(file)) return;

  const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
  const source = readFileSync(file, 'utf8');
  const message = buildMessage(file, componentIssues(file, source), barrelImports(file, source, loadBarrelAliases(projectDir)));
  if (!message) return;

  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: message } }));
};

main().catch(() => process.exit(0));
