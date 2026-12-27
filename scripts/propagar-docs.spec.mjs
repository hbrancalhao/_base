import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  appendFileSync,
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, {
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Teste',
  GIT_AUTHOR_EMAIL: 'teste@example.com',
  GIT_COMMITTER_NAME: 'Teste',
  GIT_COMMITTER_EMAIL: 'teste@example.com',
});

const { main } = await import('./propagar-docs.mjs');
const { ApplyRefusedError, applyPlan } = await import(
  './propagar-docs/aplicacao.mjs'
);
const { ProtectedPathError, isProtected } = await import(
  './propagar-docs/protecao.mjs'
);
const { indexHistory } = await import('./propagar-docs/historico.mjs');
const { ConfigError, loadConfig, missingConfigMessage } = await import(
  './propagar-docs/config.mjs'
);
const { LOCKED_KEYS, lockFrontmatter } = await import(
  './propagar-docs/frontmatter.mjs'
);
const { UnsafePathError, resolveInside } = await import(
  './propagar-docs/caminhos.mjs'
);
const { parseConfig } = await import('./propagar-docs/config.mjs');
const { changesModelTable, modelRows } = await import(
  './propagar-docs/modelos.mjs'
);
const { readPathHistory } = await import('./propagar-docs/git.mjs');

const A = '.agent/System/';
const REGISTRY = '.agent/propagacao.json';
const PAGES = Array.from(
  { length: 20 },
  (_, i) => `linha ${i + 1} do documento`,
);
const doc = (changes = {}) =>
  `${PAGES.map((line, i) => changes[i + 1] ?? line).join('\n')}\n`;
const TABLE =
  '# Guia\n\n| chave | valor |\n|---|---|\n| a | 1 |\n\nTexto do guia.\n';
const TABLE_FORMATTED =
  '# Guia\n\n\n| chave  | valor |\n| ------ | ----- |\n| a      | 1     |\n\n\nTexto   do guia.  \n';
const BINARY_V1 = doc().replace('linha 1 ', 'linha\0 1 ');
const agent = (fields, body = 'corpo') =>
  `---\n${Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n')}\n---\n${body}\n`;

const roots = [];
after(() => {
  for (const dir of roots) rmSync(dir, { recursive: true, force: true });
});

function sh(cwd, ...args) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function commit(repo, files, message) {
  for (const [path, content] of Object.entries(files)) {
    const file = join(repo, path);
    if (content === null) {
      rmSync(file);
      continue;
    }
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  sh(repo, 'add', '-A');
  sh(repo, 'commit', '-q', '-m', message);
}

function initRepo(dir) {
  mkdirSync(dir, { recursive: true });
  sh(dir, 'init', '-q', '-b', 'main');
  return dir;
}

function publish(base) {
  sh(base, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
}

/** Cria um _base (commits em sequência, publicados em origin/main), um projeto e uma worktree dele. */
function world({ versions, project, projectCommits, config = {}, projeto }) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'propagar-docs-')));
  roots.push(root);
  const base = initRepo(join(root, 'base'));
  versions.forEach((files, i) => commit(base, files, `v${i + 1}`));
  publish(base);
  const repo = initRepo(join(root, 'projeto'));
  for (const files of projectCommits ?? [project]) commit(repo, files, 'p');
  const worktree = join(root, 'worktree');
  sh(repo, 'worktree', 'add', '-q', '-b', 'propagar', worktree);
  const configFile = join(root, 'config.json');
  const w = { root, base, repo, worktree, configFile, config, projeto };
  writeConfig(w);
  return w;
}

function writeConfig(w, overrides = {}) {
  writeFileSync(
    w.configFile,
    JSON.stringify({
      raizes: ['.agent', '.claude/agents'],
      escopo: ['.agent/**', '.claude/agents/**'],
      foraDoEscopo: ['.agent/System/bots/**'],
      grupos: {
        tudo: ['.agent/**', '.claude/agents/**'],
        angular: ['.agent/System/angular_*.md'],
        extra: ['.agent/System/extra.md'],
        substitutos: ['.agent/System/novo.md'],
      },
      substituicoes: {
        '.agent/System/velho.md': ['.agent/System/novo.md'],
      },
      ...w.config,
      projetos: [
        {
          nome: 'loja',
          caminho: w.repo,
          refRemota: 'main',
          branchesProtegidas: ['main', 'develop'],
          excluir: ['angular'],
          ...w.projeto,
          ...overrides,
        },
      ],
    }),
  );
}

function run(w, args) {
  const out = [];
  const err = [];
  const io = {
    stdout: { write: (s) => out.push(s) },
    stderr: { write: (s) => err.push(s) },
  };
  const code = main(['--base', w.base, '--config', w.configFile, ...args], io);
  return { code, stdout: out.join(''), stderr: err.join('') };
}

const report = (result) => JSON.parse(result.stdout).projetos[0];
const byPath = (project) =>
  Object.fromEntries(
    project.arquivos.map((file) => [file.caminho.replace('.agent/', ''), file]),
  );
const apply = (w, extra = []) =>
  run(w, [
    '--aplicar',
    '--projeto',
    'loja',
    '--destino',
    w.worktree,
    '--json',
    ...extra,
  ]);
const read = (w, path) => readFileSync(join(w.worktree, path), 'utf8');
const registry = (w) => JSON.parse(read(w, REGISTRY)).documentos;
const blobOf = (repo, ref, path) =>
  sh(repo, 'rev-parse', `${ref}:${path}`).trim();

function saveInProject(w, files, message = 'projeto') {
  commit(w.worktree, files, message);
}

function advanceBase(w, files) {
  commit(w.base, files, 'v+');
  publish(w.base);
}

