import { spawnSync } from 'node:child_process';
import { assertSafePath } from './caminhos.mjs';

const MAX_BUFFER = 1024 * 1024 * 1024;
const GIT_ENV = {
  ...process.env,
  GIT_OPTIONAL_LOCKS: '0',
  GIT_LITERAL_PATHSPECS: '1',
  LC_ALL: 'C',
};

export class GitError extends Error {}

function run(repo, args, input) {
  const result = spawnSync('git', ['-C', repo, ...args], {
    input,
    maxBuffer: MAX_BUFFER,
    env: GIT_ENV,
  });
  if (result.error) throw new GitError(result.error.message);
  return result;
}

export function git(repo, args, input) {
  const result = run(repo, args, input);
  if (result.status !== 0) {
    const detail = result.stderr.toString().trim();
    throw new GitError(`git ${args.join(' ')} falhou em ${repo}: ${detail}`);
  }
  return result.stdout;
}

export function gitText(repo, args) {
  return git(repo, args).toString('utf8');
}

export function gitSucceeds(repo, args) {
  return run(repo, args).status === 0;
}

export function resolveCommit(repo, ref) {
  const args = ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`];
  const result = run(repo, args);
  if (result.status !== 0) {
    throw new GitError(`Ref "${ref}" não existe em ${repo}`);
  }
  return result.stdout.toString().trim();
}

function parseTreeEntries(output) {
  const entries = new Map();
  for (const record of output.split('\0').filter(Boolean)) {
    const tab = record.indexOf('\t');
    const meta = record.slice(0, tab);
    const path = record.slice(tab + 1);
    const [mode, type, blob] = meta.split(' ');
    if (type !== 'blob') continue;
    assertSafePath(path, 'árvore do repositório');
    entries.set(path, { blob, mode });
  }
  return entries;
}

export function readTree(repo, ref, roots) {
  const args = ['ls-tree', '-r', '-z', '--full-tree', ref, '--', ...roots];
  return parseTreeEntries(gitText(repo, args));
}

function parseBatchOutput(buffer, shas) {
  const blobs = new Map();
  let offset = 0;
  for (const sha of shas) {
    const headerEnd = buffer.indexOf(0x0a, offset);
    const [, type, size] = buffer
      .toString('utf8', offset, headerEnd)
      .split(' ');
    if (type !== 'blob') throw new GitError(`Objeto ${sha} não é um blob`);
    const start = headerEnd + 1;
    blobs.set(sha, buffer.subarray(start, start + Number(size)));
    offset = start + Number(size) + 1;
  }
  return blobs;
}

export function readBlobs(repo, shas) {
  const unique = [...new Set(shas)];
  if (unique.length === 0) return new Map();
  const output = git(repo, ['cat-file', '--batch'], `${unique.join('\n')}\n`);
  return parseBatchOutput(output, unique);
}

export function mergeFile(ours, base, theirs) {
  const result = spawnSync(
    'git',
    [
      'merge-file',
      '-p',
      '-L',
      'projeto',
      '-L',
      'ancestral',
      '-L',
      '_base',
      ours,
      base,
      theirs,
    ],
    { maxBuffer: MAX_BUFFER, env: GIT_ENV },
  );
  if (result.error || result.status === null || result.status > 127) {
    throw new GitError(
      `git merge-file falhou: ${result.stderr?.toString() ?? result.error}`,
    );
  }
  return { content: result.stdout, conflicts: result.status };
}

/** Blobs que o caminho teve no histórico de `ref`, do mais novo ao mais antigo. */
export function readPathHistory(repo, ref, path, limit = 300) {
  const args = ['log', `-n${limit}`, '--format=', '--raw', '--no-abbrev'];
  const output = gitText(repo, [...args, '--no-renames', ref, '--', path]);
  return output
    .split('\n')
    .filter((line) => line.startsWith(':'))
    .map((line) => line.split(/\s+/)[3])
    .filter((blob) => /^[0-9a-f]{40,64}$/.test(blob) && !/^0+$/.test(blob));
}

export function listAllPaths(repo, ref) {
  const output = gitText(repo, [
    'ls-tree',
    '-r',
    '-z',
    '--name-only',
    '--full-tree',
    ref,
  ]);
  return new Set(output.split('\0').filter(Boolean));
}

export function commitExists(repo, sha) {
  return gitSucceeds(repo, ['cat-file', '-e', `${sha}^{commit}`]);
}

export function isShallow(repo) {
  return (
    gitText(repo, ['rev-parse', '--is-shallow-repository']).trim() === 'true'
  );
}

export function isAncestor(repo, ancestor, descendant) {
  return gitSucceeds(repo, [
    'merge-base',
    '--is-ancestor',
    ancestor,
    descendant,
  ]);
}

export function grepFileNames(repo, ref, text) {
  const result = run(repo, [
    'grep',
    '-l',
    '-z',
    '-I',
    '-F',
    '-e',
    text,
    ref,
    '--',
  ]);
  if (result.status > 1) throw new GitError(result.stderr.toString());
  const prefix = `${ref}:`;
  return result.stdout
    .toString('utf8')
    .split('\0')
    .filter(Boolean)
    .map((line) =>
      line.startsWith(prefix) ? line.slice(prefix.length) : line,
    );
}

export function readFileAt(repo, ref, path) {
  return git(repo, ['show', `${ref}:${path}`]);
}
