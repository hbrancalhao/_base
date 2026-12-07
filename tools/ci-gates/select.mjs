import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const docsPath =
  /^(?:docs\/|\.agent\/|(?:README|CONTRIBUTING|CHANGELOG|SECURITY|CODE_OF_CONDUCT|LICENSE)(?:\.[^/]+)?$)/i;
const manifestPath =
  /(?:^|\/)(?:package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|package-lock\.json|npm-shrinkwrap\.json|bun\.lockb?|bunfig\.toml|yarn\.lock|\.npmrc)$/;
const workspacePath =
  /^(?:\.github\/|tools\/ci-gates\/|patches\/|(?:nx|workspace|angular)\.json$|tsconfig[^/]*\.json$|(?:eslint\.config|jest\.preset|jest\.config|vitest\.config)\.[^/]+$|\.nxignore$|\.nvmrc$|\.node-version$)/;
const migrationPath =
  /(?:^|[./-])(?:migrations?|entities|entity|database|schema|data-source|ormconfig|prisma)(?:[./-]|$)/i;
const dockerPath =
  /(?:^|\/)(?:Dockerfile[^/]*|[^/]*\.Dockerfile|\.dockerignore|(?:docker-)?compose[^/]*\.ya?ml)$/i;
const mobilePath = /^(?:apps|libs)\/mobile(?:\/|-)/;

function git(...args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
}

function commit(sha) {
  if (!/^[a-f0-9]{40}$/i.test(sha ?? '')) return '';
  try {
    return git('rev-parse', '--verify', sha + '^{commit}').trim();
  } catch {
    return '';
  }
}

function isAncestor(base, head) {
  try {
    git('merge-base', '--is-ancestor', base, head);
    return true;
  } catch {
    return false;
  }
}

function changes() {
  const head = commit(process.env.HEAD_SHA);
  if (!head || head !== git('rev-parse', 'HEAD').trim())
    throw new Error('HEAD_SHA differs from checked-out HEAD.');
  const base = commit(process.env.BASE_SHA);
  if (!base || !isAncestor(base, head))
    return { head, base: '', mode: 'full', paths: [] };

  // Inspect the merge commit that the checks will actually execute. Disable rename
  // detection so moving a code file into docs still counts as a code change.
  const paths = git(
    'diff',
    '--name-only',
    '--no-renames',
    '-z',
    base,
    head,
    '--',
  )
    .split('\0')
    .filter(Boolean);
  const codePaths = paths.filter((path) => !docsPath.test(path));
  const mode =
    codePaths.length === 0
      ? 'docs'
      : codePaths.some(
            (path) => manifestPath.test(path) || workspacePath.test(path),
          )
        ? 'full'
        : 'affected';
  return { head, base, mode, paths: codePaths };
}

function flags({ head, base, mode, paths }) {
  return {
    head,
    base,
    mode,
    needs_install: mode !== 'docs',
    migration:
      mode === 'full' || paths.some((path) => migrationPath.test(path)),
    docker: mode === 'full' || paths.some((path) => dockerPath.test(path)),
    mobile: mode === 'full' || paths.some((path) => mobilePath.test(path)),
    dependency:
      mode === 'full' || paths.some((path) => manifestPath.test(path)),
  };
}

function nxProjects(selection, target) {
  const [command, ...prefix] = (process.env.CI_NX_COMMAND || 'pnpm exec nx')
    .trim()
    .split(/\s+/);
  const args = [...prefix, 'show', 'projects', '--json'];
  if (selection.mode === 'affected')
    args.push(
      '--affected',
      '--base=' + selection.base,
      '--head=' + selection.head,
    );
  if (target) args.push('--with-target=' + target);

  const projects = JSON.parse(
    execFileSync(command, args, {
      encoding: 'utf8',
      env: {
        ...process.env,
        NX_DAEMON: 'false',
        NX_NO_CLOUD: 'true',
        FORCE_COLOR: '0',
      },
      stdio: ['ignore', 'pipe', 'inherit'],
    }),
  );
  if (
    !Array.isArray(projects) ||
    projects.some((project) => typeof project !== 'string')
  ) {
    throw new Error('Nx did not return an array of project names.');
  }
  return projects;
}

function plan(selection) {
  const names = (process.env.CI_TARGETS || 'lint,typecheck,test,build')
    .split(',')
    .map((name) => name.trim());
  if (names.some((target) => !/^[\w:-]+$/.test(target)))
    throw new Error('CI_TARGETS contains an invalid target.');
  const projects = selection.mode === 'docs' ? [] : nxProjects(selection);
  const targets = Object.fromEntries(
    names.map((target) => [
      target,
      selection.mode === 'full' ||
        (selection.mode === 'affected' &&
          nxProjects(selection, target).length > 0),
    ]),
  );
  return { ...targets, targets, projects, has_projects: projects.length > 0 };
}

const command = process.argv[2];
if (!['preflight', 'plan'].includes(command))
  throw new Error('Usage: node tools/ci-gates/select.mjs preflight|plan');
const selection = changes();
const outputs = {
  ...flags(selection),
  ...(command === 'plan' ? plan(selection) : {}),
};
if (process.env.GITHUB_OUTPUT) {
  for (const [key, value] of Object.entries(outputs)) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      key +
        '=' +
        (typeof value === 'string' ? value : JSON.stringify(value)) +
        '\n',
    );
  }
}
console.log(JSON.stringify(outputs, null, 2));