describe('classificação', () => {
  const fixture = () =>
    world({
      versions: [
        {
          [`${A}igual.md`]: doc(),
          [`${A}antigo.md`]: doc({ 5: 'versão um' }),
          [`${A}formatado.md`]: TABLE,
          [`${A}modificado.md`]: doc(),
          [`${A}ausente.md`]: doc(),
          [`${A}angular_guia.md`]: doc(),
          [`${A}binario.md`]: BINARY_V1,
          [`${A}apagado-antigo.md`]: doc({ 2: 'conteúdo antigo' }),
          [`${A}apagado-modificado.md`]: doc({ 2: 'conteúdo antigo' }),
          [`${A}apagado-formatado.md`]: TABLE,
          '.agent/Plans/README.md': 'plano v1\n',
          '.agent/Tasks/README.md': 'tarefas v1\n',
          '.agent/Tasks/TEMPLATE_spec.md': 'modelo v1\n',
          '.agent/System/bots/bot.md': 'bot v1\n',
        },
        {
          [`${A}antigo.md`]: doc({ 5: 'versão dois' }),
          [`${A}formatado.md`]: `${TABLE}\nParágrafo novo.\n`,
          [`${A}modificado.md`]: doc({ 2: 'linha 2 nova no _base' }),
          [`${A}binario.md`]: BINARY_V1.replace('linha 3 ', 'linha 3 novo '),
          [`${A}apagado-antigo.md`]: null,
          [`${A}apagado-modificado.md`]: null,
          [`${A}apagado-formatado.md`]: null,
          '.agent/Plans/README.md': 'plano v2\n',
          '.agent/Tasks/README.md': 'tarefas v2\n',
          '.agent/Tasks/TEMPLATE_spec.md': 'modelo v2\n',
        },
      ],
      project: {
        [`${A}igual.md`]: doc(),
        [`${A}antigo.md`]: doc({ 5: 'versão um' }),
        [`${A}formatado.md`]: TABLE_FORMATTED,
        [`${A}modificado.md`]: doc({ 18: 'linha 18 do projeto' }),
        [`${A}angular_guia.md`]: doc({ 1: 'cópia fora do grupo' }),
        [`${A}binario.md`]: BINARY_V1.replace(
          'linha 4 ',
          'linha 4 do projeto ',
        ),
        [`${A}apagado-antigo.md`]: doc({ 2: 'conteúdo antigo' }),
        [`${A}apagado-modificado.md`]: doc({ 2: 'conteúdo do projeto' }),
        [`${A}apagado-formatado.md`]: TABLE_FORMATTED,
        [`${A}so-do-projeto.md`]: 'só aqui\n',
        [`${A}project_profile.md`]: 'perfil\n',
        '.agent/Plans/README.md': 'plano v1\n',
        '.agent/Tasks/README.md': 'tarefas do projeto\n',
        '.agent/Tasks/TEMPLATE_spec.md': 'modelo v1\n',
        'docs/leia.md': `veja ${A}apagado-antigo.md e ${A}apagado-modificado.md\n`,
      },
    });

  test('classifica as classes, soma o universo e não altera o projeto sem --aplicar', () => {
    const w = fixture();
    const result = run(w, ['--json']);
    const project = report(result);
    const files = byPath(project);
    assert.equal(result.code, 0);
    const pair = (name) => [files[name].classe, files[name].acao];
    assert.deepEqual(pair('System/igual.md'), ['igual', 'nenhuma']);
    assert.deepEqual(pair('System/antigo.md'), ['copiaAntiga', 'trocar']);
    assert.deepEqual(pair('System/formatado.md'), ['soFormatacao', 'trocar']);
    assert.deepEqual(pair('System/modificado.md'), ['modificado', 'mesclar']);
    assert.deepEqual(pair('System/ausente.md'), ['ausente', 'listar']);
    assert.equal(files['System/angular_guia.md'].classe, 'foraDoGrupo');
    assert.equal(sh(w.repo, 'status', '--porcelain'), '');
    const sum = Object.entries(project.contagens)
      .filter(([key]) => key !== 'apagado')
      .reduce((acc, [, count]) => acc + count, 0);
    assert.equal(sum, project.total);
  });

  test('protege Plans e Tasks, ignora bots e arquivos que só existem no projeto', () => {
    const w = fixture();
    const files = byPath(report(run(w, ['--json'])));
    assert.equal(files['Plans/README.md'].acao, 'protegido');
    assert.equal(files['Tasks/README.md'].acao, 'protegido');
    assert.equal(files['Tasks/TEMPLATE_spec.md'].acao, 'trocar');
    assert.equal(files['System/bots/bot.md'], undefined);
    assert.equal(files['System/so-do-projeto.md'], undefined);
    assert.equal(files['System/project_profile.md'], undefined);
  });

  test('remove o apagado idêntico a uma versão antiga e só lista o alterado', () => {
    const { apagados } = report(run(fixture(), ['--json']));
    const find = (name) => apagados.find((a) => a.caminho.endsWith(name));
    assert.equal(find('apagado-antigo.md').acao, 'remover');
    assert.equal(find('apagado-modificado.md').acao, 'listar');
    assert.deepEqual(
      [find('apagado-formatado.md').acao, find('apagado-formatado.md').detalhe],
      ['remover', 'só formatação'],
    );
    assert.deepEqual(find('apagado-antigo.md').referencias, ['docs/leia.md']);
  });

  test('arquivo binário modificado vira conflito com motivo, sem derrubar o projeto', () => {
    const project = report(run(fixture(), ['--json']));
    const conflict = project.conflitos.find((c) =>
      c.caminho.endsWith('binario.md'),
    );
    assert.equal(conflict.motivo, 'arquivo binário');
    assert.equal(project.erro, undefined);
  });

  test('o relatório ignora alterações soltas no checkout do projeto', () => {
    const w = fixture();
    const before = report(run(w, ['--json'])).arquivos;
    writeFileSync(join(w.repo, `${A}antigo.md`), 'rascunho local\n');
    writeFileSync(join(w.repo, `${A}novo-local.md`), 'novo\n');
    assert.deepEqual(report(run(w, ['--json'])).arquivos, before);
  });

  test('o apagado no _base é removido mesmo em grupo excluído do projeto', () => {
    const w = world({
      versions: [
        { [`${A}angular_x.md`]: doc() },
        { [`${A}angular_x.md`]: null, [`${A}outro.md`]: doc() },
      ],
      project: { [`${A}angular_x.md`]: doc() },
    });
    const { apagados } = report(run(w, ['--json']));
    assert.equal(apagados[0].acao, 'remover');
  });

  test('o apagado listado em "mantidos" no registro do projeto fica, e o registro preserva a lista', () => {
    const kept = `${A}mantido.md`;
    const w = world({
      versions: [
        { [kept]: doc(), [`${A}b.md`]: doc() },
        { [kept]: null, [`${A}b.md`]: doc({ 3: 'b no V2' }) },
      ],
      project: {
        [kept]: doc(),
        [`${A}b.md`]: doc(),
        [REGISTRY]: `${JSON.stringify({ versao: 1, documentos: {}, mantidos: [kept] })}\n`,
      },
    });
    const { apagados } = report(run(w, ['--json']));
    assert.deepEqual(
      [apagados[0].acao, apagados[0].detalhe],
      ['nenhuma', 'mantido pelo projeto'],
    );
    assert.equal(apply(w).code, 0);
    assert.equal(existsSync(join(w.worktree, kept)), true);
    assert.deepEqual(JSON.parse(read(w, REGISTRY)).mantidos, [kept]);
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'propaga');
    const registered = run(w, [
      '--registrar',
      `${A}b.md`,
      '--projeto',
      'loja',
      '--destino',
      w.worktree,
    ]);
    assert.equal(registered.code, 0);
    assert.deepEqual(JSON.parse(read(w, REGISTRY)).mantidos, [kept]);
  });

  test('"mantidos" que não é lista de caminhos é erro de formato do registro', () => {
    const w = world({
      versions: [{ [`${A}b.md`]: doc() }],
      project: {
        [`${A}b.md`]: doc(),
        [REGISTRY]: `${JSON.stringify({ versao: 1, documentos: {}, mantidos: 'x' })}\n`,
      },
    });
    const result = run(w, ['--json']);
    assert.match(result.stdout + result.stderr, /formato inesperado.*mantidos/);
  });

  test('só cria o ausente quando o grupo do projeto pede', () => {
    const w = fixture();
    const without = byPath(report(run(w, ['--json'])));
    assert.equal(without['System/ausente.md'].acao, 'listar');
    writeConfig(w, { excluir: ['angular'], criar: ['extra'] });
    commit(w.base, { [`${A}extra.md`]: doc() }, 'extra');
    publish(w.base);
    const created = byPath(report(run(w, ['--json'])));
    assert.equal(created['System/extra.md'].acao, 'criar');
    assert.equal(created['System/ausente.md'].acao, 'listar');
  });
});

describe('ancestral e registro', () => {
  const V1 = doc();
  const own = doc({ 18: 'edição do projeto' });

  function evolving() {
    return world({
      versions: [{ [`${A}d.md`]: V1 }],
      projectCommits: [{ [`${A}d.md`]: V1 }, { [`${A}d.md`]: own }],
    });
  }

  test('V1 com edições próprias, mescla V2, o projeto desfaz um trecho e a terceira execução não o traz de volta', () => {
    const w = evolving();
    advanceBase(w, { [`${A}d.md`]: doc({ 2: 'novo no V2' }) });
    const first = report(apply(w));
    assert.equal(byPath(first)['System/d.md'].ancestral, 'historico');
    assert.equal(
      read(w, `${A}d.md`),
      doc({ 2: 'novo no V2', 18: own.split('\n')[17] }),
    );
    assert.equal(
      registry(w)[`${A}d.md`].blob,
      blobOf(w.base, 'HEAD', `${A}d.md`),
    );
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'propaga');

    saveInProject(w, { [`${A}d.md`]: doc({ 18: 'edição do projeto' }) });
    advanceBase(w, {
      [`${A}d.md`]: doc({ 2: 'novo no V2', 10: 'novo no V3' }),
    });
    const second = byPath(report(apply(w)))['System/d.md'];
    assert.equal(second.ancestral, 'registro');
    assert.equal(
      read(w, `${A}d.md`),
      doc({ 10: 'novo no V3', 18: 'edição do projeto' }),
    );
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'propaga');

    const third = byPath(report(apply(w)))['System/d.md'];
    assert.deepEqual([third.acao, third.detalhe], ['nenhuma', 'semNovidade']);
    assert.match(read(w, `${A}d.md`), /linha 2 do documento/);
  });

  test('o conflito listado continua aparecendo na segunda execução e não avança o registro', () => {
    const w = world({
      versions: [{ [`${A}c.md`]: V1 }],
      projectCommits: [
        { [`${A}c.md`]: V1 },
        { [`${A}c.md`]: doc({ 3: 'do projeto' }) },
      ],
    });
    advanceBase(w, { [`${A}c.md`]: doc({ 3: 'do _base' }) });
    for (let i = 0; i < 2; i += 1) {
      const result = report(apply(w));
      assert.deepEqual(
        result.conflitos.map((c) => c.caminho),
        [`${A}c.md`],
      );
      assert.equal(existsSync(join(w.worktree, REGISTRY)), false);
      assert.equal(read(w, `${A}c.md`), doc({ 3: 'do projeto' }));
    }
  });

  test('o conflito resolvido à mão e registrado deixa de aparecer', () => {
    const w = world({
      versions: [{ [`${A}c.md`]: V1 }],
      projectCommits: [
        { [`${A}c.md`]: V1 },
        { [`${A}c.md`]: doc({ 3: 'do projeto' }) },
      ],
    });
    advanceBase(w, { [`${A}c.md`]: doc({ 3: 'do _base' }) });
    assert.equal(report(apply(w)).conflitos.length, 1);
    saveInProject(w, { [`${A}c.md`]: doc({ 3: 'resolvido à mão' }) });
    const registered = run(w, [
      '--registrar',
      `${A}c.md`,
      '--projeto',
      'loja',
      '--destino',
      w.worktree,
    ]);
    assert.equal(registered.code, 0, registered.stderr);
    assert.equal(
      registry(w)[`${A}c.md`].blob,
      blobOf(w.base, 'HEAD', `${A}c.md`),
    );
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'registra');
    const after1 = report(apply(w));
    assert.deepEqual(after1.conflitos, []);
    assert.equal(read(w, `${A}c.md`), doc({ 3: 'resolvido à mão' }));
  });

  test('--registrar recusa arquivo com marcador de conflito, caminho protegido e fora do escopo', () => {
    const w = world({
      versions: [{ [`${A}c.md`]: V1, '.agent/Plans/x.md': 'p\n' }],
      project: { [`${A}c.md`]: V1 },
    });
    saveInProject(w, {
      [`${A}c.md`]: '<<<<<<< ours\na\n=======\nb\n>>>>>>> theirs\n',
    });
    for (const path of [`${A}c.md`, '.agent/Plans/x.md', 'src/x.md']) {
      const result = run(w, [
        '--registrar',
        path,
        '--projeto',
        'loja',
        '--destino',
        w.worktree,
      ]);
      assert.equal(result.code, 2, path);
    }
    assert.equal(existsSync(join(w.worktree, REGISTRY)), false);
  });

  test('o documento removido sai do registro', () => {
    const w = world({
      versions: [{ [`${A}a.md`]: V1, [`${A}b.md`]: V1 }],
      project: { [`${A}a.md`]: V1, [`${A}b.md`]: V1 },
    });
    apply(w);
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'registro');
    assert.deepEqual(Object.keys(registry(w)), [`${A}a.md`, `${A}b.md`]);
    advanceBase(w, { [`${A}b.md`]: null });
    apply(w);
    assert.deepEqual(Object.keys(registry(w)), [`${A}a.md`]);
    assert.equal(existsSync(join(w.worktree, `${A}b.md`)), false);
  });

  test('"nunca recebeu" (origem diferente) e "recebeu e desfez" (muito divergente) ficam separados', () => {
    const other = Array.from({ length: 20 }, (_, i) => `outro assunto ${i}`);
    const w = world({
      versions: [
        { [`${A}nunca.md`]: V1, [`${A}desfez.md`]: V1 },
        {
          [`${A}nunca.md`]: doc({ 1: 'v2' }),
          [`${A}desfez.md`]: doc({ 1: 'v2' }),
        },
      ],
      projectCommits: [
        { [`${A}nunca.md`]: `${other.join('\n')}\n`, [`${A}desfez.md`]: V1 },
        { [`${A}desfez.md`]: `${other.join('\n')}\nlinha 1 do documento\n` },
      ],
    });
    const project = report(run(w, ['--json']));
    assert.deepEqual(
      project.origemDiferente.map((i) => i.caminho),
      [`${A}nunca.md`],
    );
    const undone = project.conflitos.find((c) => c.caminho === `${A}desfez.md`);
    assert.equal(undone.ancestral, 'historico');
    assert.equal(undone.muitoDivergente, true);
    assert.equal(project.origemDiferente.length, 1);
  });

  test('o projeto que começou na versão atual e desfez um trecho não gera conflito', () => {
    const current = doc({ 2: 'v2', 10: 'v2-10' });
    const w = world({
      versions: [{ [`${A}d.md`]: V1 }, { [`${A}d.md`]: current }],
      projectCommits: [
        { [`${A}d.md`]: current },
        { [`${A}d.md`]: doc({ 2: 'v2' }) },
      ],
    });
    const file = byPath(report(run(w, ['--json'])))['System/d.md'];
    assert.deepEqual([file.acao, file.detalhe], ['nenhuma', 'semNovidade']);
  });

  test('sem ancestral confiável e parecido com o atual, lista como "sem ancestral" no limite de semelhança', () => {
    const changed = doc({ 1: 'a', 2: 'b', 3: 'c', 4: 'd' });
    const w = world({
      versions: [{ [`${A}d.md`]: V1 }],
      project: { [`${A}d.md`]: changed },
    });
    const at = report(run(w, ['--json', '--limite', '0.8']));
    assert.deepEqual(
      at.semAncestral.map((i) => i.caminho),
      [`${A}d.md`],
    );
    const above = report(run(w, ['--json', '--limite', '0.81']));
    assert.deepEqual(
      above.origemDiferente.map((i) => i.caminho),
      [`${A}d.md`],
    );
    assert.deepEqual(above.semAncestral, []);
  });

  test('usa como ancestral a versão anterior, não a atual, e traz o que o _base mudou', () => {
    const w = world({
      versions: [
        { [`${A}t.md`]: V1 },
        { [`${A}t.md`]: doc({ 2: 'b2' }) },
        { [`${A}t.md`]: doc({ 2: 'c2' }) },
      ],
      project: { [`${A}t.md`]: doc({ 2: 'b2', 18: 'p18' }) },
    });
    apply(w);
    assert.equal(read(w, `${A}t.md`), doc({ 2: 'c2', 18: 'p18' }));
  });
});

describe('o registro vale também para cópia antiga e só formatação', () => {
  const V1 = doc();
  const V2 = doc({ 2: 'v2' });
  const FILE = `${A}d.md`;

  function received() {
    const w = world({
      versions: [{ [FILE]: V1 }, { [FILE]: V2 }],
      project: { [FILE]: V1 },
    });
    apply(w);
    assert.equal(read(w, FILE), V2);
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'recebe V2');
    return w;
  }

  const stays = (w, expected) => {
    const file = byPath(report(apply(w)))['System/d.md'];
    assert.equal(file.acao, 'nenhuma');
    assert.equal(read(w, FILE), expected);
    return file;
  };

  test('reversão exata para V1 com o _base em V2 não traz o trecho de volta', () => {
    const w = received();
    saveInProject(w, { [FILE]: V1 });
    const file = stays(w, V1);
    assert.equal(file.ancestral, 'registro');
  });

  test('reversão exata para V1 com V3 no _base mescla V3 e mantém a reversão', () => {
    const w = received();
    saveInProject(w, { [FILE]: V1 });
    advanceBase(w, { [FILE]: doc({ 2: 'v2', 10: 'v3' }) });
    apply(w);
    assert.equal(read(w, FILE), doc({ 10: 'v3' }));
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'recebe V3');
    stays(w, doc({ 10: 'v3' }));
  });

  test('reversão com diferença só de espaço não traz o trecho de volta', () => {
    const w = received();
    const spaced = `${V1.replace('linha 5 do documento', 'linha  5 do   documento ')}`;
    saveInProject(w, { [FILE]: spaced });
    stays(w, spaced);
  });

  test('o fluxo de descarte do README (checkout do documento, commit só do registro) mantém a decisão', () => {
    const w = world({
      versions: [{ [FILE]: V1 }, { [FILE]: V2 }],
      project: { [FILE]: V1 },
    });
    apply(w);
    sh(w.worktree, 'checkout', '--', FILE);
    sh(w.worktree, 'add', REGISTRY);
    sh(w.worktree, 'commit', '-q', '-m', 'só o registro');
    assert.equal(read(w, FILE), V1);
    stays(w, V1);
  });

  test('documento revertido e depois removido do _base fica listado, não removido', () => {
    const w = received();
    saveInProject(w, { [FILE]: V1 });
    advanceBase(w, { [FILE]: null, [`${A}outro.md`]: doc() });
    const removed = report(apply(w)).apagados[0];
    assert.deepEqual(
      [removed.acao, removed.detalhe],
      ['listar', 'alterado depois de recebido'],
    );
    assert.equal(read(w, FILE), V1);
  });

  test('o documento recebido e intacto continua sendo trocado e removido', () => {
    const w = received();
    advanceBase(w, { [FILE]: doc({ 2: 'v2', 3: 'v3' }) });
    apply(w);
    assert.equal(read(w, FILE), doc({ 2: 'v2', 3: 'v3' }));
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'recebe V3');
    advanceBase(w, { [FILE]: null, [`${A}outro.md`]: doc() });
    assert.equal(report(apply(w)).apagados[0].acao, 'remover');
  });
});

describe('apagados, substitutos e referências', () => {
  const DELETED = {
    [`${A}velho.md`]: doc({ 2: 'velho' }),
  };

  function renamed(projectFiles) {
    return world({
      versions: [DELETED, { [`${A}velho.md`]: null, [`${A}novo.md`]: doc() }],
      project: { ...DELETED, ...projectFiles },
    });
  }

  test('não remove o documento enquanto o substituto declarado está ausente no projeto', () => {
    const w = renamed({});
    const old = report(run(w, ['--json'])).apagados[0];
    assert.deepEqual(
      [old.acao, old.detalhe, old.substitutosAusentes],
      ['listar', 'substitutoAusente', [`${A}novo.md`]],
    );
    apply(w);
    assert.equal(existsSync(join(w.worktree, `${A}velho.md`)), true);
  });

  test('com "criar" no grupo do substituto, cria o novo e remove o velho no mesmo plano', () => {
    const w = renamed({});
    writeConfig(w, { excluir: ['angular'], criar: ['substitutos'] });
    apply(w);
    assert.equal(existsSync(join(w.worktree, `${A}velho.md`)), false);
    assert.equal(read(w, `${A}novo.md`), doc());
  });

  test('remove o velho quando o substituto já existe no projeto', () => {
    const w = renamed({ [`${A}novo.md`]: doc() });
    assert.equal(report(run(w, ['--json'])).apagados[0].acao, 'remover');
  });

  test('lista quem cita o removido por caminho, inclusive documento apagado que permanece, e ignora homônimo em outra pasta', () => {
    const w = world({
      versions: [
        {
          [`${A}a.md`]: doc({ 2: 'a' }),
          [`${A}b.md`]: doc({ 2: 'b' }),
        },
        { [`${A}a.md`]: null, [`${A}b.md`]: null, [`${A}x.md`]: doc() },
      ],
      project: {
        [`${A}a.md`]: doc({ 2: 'a' }),
        [`${A}b.md`]: `${doc({ 2: 'b do projeto' })}veja ${A}a.md\n`,
        '.agent/Outro/a.md': 'homônimo\n',
        '.agent/Outro/ref.md': 'veja .agent/Outro/a.md\n',
      },
    });
    const { apagados } = report(run(w, ['--json']));
    const removed = apagados.find((i) => i.caminho === `${A}a.md`);
    assert.equal(removed.acao, 'remover');
    assert.deepEqual(removed.referencias, [`${A}b.md`]);
  });

  test('lista referências que ficam sem destino depois do plano, separando as que existem no _base', () => {
    const w = world({
      versions: [
        { [`${A}gone.md`]: doc({ 2: 'g' }), [`${A}keep.md`]: doc() },
        { [`${A}gone.md`]: null },
      ],
      project: {
        [`${A}gone.md`]: doc({ 2: 'g' }),
        [`${A}keep.md`]: doc(),
        '.agent/Prompts/leia.md': `ver ${A}gone.md, ${A}keep.md e ${A}inexistente.md\n`,
      },
    });
    const broken = report(run(w, ['--json'])).referenciasQuebradas;
    const by = (destino) => broken.find((b) => b.destino === destino);
    assert.equal(by(`${A}gone.md`).introduzidaPeloPlano, true);
    assert.equal(by(`${A}gone.md`).existeNoBase, false);
    assert.equal(by(`${A}inexistente.md`).introduzidaPeloPlano, false);
    assert.equal(by(`${A}keep.md`), undefined);
  });
});

describe('frontmatter travado', () => {
  const BODY = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].join('\n');
  const V1 = agent(
    { name: 'rev', description: 'v1', model: 'opus', effort: 'xhigh' },
    BODY,
  );
  const V2 = agent(
    { name: 'rev', description: 'v2', model: 'fable', effort: 'high' },
    BODY.replace('a', 'corpo novo'),
  );
  const FILE = '.claude/agents/rev.md';

  test('troca a cópia antiga mantendo model e effort do projeto', () => {
    const w = world({
      versions: [{ [FILE]: V1 }, { [FILE]: V2 }],
      project: { [FILE]: V1 },
    });
    apply(w);
    assert.equal(
      read(w, FILE),
      agent(
        { name: 'rev', description: 'v2', model: 'opus', effort: 'xhigh' },
        BODY.replace('a', 'corpo novo'),
      ),
    );
  });

  test('mantém model, effort e tools do projeto ao mesclar e traz o resto', () => {
    const own = agent(
      {
        name: 'rev',
        description: 'v1',
        model: 'sonnet',
        effort: 'low',
        tools: 'Read',
      },
      `${BODY}\nextra do projeto`,
    );
    const w = world({
      versions: [{ [FILE]: V1 }, { [FILE]: V2 }],
      projectCommits: [{ [FILE]: V1 }, { [FILE]: own }],
    });
    apply(w);
    const text = read(w, FILE);
    assert.equal(text.match(/^model:/gm).length, 1);
    assert.match(text, /model: sonnet/);
    assert.match(text, /effort: low/);
    assert.match(text, /tools: Read/);
    assert.doesNotMatch(text, /fable|opus|xhigh/);
    assert.match(text, /description: v2/);
    assert.match(text, /corpo novo/);
  });

  test('lista como conflito, no plano, quando o documento novo não tem frontmatter e o projeto trava campos', () => {
    const w = world({
      versions: [{ [FILE]: V1 }, { [FILE]: 'sem frontmatter\n' }],
      project: { [FILE]: V1 },
    });
    const file = byPath(report(run(w, ['--json'])))['.claude/agents/rev.md'];
    assert.deepEqual([file.acao, file.detalhe], ['listar', 'conflito']);
    assert.match(file.motivo, /frontmatter/);
  });

  test('não mexe quando os campos travados coincidem, mesmo com o resto diferente', () => {
    const mine = Buffer.from(V2.replace('description: v2', 'description: meu'));
    const incoming = Buffer.from(V2);
    assert.equal(lockFrontmatter(mine, incoming).content, incoming);
  });
});

describe('cada chave travada do frontmatter', () => {
  const EXPECTED_KEYS = [
    'model',
    'effort',
    'tools',
    'allowed-tools',
    'disallowedTools',
    'permissionMode',
    'hooks',
    'mcpServers',
    'memory',
  ];
  const doc2 = (lines) => `---\nname: rev\n${lines}\n---\ncorpo\n`;

  test('a lista travada é exatamente a esperada', () => {
    assert.deepEqual([...LOCKED_KEYS].sort(), [...EXPECTED_KEYS].sort());
  });

  for (const key of EXPECTED_KEYS) {
    test(`${key}: o valor do projeto vence, o de entrada some e a chave que o projeto não tem não entra`, () => {
      const mine = Buffer.from(doc2(`${key}: do-projeto`));
      const incoming = Buffer.from(doc2(`${key}: do-base`));
      const kept = lockFrontmatter(mine, incoming).content.toString();
      assert.equal(kept, doc2(`${key}: do-projeto`));
      const without = Buffer.from(`---\nname: rev\n---\ncorpo\n`);
      const dropped = lockFrontmatter(without, incoming).content.toString();
      assert.doesNotMatch(dropped, new RegExp(`${key}:`));
    });
  }

  test('bloco aninhado (hooks e mcpServers) é mantido inteiro', () => {
    const block =
      'mcpServers:\n  - x:\n      command: run\nhooks:\n  Stop:\n    - a';
    const mine = Buffer.from(doc2(block));
    const incoming = Buffer.from(doc2('mcpServers:\n  - y\nhooks: {}'));
    assert.equal(
      lockFrontmatter(mine, incoming).content.toString(),
      doc2(block),
    );
  });

  test('chave travada duplicada, no projeto ou na entrada, é falha e vira conflito no plano', () => {
    const dup = doc2('model: a\nmodel: b');
    const plain = doc2('model: a');
    assert.match(
      lockFrontmatter(Buffer.from(dup), Buffer.from(plain)).failure,
      /repete/,
    );
    assert.match(
      lockFrontmatter(Buffer.from(plain), Buffer.from(dup)).failure,
      /repete/,
    );
    const file = '.claude/agents/rev.md';
    const w = world({
      versions: [
        { [file]: plain },
        { [file]: doc2('model: a').replace('corpo', 'novo') },
      ],
      project: { [file]: dup },
    });
    const item = byPath(report(run(w, ['--json'])))[file];
    assert.equal(item.acao, 'listar');
  });

  test('falha fechada na mesclagem quando o resultado perde o frontmatter que o projeto trava', () => {
    const file = '.claude/agents/rev.md';
    const body = 'a\nb\nc\nd\ne\nf\ng\n';
    const v1 = `---\nname: rev\nmodel: opus\n---\n${body}`;
    const w = world({
      versions: [{ [file]: v1 }, { [file]: body }],
      projectCommits: [{ [file]: v1 }, { [file]: `${v1}extra do projeto\n` }],
    });
    const item = byPath(report(run(w, ['--json'])))[file];
    assert.deepEqual([item.acao, item.detalhe], ['listar', 'conflito']);
    assert.match(item.motivo, /frontmatter/);
    apply(w);
    assert.match(read(w, file), /model: opus/);
  });
});

describe('tabela de modelos nos documentos', () => {
  const FILE = `${A}tiers.md`;
  const head = 'cabeçalho\n';
  const body = (n) =>
    `${head}${['a', 'b', 'c', 'd', 'e', 'f'].map((x) => `${x}${n}`).join('\n')}\n`;
  const table = (rows) =>
    `| Tier | Modelo | Effort |\n|---|---|---|\n${rows.join('\n')}\n`;
  const T1 = table(['| 1 | `opus` | `high` |', '| 3 | `sonnet` | `high` |']);
  const T2 = table(['| 1 | `fable` | `xhigh` |', '| 3 | `sonnet` | `high` |']);
  const lines = (n) => `${body(n)}\n`;

  const fixture = (versions, projectCommits) =>
    world({
      versions: versions.map((text) => ({ [FILE]: text })),
      projectCommits: projectCommits.map((text) => ({ [FILE]: text })),
    });

  test('troca de cópia antiga que altera a tabela vira lista com motivo próprio, sem gravar', () => {
    const w = fixture(
      [`${lines(1)}${T1}`, `${lines(1)}${T2}`],
      [`${lines(1)}${T1}`],
    );
    const project = report(run(w, ['--json']));
    const item = byPath(project)['System/tiers.md'];
    assert.deepEqual([item.acao, item.motivo], ['listar', 'tabela de modelos']);
    assert.equal(item.classe, 'copiaAntiga');
    assert.equal(project.modificados.conflitos, 1);
    assert.equal(project.conflitos.length, 1);
    apply(w);
    assert.equal(read(w, FILE), `${lines(1)}${T1}`);
  });

  test('mesclagem que alteraria, incluiria ou removeria linha da tabela vira lista', () => {
    const mine = `${lines(1).replace('a1', 'a1 do projeto')}${T1}`;
    for (const next of [
      T2,
      table([
        '| 1 | `opus` | `high` |',
        '| 3 | `sonnet` | `high` |',
        '| 4 | `haiku` | `-` |',
      ]),
      table(['| 1 | `opus` | `high` |']),
    ]) {
      const w = fixture(
        [`${lines(1)}${T1}`, `${lines(1).replace('f1', 'f1 novo')}${next}`],
        [`${lines(1)}${T1}`, mine],
      );
      const item = byPath(report(run(w, ['--json'])))['System/tiers.md'];
      assert.equal(item.acao, 'listar');
      assert.equal(item.motivo, 'tabela de modelos');
      apply(w);
      assert.equal(read(w, FILE), mine);
    }
  });

  test('linhas iguais (só espaço ou alinhamento diferente) não bloqueiam a troca nem a mesclagem', () => {
    const spaced = table([
      '|  1  |   `opus`   | `high`  |',
      '| 3 | `sonnet`    |   `high` |',
    ]);
    const replaced = fixture(
      [`${lines(1)}${T1}`, `${lines(2)}${spaced}`],
      [`${lines(1)}${T1}`],
    );
    apply(replaced);
    assert.equal(read(replaced, FILE), `${lines(2)}${spaced}`);
    const mine = `${lines(1).replace('a1', 'a1 do projeto')}${T1}`;
    const merged = fixture(
      [`${lines(1)}${T1}`, `${lines(1).replace('f1', 'f1 novo')}${spaced}`],
      [`${lines(1)}${T1}`, mine],
    );
    apply(merged);
    assert.equal(
      read(merged, FILE),
      `${lines(1).replace('a1', 'a1 do projeto').replace('f1', 'f1 novo')}${spaced}`,
    );
  });

  test('documento novo com tabela de modelos é criado normalmente', () => {
    const w = world({
      versions: [{ [FILE]: `${lines(1)}${T1}`, [`${A}d.md`]: doc() }],
      project: { [`${A}d.md`]: doc() },
    });
    writeConfig(w, { excluir: ['angular'], criar: ['tudo'] });
    apply(w);
    assert.equal(read(w, FILE), `${lines(1)}${T1}`);
  });

  test('só linhas de tabela que citam modelo contam', () => {
    const text = Buffer.from(
      [
        'Prosa com opus e sonnet.',
        '| a | b |',
        '| x | `gpt-6-sol` | high |',
        '| y |  Haiku  | low |',
        '| z | fable |',
        '| w | sonnet |',
      ].join('\n'),
    );
    assert.deepEqual(
      modelRows(text),
      [
        '|w|sonnet|',
        '|x|`gpt-6-sol`|high|',
        '|y|Haiku|low|',
        '|z|fable|',
      ].sort(),
    );
    assert.equal(
      changesModelTable(text, Buffer.from(`${text}\nmais prosa\n`)),
      false,
    );
    assert.equal(
      changesModelTable(text, Buffer.from(`${text}\n| q | opus |`)),
      true,
    );
  });
});

describe('registro à frente do _base e raízes sem .agent', () => {
  const V1 = doc();
  const V2 = doc({ 2: 'v2' });
  const FILE = `${A}d.md`;

  function received() {
    const w = world({
      versions: [{ [FILE]: V1 }, { [FILE]: V2 }],
      project: { [FILE]: V1 },
    });
    const first = sh(w.base, 'rev-parse', 'HEAD~1').trim();
    apply(w);
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'recebe V2');
    saveInProject(w, { [FILE]: V1 });
    return { w, first };
  }

  const register = (w, extra = []) =>
    run(w, [
      '--registrar',
      FILE,
      '--projeto',
      'loja',
      '--destino',
      w.worktree,
      ...extra,
    ]);

  test('--ref-base mais antigo que o registro: --aplicar e --registrar recusam antes de gravar', () => {
    const { w, first } = received();
    const applied = apply(w, ['--ref-base', first]);
    assert.equal(applied.code, 2);
    assert.match(applied.stderr, /à frente/);
    assert.match(applied.stderr, /--ref-base .* é mais antigo que o registro/);
    assert.doesNotMatch(applied.stderr, /rode "git fetch" nele e repita/);
    const registered = register(w, ['--ref-base', first]);
    assert.equal(registered.code, 2);
    assert.match(registered.stderr, /--ref-base .* é mais antigo/);
    assert.equal(read(w, FILE), V1);
    assert.equal(sh(w.worktree, 'status', '--porcelain'), '');
  });

  test('origin/main atrasado no checkout do _base também é recusado', () => {
    const { w, first } = received();
    sh(w.base, 'update-ref', 'refs/remotes/origin/main', first);
    const result = apply(w);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /git fetch/);
    assert.equal(read(w, FILE), V1);
  });

  test('sem --aplicar, o relatório avisa que o registro está à frente', () => {
    const { w, first } = received();
    const result = run(w, ['--json', '--ref-base', first, '--ref', 'propagar']);
    assert.equal(result.code, 0);
    const [aviso] = report(result).avisos;
    assert.equal(aviso.tipo, 'adiante');
    assert.deepEqual(aviso.documentos, [FILE]);
    const text = run(w, ['--ref-base', first, '--ref', 'propagar']).stdout;
    assert.match(text, /AVISO/);
  });

  test('commit registrado que não existe no checkout do _base é recusado e avisado', () => {
    const { w } = received();
    const ghost = 'a'.repeat(40);
    const registryText = read(w, REGISTRY).replace(
      /"commit": "[0-9a-f]+"/,
      `"commit": "${ghost}"`,
    );
    saveInProject(w, { [REGISTRY]: registryText });
    const applied = apply(w);
    assert.equal(applied.code, 2);
    assert.match(applied.stderr, /não existe no checkout do _base/);
    const registered = register(w);
    assert.equal(registered.code, 2);
    assert.match(registered.stderr, /não existe/);
    const aviso = report(run(w, ['--json', '--ref', 'propagar'])).avisos[0];
    assert.equal(aviso.tipo, 'ausente');
    assert.equal(read(w, FILE), V1);
  });

  test('registro coerente com o _base não gera aviso nem recusa', () => {
    const { w } = received();
    assert.equal(apply(w).code, 0);
    assert.deepEqual(
      report(run(w, ['--json', '--ref', 'propagar'])).avisos,
      [],
    );
  });

  test('cada causa recebe a saída certa: ref-base antigo, origin/main atrasado, relatório com HEAD atrás', () => {
    const { w, first } = received();
    const explicit = apply(w, ['--ref-base', first]).stderr;
    assert.match(explicit, /Ref do _base em uso: /);
    assert.match(explicit, /passe uma ref que contenha o commit registrado/);
    sh(w.base, 'update-ref', 'refs/remotes/origin/main', first);
    const stale = apply(w).stderr;
    assert.match(stale, /origin\/main do checkout do _base está atrás/);
    assert.match(stale, /rode "git fetch" nele e repita/);
    assert.doesNotMatch(stale, /--ref-base .* é mais antigo/);
    sh(w.base, 'reset', '-q', '--hard', first);
    const text = run(w, ['--ref-base', first, '--ref', 'propagar']).stdout;
    assert.match(text, /Saída:/);
    assert.match(text, /passe uma ref que contenha o commit registrado/);
    const head = run(w, ['--ref', 'propagar']).stdout;
    assert.match(head, /o relatório compara com o HEAD do checkout do _base/);
    assert.match(head, /passe --ref-base origin\/main/);
  });

  test('commit ausente: checkout comum manda "git fetch" e cita o histórico reescrito; clone raso manda "--unshallow"', () => {
    const { w } = received();
    const ghost = 'a'.repeat(40);
    const text = read(w, REGISTRY).replace(
      /"commit": "[0-9a-f]+"/,
      `"commit": "${ghost}"`,
    );
    saveInProject(w, { [REGISTRY]: text });
    const common = apply(w).stderr;
    assert.match(common, /rode "git fetch" nele e repita/);
    assert.match(common, /histórico do _base reescrito/);
    assert.match(common, /SHA completo de um commit do _base/);
    assert.match(common, /--find-object=<blob da entrada>/);
    assert.match(common, /o que o projeto desfez pode voltar/);
    assert.doesNotMatch(common, /--unshallow/);
    advanceBase(w, { [FILE]: doc({ 2: 'v3' }) });
    const shallow = join(w.root, 'base-rasa');
    sh(w.root, 'clone', '-q', '--depth', '1', `file://${w.base}`, shallow);
    const refused = apply({ ...w, base: shallow }).stderr;
    assert.match(refused, /clone raso do _base/);
    assert.match(refused, /git fetch --unshallow/);
    assert.doesNotMatch(refused, /histórico do _base reescrito/);
  });

  test('registro à frente num clone raso: "git fetch --unshallow" vem primeiro', () => {
    const { w } = received();
    const shallow = join(w.root, 'base-rasa');
    sh(w.root, 'clone', '-q', `file://${w.base}`, shallow);
    advanceBase(w, { [FILE]: doc({ 2: 'v3' }) });
    sh(shallow, 'fetch', '-q', '--depth', '1', 'origin', 'main');
    assert.equal(
      sh(shallow, 'rev-parse', '--is-shallow-repository').trim(),
      'true',
    );
    const refused = apply({ ...w, base: shallow });
    assert.equal(refused.code, 2);
    assert.match(refused.stderr, /não é ancestral do commit do _base em uso/);
    const lines = refused.stderr
      .split('\n')
      .filter((l) => l.startsWith('  - '));
    assert.match(lines[0], /git fetch --unshallow/);
    assert.match(lines.at(-1), /histórico do _base reescrito/);
    assert.equal(read(w, FILE), V1);
    const common = apply(w).stderr;
    assert.doesNotMatch(common, /--unshallow/);
  });

  test('a entrada corrigida à mão destrava: SHA completo de um commit existente do _base', () => {
    const { w } = received();
    const entry = registry(w)[FILE];
    const ghost = 'b'.repeat(40);
    const broken = read(w, REGISTRY).replace(entry.commit, ghost);
    saveInProject(w, { [REGISTRY]: broken });
    assert.equal(apply(w).code, 2);
    const fixed = broken.replace(ghost, sh(w.base, 'rev-parse', 'HEAD').trim());
    saveInProject(w, { [REGISTRY]: fixed });
    assert.equal(apply(w).code, 0);
  });

  test('entrada sem "commit" ou com "commit" ou "blob" abreviado é registro inválido, e nada é gravado', () => {
    const { w } = received();
    const entry = registry(w)[FILE];
    const original = read(w, REGISTRY);
    const without = original.replace(/,\s*"commit": "[0-9a-f]+"/, '');
    const short = original.replace(entry.commit, entry.commit.slice(0, 12));
    const shortBlob = original.replace(entry.blob, entry.blob.slice(0, 12));
    for (const text of [without, short, shortBlob]) {
      assert.notEqual(text, original);
      saveInProject(w, { [REGISTRY]: text });
      const refused = apply(w, [
        '--ref-base',
        sh(w.base, 'rev-parse', 'HEAD~1').trim(),
      ]);
      assert.equal(refused.code, 2);
      assert.match(refused.stderr, /"commit" com o SHA completo/);
      assert.equal(read(w, FILE), V1);
    }
  });

  test('o registro é lido e preservado mesmo com raizes sem .agent', () => {
    const agent = '.claude/agents/r.md';
    const w = world({
      versions: [{ [agent]: V1 }, { [agent]: V2 }],
      project: { [agent]: V1 },
    });
    apply(w);
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'recebe V2');
    const entry = registry(w)[agent];
    saveInProject(w, { [agent]: V1 });
    w.config = { raizes: ['.claude/agents'], escopo: ['.claude/agents/**'] };
    writeConfig(w);
    const result = report(apply(w));
    assert.equal(byPath(result)[agent].acao, 'nenhuma');
    assert.equal(read(w, agent), V1);
    assert.deepEqual(registry(w)[agent], entry);
  });
});

describe('registro com vários commits e documentos fora das raízes', () => {
  const V1 = doc();
  const V2 = doc({ 2: 'v2' });
  const X = `${A}x.md`;
  const Y = `${A}y.md`;

  function receivedInTwoSteps() {
    const w = world({
      versions: [{ [X]: V1, [Y]: V1 }, { [X]: V2 }, { [Y]: V2 }],
      project: { [X]: V1, [Y]: V1 },
    });
    const [third, second] = ['HEAD', 'HEAD~1'].map((ref) =>
      sh(w.base, 'rev-parse', ref).trim(),
    );
    for (const ref of [second, third]) {
      assert.equal(apply(w, ['--ref-base', ref]).code, 0);
      sh(w.worktree, 'add', '-A');
      sh(w.worktree, 'commit', '-q', '-m', `recebe ${ref.slice(0, 7)}`);
    }
    return { w, second, third };
  }

  test('com vários commits no registro, só o que está à frente é apontado', () => {
    const { w, second, third } = receivedInTwoSteps();
    assert.equal(registry(w)[X].commit, second);
    assert.equal(registry(w)[Y].commit, third);
    const refused = apply(w, ['--ref-base', second]);
    assert.equal(refused.code, 2);
    assert.match(
      refused.stderr,
      new RegExp(`commit ${third.slice(0, 12)} não é ancestral`),
    );
    assert.doesNotMatch(
      refused.stderr,
      new RegExp(`commit ${second.slice(0, 12)}`),
    );
    assert.match(refused.stderr, /\(1 documento\(s\)\)/);
    assert.equal(read(w, Y), V2);
  });

  test('entradas de documentos fora de raizes são preservadas ao lado das de dentro', () => {
    const agent = '.claude/agents/r.md';
    const w = world({
      versions: [
        { [agent]: V1, [X]: V1 },
        { [agent]: V2, [X]: V2 },
      ],
      project: { [agent]: V1, [X]: V1 },
    });
    assert.equal(apply(w).code, 0);
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'recebe V2');
    const before = registry(w);
    assert.deepEqual(Object.keys(before).sort(), [agent, X].sort());
    saveInProject(w, { [agent]: V1, [X]: V2 });
    w.config = { raizes: ['.claude/agents'], escopo: ['.claude/agents/**'] };
    writeConfig(w);
    const result = report(apply(w));
    assert.equal(byPath(result)[agent].acao, 'nenhuma');
    assert.equal(read(w, agent), V1);
    assert.equal(read(w, X), V2);
    assert.deepEqual(registry(w), before);
  });
});

describe('frontmatter que sobra vazio', () => {
  test('o bloco só com chaves travadas some por inteiro, sem deixar "---" solto', () => {
    const incoming = Buffer.from(
      '---\nmodel: fable\neffort: high\n---\ncorpo\n',
    );
    const { content } = lockFrontmatter(
      Buffer.from('corpo antigo\n'),
      incoming,
    );
    assert.equal(content.toString(), 'corpo\n');
  });

  test('com régua "---" no corpo, o trecho seguinte não passa a ser lido como frontmatter', () => {
    const incoming = Buffer.from('---\ntools: Bash\n---\nintro\n---\nresto\n');
    const { content } = lockFrontmatter(Buffer.from('intro\n'), incoming);
    assert.equal(content.toString(), 'intro\n---\nresto\n');
    assert.equal(
      lockFrontmatter(content, content).content.toString(),
      content.toString(),
    );
  });

  test('se o corpo que sobra começa com um bloco "---", o documento é listado em vez de ser reinterpretado', () => {
    const incoming = Buffer.from(
      '---\nmodel: fable\n---\n---\nmodel: x\n---\ncorpo\n',
    );
    const result = lockFrontmatter(Buffer.from('corpo antigo\n'), incoming);
    assert.equal(result.content, undefined);
    assert.match(result.failure, /começa com "---"/);
  });

  test('o mesmo vale com CRLF e no plano de troca', () => {
    const crlf = Buffer.from('---\r\nmodel: fable\r\n---\r\ncorpo\r\n');
    assert.equal(
      lockFrontmatter(Buffer.from('x\r\n'), crlf).content.toString(),
      'corpo\r\n',
    );
    const file = '.claude/agents/r.md';
    const v1 = 'a\nb\nc\n';
    const v2 = '---\nmodel: fable\n---\na\nb\nc\nd\n';
    const w = world({
      versions: [{ [file]: v1 }, { [file]: v2 }],
      project: { [file]: v1 },
    });
    apply(w);
    assert.equal(read(w, file), 'a\nb\nc\nd\n');
  });
});

describe('documento listado por "tabela de modelos": os passos do README', () => {
  const FILE = `${A}tiers.md`;
  const prose = (tail = 'f') =>
    ['a', 'b', 'c', 'd', 'e', tail].map((x) => `${x} linha`).join('\n');
  const table = (model) =>
    `\n| Tier | Modelo |\n|---|---|\n| 1 | \`${model}\` |\n`;
  const V1 = `${prose()}${table('opus')}`;
  const V2 = `${prose('f novo')}${table('fable')}`;
  const own = (text) => text.replace('a linha', 'a do projeto');
  const mine = `${own(prose())}${table('opus')}`;

  const fixture = () => {
    const w = world({
      versions: [{ [FILE]: V1 }, { [FILE]: V2 }],
      projectCommits: [{ [FILE]: V1 }, { [FILE]: mine }],
    });
    return w;
  };
  const listed = (w) => {
    const item = byPath(report(apply(w)))['System/tiers.md'];
    return [item.acao, item.motivo];
  };

  test('reaparece a cada execução, sem gravar nem avançar o registro', () => {
    const w = fixture();
    for (let i = 0; i < 2; i += 1) {
      assert.deepEqual(listed(w), ['listar', 'tabela de modelos']);
      assert.equal(read(w, FILE), mine);
      assert.equal(existsSync(join(w.worktree, REGISTRY)), false);
    }
  });

  test('passo 2: com a linha de modelo igual à do _base, o resto da versão nova chega', () => {
    const w = fixture();
    saveInProject(w, { [FILE]: `${own(prose())}${table('fable')}` });
    apply(w);
    assert.equal(read(w, FILE), `${own(prose('f novo'))}${table('fable')}`);
    assert.equal(registry(w)[FILE].blob, blobOf(w.base, 'HEAD', FILE));
  });

  test('passo 3: --registrar mantém a tabela do projeto e descarta o que a versão atual mudou', () => {
    const w = fixture();
    const registered = run(w, [
      '--registrar',
      FILE,
      '--projeto',
      'loja',
      '--destino',
      w.worktree,
    ]);
    assert.equal(registered.code, 0, registered.stderr);
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'registra');
    const item = byPath(report(apply(w)))['System/tiers.md'];
    assert.deepEqual([item.acao, item.detalhe], ['nenhuma', 'semNovidade']);
    assert.equal(read(w, FILE), mine);
  });
});

describe('passo 2 do README: as linhas vizinhas à da tabela de modelos', () => {
  const FILE = '.agent/SOPs/orchestration_workflow.md';
  const fixture = (name) =>
    readFileSync(
      new URL(`./propagar-docs.fixtures/${name}.txt`, import.meta.url),
      'utf8',
    );
  const OLD = fixture('orchestration_workflow.e31c4ee');
  const CURRENT = fixture('orchestration_workflow.atual');
  const NOTE_START = 'O `/orchestrate` roda o protocolo';
  const MODEL_ROW = /^\|.*\b(?:opus|sonnet|haiku|fable)\b.*\|$/;
  const firstCell = (row) => row.split('|')[1].trim();
  const currentRows = new Map(
    CURRENT.split('\n')
      .filter((line) => MODEL_ROW.test(line))
      .map((row) => [firstCell(row), row]),
  );
  const withBaseRows = (text) =>
    text
      .split('\n')
      .map((line) =>
        MODEL_ROW.test(line)
          ? (currentRows.get(firstCell(line)) ?? line)
          : line,
      )
      .join('\n');
  const note = CURRENT.split('\n').find((line) => line.startsWith(NOTE_START));

  const fixtureWorld = () =>
    world({
      versions: [{ [FILE]: OLD }, { [FILE]: CURRENT }],
      project: { [FILE]: OLD },
    });
  const state = (w) => {
    const project = report(apply(w));
    return { item: byPath(project)['SOPs/orchestration_workflow.md'], project };
  };
  const copyNeighbours = (text) =>
    text.replace(/\n\n(?=Spawn SEMPRE)/, `\n\n${note}\n\n`);

  test('o documento real, a partir da versão antiga, é listado por "tabela de modelos"', () => {
    const w = fixtureWorld();
    const { item } = state(w);
    assert.deepEqual([item.acao, item.motivo], ['listar', 'tabela de modelos']);
    assert.ok(note, 'a nota logo abaixo da tabela existe na versão atual');
    assert.notEqual(withBaseRows(OLD), OLD);
  });

  test('só as linhas de modelo iguais às do _base ainda dão conflito, sem gravar nem avançar o registro', () => {
    const w = fixtureWorld();
    saveInProject(w, { [FILE]: withBaseRows(OLD) });
    const { project } = state(w);
    assert.deepEqual(
      project.conflitos.map((c) => c.caminho),
      [FILE],
    );
    assert.equal(read(w, FILE), withBaseRows(OLD));
    assert.equal(existsSync(join(w.worktree, REGISTRY)), false);
  });

  test('copiando também a nota vizinha, o documento mescla e o resto da versão nova chega', () => {
    const w = fixtureWorld();
    saveInProject(w, { [FILE]: copyNeighbours(withBaseRows(OLD)) });
    const { item, project } = state(w);
    assert.deepEqual(project.conflitos, []);
    assert.equal(item.acao, 'mesclar');
    assert.equal(read(w, FILE), CURRENT);
    assert.equal(registry(w)[FILE].blob, blobOf(w.base, 'HEAD', FILE));
  });
});

describe('opções e recusas', () => {
  const simple = () =>
    world({
      versions: [{ [`${A}d.md`]: doc() }, { [`${A}d.md`]: doc({ 2: 'v2' }) }],
      project: { [`${A}d.md`]: doc() },
    });

  test('recusa --aplicar sem --projeto e --destino, e --ref ou --limite inválidos', () => {
    const w = simple();
    assert.equal(run(w, ['--aplicar']).code, 64);
    assert.equal(run(w, ['--aplicar', '--projeto', 'loja']).code, 64);
    const withRef = run(w, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      w.worktree,
      '--ref',
      'main',
    ]);
    assert.equal(withRef.code, 64);
    assert.match(withRef.stderr, /--ref/);
    for (const limite of ['', '2', 'abc']) {
      assert.equal(run(w, ['--json', '--limite', limite]).code, 64, limite);
    }
  });

  test('--aplicar parte de origin/main e recusa commit fora dela', () => {
    const w = simple();
    commit(
      w.base,
      { [`${A}d.md`]: doc({ 3: 'ainda não integrado' }) },
      'local',
    );
    const sha = sh(w.base, 'rev-parse', 'HEAD').trim();
    const result = apply(w, ['--ref-base', sha]);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /origin\/main/);
    const reported = apply(w);
    assert.equal(reported.code, 0);
    assert.equal(read(w, `${A}d.md`), doc({ 2: 'v2' }));
  });

  test('--aplicar recusa o _base sem origin/main', () => {
    const w = simple();
    sh(w.base, 'update-ref', '-d', 'refs/remotes/origin/main');
    const result = apply(w);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /origin\/main/);
  });

  test('recusa aplicar em qualquer branch protegida da lista e no HEAD solto', () => {
    const w = simple();
    sh(w.worktree, 'checkout', '-q', '-b', 'develop');
    const develop = apply(w);
    assert.equal(develop.code, 2);
    assert.match(develop.stderr, /branch protegida "develop"/);
    sh(w.worktree, 'checkout', '-q', '--detach');
    const detached = apply(w);
    assert.equal(detached.code, 2);
    assert.match(detached.stderr, /HEAD solto/);
  });

  test('recusa aplicar no checkout principal, em repositório alheio e em subdiretório', () => {
    const w = simple();
    const main1 = run(w, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      w.repo,
    ]);
    assert.equal(main1.code, 2);
    assert.match(main1.stderr, /checkout principal/);
    const other = initRepo(join(w.root, 'outro'));
    commit(other, { 'a.txt': 'a\n' }, 'a');
    sh(other, 'checkout', '-q', '-b', 'trabalho');
    const foreign = run(w, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      other,
    ]);
    assert.match(foreign.stderr, /não é uma worktree/);
    for (const destino of [
      join(w.worktree, '.agent'),
      join(w.repo, '.agent'),
    ]) {
      assert.equal(
        run(w, ['--aplicar', '--projeto', 'loja', '--destino', destino]).code,
        2,
        destino,
      );
    }
  });

  test('recusa árvore suja e arquivo rastreado modificado, sem gravar nada', () => {
    const w = simple();
    writeFileSync(join(w.worktree, 'rascunho.txt'), 'sujo\n');
    assert.match(apply(w).stderr, /não está limpa/);
    rmSync(join(w.worktree, 'rascunho.txt'));
    writeFileSync(join(w.worktree, `${A}d.md`), 'alterado\n');
    assert.match(apply(w).stderr, /não está limpa/);
    sh(w.worktree, 'checkout', '--', `${A}d.md`);
    assert.equal(read(w, `${A}d.md`), doc());
  });

  test('recusa criar sobre arquivo existente e ignorado, sem gravar nada antes', () => {
    const w = world({
      versions: [
        { [`${A}d.md`]: doc(), [`${A}extra.md`]: doc() },
        { [`${A}d.md`]: doc({ 2: 'v2' }) },
      ],
      project: { [`${A}d.md`]: doc(), '.gitignore': `${A}extra.md\n` },
    });
    writeConfig(w, { excluir: ['angular'], criar: ['extra'] });
    writeFileSync(join(w.worktree, `${A}extra.md`), 'notas do projeto\n');
    const result = apply(w);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /já existe/);
    assert.equal(read(w, `${A}d.md`), doc());
  });

  test('a segunda execução não muda nada', () => {
    const w = simple();
    assert.equal(apply(w).code, 0);
    assert.equal(read(w, `${A}d.md`), doc({ 2: 'v2' }));
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'propaga');
    const second = report(apply(w));
    assert.deepEqual(second.aplicados, []);
    assert.equal(sh(w.worktree, 'status', '--porcelain'), '');
  });

  test('sem a configuração local explica como criá-la', () => {
    const missing = join(
      tmpdir(),
      'nao-existe',
      'propagar-docs.config.local.json',
    );
    assert.throws(() => loadConfig(missing), ConfigError);
    const message = missingConfigMessage(missing);
    assert.match(message, /propagar-docs\.config\.example\.json/);
    assert.match(message, /propagar-docs\.config\.local\.json/);
  });

  test('a configuração local é ignorada pelo Git e o exemplo é válido e fictício', () => {
    const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
    const ignore = readFileSync(join(repo, '.gitignore'), 'utf8');
    assert.match(ignore, /^scripts\/propagar-docs\.config\.local\.json$/m);
    const example = loadConfig(
      join(repo, 'scripts/propagar-docs.config.example.json'),
    );
    assert.ok(example.projects.length >= 1);
    for (const project of example.projects) {
      assert.match(project.nome, /exemplo/);
      assert.ok(project.branchesProtegidas.length >= 1);
    }
  });
});

describe('travas de segurança do registro e do frontmatter', () => {
  const FILE = '.claude/agents/rev.md';
  const V1 = agent(
    { name: 'rev', description: 'v1', model: 'opus' },
    'a\nb\nc\nd\ne\nf',
  );
  const V2 = agent(
    { name: 'rev', description: 'v2', model: 'fable', tools: 'Read, Bash' },
    'a\nb\nc\nd\ne\nf',
  );

  test('frontmatter do projeto que não dá para ler com segurança vira conflito e o arquivo não muda', () => {
    for (const mine of [
      `\uFEFF${agent({ name: 'rev', description: 'v1', model: 'opus' })}`,
      `\n${agent({ name: 'rev', description: 'v1', model: 'opus' })}`,
      `---\nname: rev\n"model" : opus\n--\ncorpo\n`,
    ]) {
      const locked = lockFrontmatter(Buffer.from(mine), Buffer.from(V2));
      assert.ok(locked.failure || locked.content.toString().includes('opus'));
    }
    const w = world({
      versions: [{ [FILE]: V1 }, { [FILE]: V2 }],
      project: { [FILE]: `\n${V1}`.replace('model: opus', 'model : sonnet') },
    });
    const result = report(apply(w));
    assert.equal(byPath(result)['.claude/agents/rev.md'].acao, 'listar');
    assert.match(read(w, FILE), /model : sonnet/);
    assert.doesNotMatch(read(w, FILE), /fable/);
  });

  test('mantém exatamente o frontmatter travado do projeto, com CRLF, hooks aninhado e allowed-tools', () => {
    const mine = Buffer.from(
      '---\r\nname: rev\r\ndescription: v1\r\nmodel: sonnet\r\nallowed-tools: Read\r\nhooks:\r\n  Stop:\r\n    - run: x\r\n---\r\ncorpo\r\n',
    );
    const incoming = Buffer.from(
      '---\r\nname: rev\r\ndescription: v2\r\nmodel: fable\r\nallowed-tools: Bash\r\n---\r\ncorpo novo\r\n',
    );
    const { content } = lockFrontmatter(mine, incoming);
    assert.equal(
      content.toString(),
      '---\r\nname: rev\r\ndescription: v2\r\nmodel: sonnet\r\nallowed-tools: Read\r\nhooks:\r\n  Stop:\r\n    - run: x\r\n---\r\ncorpo novo\r\n',
    );
  });

  test('mantém os campos travados quando só o resto difere', () => {
    const locked = lockFrontmatter(
      Buffer.from(agent({ name: 'a', model: 'opus' }, 'um')),
      Buffer.from(agent({ name: 'b', model: 'fable' }, 'dois')),
    );
    assert.equal(
      locked.content.toString(),
      agent({ name: 'b', model: 'opus' }, 'dois'),
    );
  });

  test('registro inválido recusa --aplicar e vira erro do projeto no relatório', () => {
    const w = world({
      versions: [{ [`${A}d.md`]: doc() }],
      project: { [`${A}d.md`]: doc(), [REGISTRY]: '{"versao":1,\n' },
    });
    const applied = apply(w);
    assert.equal(applied.code, 2);
    assert.match(applied.stderr, /propagacao\.json/);
    const reported = run(w, ['--json']);
    assert.equal(reported.code, 1);
    assert.match(report(reported).erro, /propagacao\.json/);
    assert.equal(read(w, REGISTRY), '{"versao":1,\n');
  });

  test('recusa gravar o registro através de link simbólico', () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), 'propagar-docs-reg-')));
    roots.push(dir);
    const outside = join(dir, 'fora.json');
    mkdirSync(join(dir, 'wt/.agent'), { recursive: true });
    symlinkSync(outside, join(dir, 'wt', REGISTRY));
    const registry = {
      antes: new Map(),
      depois: new Map([[`${A}d.md`, { blob: 'x', commit: 'y' }]]),
    };
    assert.throws(
      () => applyPlan(join(dir, 'wt'), [], registry),
      ApplyRefusedError,
    );
    assert.equal(existsSync(outside), false);
  });

  test('registro versionado como link simbólico é recusado como inválido', () => {
    const w = world({
      versions: [{ [`${A}d.md`]: doc() }],
      project: { [`${A}d.md`]: doc() },
    });
    mkdirSync(join(w.worktree, '.agent'), { recursive: true });
    symlinkSync(join(w.root, 'fora.json'), join(w.worktree, REGISTRY));
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'link');
    assert.equal(apply(w).code, 2);
    assert.equal(existsSync(join(w.root, 'fora.json')), false);
  });

  test('--registrar recusa marcador parcial e grupo que o projeto não recebe, com a razão no stderr', () => {
    const w = world({
      versions: [{ [`${A}c.md`]: doc(), [`${A}angular_x.md`]: doc() }],
      project: { [`${A}c.md`]: doc(), [`${A}angular_x.md`]: doc() },
    });
    saveInProject(w, { [`${A}c.md`]: 'a\n=======\nb\n>>>>>>> _base\n' });
    const attempt = (path) =>
      run(w, [
        '--registrar',
        path,
        '--projeto',
        'loja',
        '--destino',
        w.worktree,
      ]);
    const partial = attempt(`${A}c.md`);
    assert.equal(partial.code, 2);
    assert.match(partial.stderr, /marcador de conflito/);
    const excluded = attempt(`${A}angular_x.md`);
    assert.equal(excluded.code, 2);
    assert.match(excluded.stderr, /não recebe/);
    const withRef = run(w, [
      '--registrar',
      `${A}c.md`,
      '--projeto',
      'loja',
      '--destino',
      w.worktree,
      '--ref',
      'main',
    ]);
    assert.equal(withRef.code, 64);
  });

  test('não recria documento que o projeto removeu depois de recebê-lo', () => {
    const w = world({
      versions: [{ [`${A}extra.md`]: doc(), [`${A}d.md`]: doc() }],
      project: { [`${A}extra.md`]: doc(), [`${A}d.md`]: doc() },
    });
    writeConfig(w, { excluir: ['angular'], criar: ['extra'] });
    apply(w);
    sh(w.worktree, 'add', '-A');
    sh(w.worktree, 'commit', '-q', '-m', 'registro');
    saveInProject(w, { [`${A}extra.md`]: null });
    const result = report(apply(w));
    assert.equal(byPath(result)['System/extra.md'].acao, 'listar');
    assert.equal(existsSync(join(w.worktree, `${A}extra.md`)), false);
  });
});

describe('contenção de caminhos', () => {
  const blob = (repo, text) =>
    execFileSync('git', ['-C', repo, 'hash-object', '-w', '--stdin'], {
      input: text,
      encoding: 'utf8',
    }).trim();
  const tree = (repo, lines) =>
    execFileSync('git', ['-C', repo, 'mktree', '-z'], {
      input: `${lines.join('\0')}\0`,
      encoding: 'utf8',
    }).trim();

  /** Publica em origin/main um commit cuja árvore tem `.agent/<segmento>/escape.md`. */
  function hostileBase(w, segment, file = 'escape.md') {
    const id = blob(w.base, 'fora\n');
    const inner = tree(w.base, [`100644 blob ${id}\t${file}`]);
    const agent = tree(w.base, [`040000 tree ${inner}\t${segment}`]);
    const root = tree(w.base, [`040000 tree ${agent}\t.agent`]);
    const head = sh(w.base, 'rev-parse', 'HEAD').trim();
    const commit = sh(
      w.base,
      'commit-tree',
      root,
      '-p',
      head,
      '-m',
      'hostil',
    ).trim();
    sh(w.base, 'update-ref', 'HEAD', commit);
    publish(w.base);
  }

  const simple = () =>
    world({
      versions: [{ [`${A}d.md`]: doc() }],
      project: { [`${A}d.md`]: doc() },
    });

  test('árvore do _base com segmento ".." é recusada no relatório e no --aplicar, sem gravar fora da worktree', () => {
    const w = simple();
    hostileBase(w, '..');
    for (const result of [run(w, ['--json']), apply(w)]) {
      assert.equal(result.code, 2);
      assert.match(result.stderr, /segmento "\.\." não permitido/);
    }
    assert.equal(existsSync(join(w.root, 'escape.md')), false);
    assert.equal(existsSync(join(w.root, 'worktree/../escape.md')), false);
    assert.equal(sh(w.worktree, 'status', '--porcelain'), '');
  });

  test('nome com quebra de linha na árvore é recusado com erro, não ignorado', () => {
    const w = simple();
    hostileBase(w, 'System', 'a\nb.md');
    const result = run(w, ['--json']);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /quebra de linha/);
  });

  test('o destino resolvido precisa ficar dentro da worktree ao gravar, remover e mudar permissão', () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), 'propagar-docs-in-')));
    roots.push(dir);
    mkdirSync(join(dir, 'wt'));
    for (const caminho of [
      '../escape.md',
      'a/../../escape.md',
      '/tmp/x.md',
      './x.md',
      'a//b.md',
    ]) {
      for (const item of [
        { caminho, acao: 'criar', content: Buffer.from('x'), mode: '100755' },
        { caminho, acao: 'remover' },
      ]) {
        assert.throws(
          () => applyPlan(join(dir, 'wt'), [item]),
          (error) =>
            error instanceof UnsafePathError ||
            error instanceof ProtectedPathError,
          caminho,
        );
      }
    }
    assert.equal(existsSync(join(dir, 'escape.md')), false);
    assert.throws(() => resolveInside(join(dir, 'wt'), '..'), UnsafePathError);
    assert.equal(
      resolveInside(join(dir, 'wt'), '.agent/x.md'),
      join(dir, 'wt/.agent/x.md'),
    );
  });

  test('a configuração recusa segmentos ".." e caminhos absolutos em raízes, escopo, grupos e substituições', () => {
    const base = { projetos: [] };
    for (const bad of [
      { raizes: ['.agent/../x'] },
      { escopo: ['/etc/**'] },
      { foraDoEscopo: ['../**'] },
      { grupos: { tudo: ['..'] } },
      { substituicoes: { '.agent/a.md': ['../b.md'] } },
    ]) {
      assert.throws(
        () => parseConfig({ ...base, grupos: { tudo: ['.agent/**'] }, ...bad }),
        ConfigError,
        JSON.stringify(bad),
      );
    }
  });

  test('--registrar recusa caminho com "..", absoluto ou vazio', () => {
    const w = simple();
    for (const path of [
      '../x.md',
      '.agent/../../x.md',
      '/etc/passwd',
      'a//b.md',
    ]) {
      const result = run(w, [
        '--registrar',
        path,
        '--projeto',
        'loja',
        '--destino',
        w.worktree,
      ]);
      assert.equal(result.code, 2, path);
      assert.match(result.stderr, /não permitido|absoluto/, path);
    }
  });

  test('o histórico trata o caminho como literal, sem expandir curingas', () => {
    const w = world({
      versions: [{ [`${A}x*.md`]: doc(), [`${A}xy.md`]: doc({ 1: 'outro' }) }],
      project: { [`${A}x.md`]: doc() },
    });
    commit(w.base, { [`${A}xy.md`]: doc({ 1: 'mudou' }) }, 'muda xy');
    const history = readPathHistory(w.base, 'HEAD', `${A}x*.md`);
    assert.equal(history.length, 1);
  });
});

describe('o registro é validado antes da primeira gravação', () => {
  const FILE = `${A}d.md`;
  const stale = () =>
    world({
      versions: [{ [FILE]: doc() }, { [FILE]: doc({ 2: 'v2' }) }],
      project: { [FILE]: doc() },
    });

  test('link simbólico ignorado no lugar do registro: nada é gravado', () => {
    const w = stale();
    mkdirSync(join(w.worktree, '.agent'), { recursive: true });
    symlinkSync(join(w.root, 'fora.json'), join(w.worktree, REGISTRY));
    appendFileSync(join(w.repo, '.git/info/exclude'), `${REGISTRY}\n`);
    assert.equal(sh(w.worktree, 'status', '--porcelain'), '');
    const result = apply(w);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /Link simbólico/);
    assert.equal(read(w, FILE), doc());
    assert.equal(existsSync(join(w.root, 'fora.json')), false);
  });

  test('registro sem permissão de escrita: nada é gravado', (t) => {
    if (process.getuid?.() === 0) return t.skip('root ignora permissões');
    const w = stale();
    saveInProject(w, { [REGISTRY]: '{"versao":1,"documentos":{}}\n' });
    chmodSync(join(w.worktree, REGISTRY), 0o444);
    t.after(() => chmodSync(join(w.worktree, REGISTRY), 0o644));
    const result = apply(w);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /permissão/);
    assert.equal(read(w, FILE), doc());
  });

  test('registro inválido: nada é gravado', () => {
    const w = stale();
    saveInProject(w, { [REGISTRY]: '{"versao":1,\n' });
    assert.equal(apply(w).code, 2);
    assert.equal(read(w, FILE), doc());
  });
});

describe('proteção e histórico', () => {
  test('nunca grava nem remove caminho protegido, mesmo vindo de um plano errado', () => {
    const dir = mkdtempSync(join(tmpdir(), 'propagar-docs-prot-'));
    try {
      for (const path of [
        '.agent/System/project_profile.md',
        '.agent/Plans/x.md',
        '.agent/Tasks/PRD-1.md',
        '.mcp.json',
        '.codex/config.toml',
        '.claude/settings.json',
        'AGENTS.md',
        '.agent/propagacao.json',
        '.agent/System/model_hierarchy.md',
        'MODELS.md',
        '.agent/System/bots/a.md',
        'docs/adr/0001-x.md',
      ]) {
        assert.equal(isProtected(path), true, path);
        assert.throws(
          () =>
            applyPlan(dir, [
              { caminho: path, acao: 'trocar', content: Buffer.from('x') },
            ]),
          ProtectedPathError,
        );
        assert.throws(
          () => applyPlan(dir, [{ caminho: path, acao: 'remover' }]),
          ProtectedPathError,
        );
      }
      assert.equal(isProtected('.agent/Tasks/TEMPLATE_spec.md'), false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('recusa gravar através de link simbólico e criar sobre arquivo existente', () => {
    const dir = realpathSync(
      mkdtempSync(join(tmpdir(), 'propagar-docs-link-')),
    );
    try {
      mkdirSync(join(dir, 'fora'));
      mkdirSync(join(dir, '.agent'));
      symlinkSync(join(dir, 'fora'), join(dir, '.agent/System'));
      const create = {
        caminho: '.agent/System/x.md',
        acao: 'criar',
        content: Buffer.from('x'),
      };
      assert.throws(() => applyPlan(dir, [create]), ApplyRefusedError);
      assert.equal(existsSync(join(dir, 'fora/x.md')), false);
      const dangling = join(dir, 'alvo-fora.md');
      mkdirSync(join(dir, '.agent/Outro'), { recursive: true });
      symlinkSync(dangling, join(dir, '.agent/Outro/y.md'));
      const overwrite = {
        caminho: '.agent/Outro/y.md',
        acao: 'criar',
        content: Buffer.from('y'),
      };
      assert.throws(() => applyPlan(dir, [overwrite]), ApplyRefusedError);
      assert.equal(existsSync(dangling), false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('o índice do histórico real acha a versão anterior ao squash da #12', (t) => {
    const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
    const path = '.agent/System/primeng_best_practices.md';
    let previous;
    try {
      previous = sh(
        repo,
        'rev-parse',
        `1576f0706de778e632da6e952ab1bef28560988a^:${path}`,
      ).trim();
    } catch {
      return t.skip('histórico do _base indisponível (clone raso)');
    }
    const { versions } = indexHistory({
      repo,
      ref: 'HEAD',
      roots: ['.agent'],
      isInScope: (p) => p === path,
    });
    assert.ok(versions.get(path).has(previous));
    assert.ok(versions.get(path).size >= 2);
  });
});
