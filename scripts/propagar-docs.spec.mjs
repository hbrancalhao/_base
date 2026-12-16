import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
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
import { after, before, describe, test } from 'node:test';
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

const A = '.agent/System/';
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
const TABLE_V2 = `${TABLE}\nParágrafo novo.\n`;
const TABLE_V2_FORMATTED = `${TABLE_FORMATTED}\n\nParágrafo   novo.\n`;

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

function buildBase(root) {
  const base = initRepo(join(root, 'base'));
  commit(
    base,
    {
      [`${A}igual.md`]: doc(),
      [`${A}antigo.md`]: doc({ 5: 'versão um' }),
      [`${A}formatado.md`]: TABLE,
      [`${A}formatado-atual.md`]: TABLE_V2,
      [`${A}modificado.md`]: doc(),
      [`${A}conflito.md`]: doc(),
      [`${A}origem.md`]: doc({ 1: 'texto do _base' }),
      [`${A}ausente.md`]: doc(),
      [`${A}extra.md`]: doc(),
      [`${A}angular_guia.md`]: doc(),
      [`${A}deriva.md`]: doc(),
      [`${A}tres.md`]: doc(),
      [`${A}binario.md`]: BINARY_V1,
      [`${A}apagado-antigo.md`]: doc({ 2: 'conteúdo antigo' }),
      [`${A}apagado-modificado.md`]: doc({ 2: 'conteúdo antigo' }),
      [`${A}apagado-formatado.md`]: TABLE,
      '.agent/Plans/README.md': 'plano v1\n',
      '.agent/Tasks/README.md': 'tarefas v1\n',
      '.agent/Tasks/TEMPLATE_spec.md': 'modelo v1\n',
      '.agent/System/bots/bot.md': 'bot v1\n',
    },
    'v1',
  );
  commit(base, { [`${A}tres.md`]: doc({ 2: 'b2' }) }, 'v1b');
  commit(
    base,
    {
      [`${A}antigo.md`]: doc({ 5: 'versão dois' }),
      [`${A}formatado.md`]: TABLE_V2,
      [`${A}modificado.md`]: doc({ 2: 'linha 2 nova no _base' }),
      [`${A}conflito.md`]: doc({ 3: 'linha 3 do _base' }),
      [`${A}deriva.md`]: doc({ 2: 'a2', 3: 'a3', 10: 'a10' }),
      [`${A}tres.md`]: doc({ 2: 'c2' }),
      [`${A}binario.md`]: BINARY_V1.replace('linha 3 ', 'linha 3 novo '),
      [`${A}apagado-antigo.md`]: null,
      [`${A}apagado-modificado.md`]: null,
      [`${A}apagado-formatado.md`]: null,
      '.agent/Plans/README.md': 'plano v2\n',
      '.agent/Tasks/README.md': 'tarefas v2\n',
      '.agent/Tasks/TEMPLATE_spec.md': 'modelo v2\n',
      '.agent/System/bots/bot.md': 'bot v2\n',
    },
    'v2',
  );
  return base;
}

function buildProject(root) {
  const project = initRepo(join(root, 'projeto'));
  commit(
    project,
    {
      [`${A}igual.md`]: doc(),
      [`${A}antigo.md`]: doc({ 5: 'versão um' }),
      [`${A}formatado.md`]: TABLE_FORMATTED,
      [`${A}formatado-atual.md`]: TABLE_V2_FORMATTED,
      [`${A}modificado.md`]: doc({ 18: 'linha 18 do projeto' }),
      [`${A}conflito.md`]: doc({ 3: 'linha 3 do projeto' }),
      [`${A}origem.md`]: Array.from(
        { length: 20 },
        (_, i) => `outro assunto ${i}`,
      ).join('\n'),
      [`${A}angular_guia.md`]: doc({ 1: 'cópia fora do grupo' }),
      [`${A}deriva.md`]: doc({ 2: 'a2', 3: 'a3', 18: 'p18' }),
      [`${A}tres.md`]: doc({ 2: 'b2', 18: 'p18' }),
      [`${A}binario.md`]: BINARY_V1.replace('linha 4 ', 'linha 4 do projeto '),
      [`${A}apagado-antigo.md`]: doc({ 2: 'conteúdo antigo' }),
      [`${A}apagado-modificado.md`]: doc({ 2: 'conteúdo do projeto' }),
      [`${A}apagado-formatado.md`]: TABLE_FORMATTED,
      '.gitignore': '.agent/System/extra.md\n',
      [`${A}so-do-projeto.md`]: 'só aqui\n',
      [`${A}project_profile.md`]: 'perfil\n',
      '.agent/Plans/README.md': 'plano v1\n',
      '.agent/Tasks/README.md': 'tarefas do projeto\n',
      '.agent/Tasks/TEMPLATE_spec.md': 'modelo v1\n',
      'docs/leia.md': `veja ${A}apagado-antigo.md e ${A}apagado-modificado.md\n`,
    },
    'projeto',
  );
  return project;
}

function writeConfig(root, project, overrides = {}) {
  const file = join(root, 'config.json');
  writeFileSync(
    file,
    JSON.stringify({
      raizes: ['.agent'],
      escopo: ['.agent/**'],
      foraDoEscopo: ['.agent/System/bots/**'],
      grupos: {
        tudo: ['.agent/**'],
        angular: ['.agent/System/angular_*.md'],
        extra: ['.agent/System/extra.md'],
      },
      projetos: [
        {
          nome: 'loja',
          caminho: project,
          refRemota: 'main',
          branchBase: 'main',
          excluir: ['angular'],
          ...overrides,
        },
      ],
    }),
  );
  return file;
}

function run(root, args) {
  const out = [];
  const err = [];
  const io = {
    stdout: { write: (s) => out.push(s) },
    stderr: { write: (s) => err.push(s) },
  };
  const code = main(
    [
      '--base',
      join(root, 'base'),
      '--config',
      join(root, 'config.json'),
      ...args,
    ],
    io,
  );
  return { code, stdout: out.join(''), stderr: err.join('') };
}

const report = (result) => JSON.parse(result.stdout).projetos[0];
const byPath = (project) =>
  Object.fromEntries(
    project.arquivos.map((file) => [file.caminho.replace('.agent/', ''), file]),
  );

describe('propagar-docs', () => {
  let root;
  let project;
  let worktree;

  before(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), 'propagar-docs-spec-')));
    buildBase(root);
    project = buildProject(root);
    writeConfig(root, project);
    worktree = join(root, 'worktree');
    sh(project, 'worktree', 'add', '-q', '-b', 'propagar', worktree);
  });

  after(() => rmSync(root, { recursive: true, force: true }));

  test('classifica as seis classes e não altera o projeto sem --aplicar', () => {
    const result = run(root, ['--json']);
    const files = byPath(report(result));
    assert.equal(result.code, 0);
    assert.deepEqual(
      [files['System/igual.md'].classe, files['System/igual.md'].acao],
      ['igual', 'nenhuma'],
    );
    assert.deepEqual(
      [files['System/antigo.md'].classe, files['System/antigo.md'].acao],
      ['copiaAntiga', 'trocar'],
    );
    assert.deepEqual(
      [files['System/formatado.md'].classe, files['System/formatado.md'].acao],
      ['soFormatacao', 'trocar'],
    );
    assert.deepEqual(
      [
        files['System/formatado-atual.md'].classe,
        files['System/formatado-atual.md'].acao,
      ],
      ['soFormatacao', 'nenhuma'],
    );
    assert.deepEqual(
      [
        files['System/modificado.md'].classe,
        files['System/modificado.md'].acao,
      ],
      ['modificado', 'mesclar'],
    );
    assert.deepEqual(
      [files['System/ausente.md'].classe, files['System/ausente.md'].acao],
      ['ausente', 'listar'],
    );
    assert.equal(files['System/apagado-antigo.md'].classe, 'apagado');
    assert.equal(sh(project, 'status', '--porcelain'), '');
  });

  test('remove o apagado idêntico a uma versão antiga, lista quem o referencia e só lista o alterado', () => {
    const { apagados } = report(run(root, ['--json']));
    const removed = apagados.find((item) =>
      item.caminho.endsWith('apagado-antigo.md'),
    );
    const kept = apagados.find((item) =>
      item.caminho.endsWith('apagado-modificado.md'),
    );
    assert.equal(removed.acao, 'remover');
    assert.deepEqual(removed.referencias, ['docs/leia.md']);
    assert.equal(kept.acao, 'listar');
    const formatted = apagados.find((item) =>
      item.caminho.endsWith('apagado-formatado.md'),
    );
    assert.deepEqual(
      [formatted.acao, formatted.detalhe],
      ['remover', 'só formatação'],
    );
  });

  test('usa como ancestral a versão anterior, não a atual, e traz o que o _base mudou', () => {
    const file = byPath(report(run(root, ['--json'])))['System/deriva.md'];
    assert.deepEqual(
      [file.classe, file.acao, file.detalhe],
      ['modificado', 'mesclar', 'mesclavel'],
    );
  });

  test('arquivo binário modificado vira conflito com motivo, sem derrubar o projeto', () => {
    const result = report(run(root, ['--json']));
    const conflict = result.conflitos.find((item) =>
      item.caminho.endsWith('binario.md'),
    );
    assert.equal(conflict.motivo, 'arquivo binário');
    assert.equal(result.erro, undefined);
  });

  test('lista o conflito sem tocar e separa "mesmo nome, origem diferente"', () => {
    const project1 = report(run(root, ['--json']));
    assert.deepEqual(project1.conflitos.map((item) => item.caminho).sort(), [
      `${A}binario.md`,
      `${A}conflito.md`,
    ]);
    assert.deepEqual(
      project1.origemDiferente.map((item) => item.caminho),
      [`${A}origem.md`],
    );
    assert.ok(project1.origemDiferente[0].semelhanca < 0.6);
    assert.equal(byPath(project1)['System/conflito.md'].acao, 'listar');
  });

  test('respeita grupos excluídos, protegidos, bots e arquivos que só existem no projeto', () => {
    const project1 = report(run(root, ['--json']));
    const files = byPath(project1);
    assert.equal(files['System/angular_guia.md'].classe, 'foraDoGrupo');
    assert.deepEqual(project1.foraDoGrupo.presentesNoProjeto, [
      `${A}angular_guia.md`,
    ]);
    assert.equal(files['Plans/README.md'].acao, 'protegido');
    assert.equal(files['Tasks/README.md'].acao, 'protegido');
    assert.equal(files['Tasks/TEMPLATE_spec.md'].acao, 'trocar');
    assert.equal(files['System/bots/bot.md'], undefined);
    assert.equal(files['System/so-do-projeto.md'], undefined);
    assert.equal(files['System/project_profile.md'], undefined);
  });

  test('as classes do universo somam os documentos do _base no escopo', () => {
    const { contagens, total } = report(run(root, ['--json']));
    const sum = [
      'igual',
      'copiaAntiga',
      'soFormatacao',
      'modificado',
      'ausente',
      'foraDoGrupo',
    ].reduce((acc, key) => acc + contagens[key], 0);
    assert.equal(sum, total);
    assert.equal(total, 16);
  });

  test('recusa --aplicar sem --projeto e --destino', () => {
    assert.equal(run(root, ['--aplicar']).code, 64);
    assert.equal(run(root, ['--aplicar', '--projeto', 'loja']).code, 64);
  });

  test('recusa aplicar no checkout principal e em repositório que não é do projeto', () => {
    const main1 = run(root, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      project,
    ]);
    assert.equal(main1.code, 2);
    assert.match(main1.stderr, /checkout principal/);
    const other = initRepo(join(root, 'outro'));
    commit(other, { 'a.txt': 'a\n' }, 'a');
    sh(other, 'checkout', '-q', '-b', 'trabalho');
    const foreign = run(root, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      other,
    ]);
    assert.equal(foreign.code, 2);
    assert.match(foreign.stderr, /não é uma worktree/);
  });

  test('recusa --destino que é subdiretório da worktree ou do checkout principal', () => {
    for (const destino of [join(worktree, '.agent'), join(project, '.agent')]) {
      const result = run(root, [
        '--aplicar',
        '--projeto',
        'loja',
        '--destino',
        destino,
      ]);
      assert.equal(result.code, 2, destino);
    }
    assert.equal(sh(project, 'status', '--porcelain'), '');
    assert.equal(sh(worktree, 'status', '--porcelain'), '');
  });

  test('recusa árvore com arquivo rastreado modificado', () => {
    const file = join(worktree, `${A}igual.md`);
    writeFileSync(file, 'alterado\n');
    const result = run(root, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      worktree,
    ]);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /não está limpa/);
    sh(worktree, 'checkout', '--', `${A}igual.md`);
  });

  test('o relatório ignora alterações soltas no checkout do projeto', () => {
    const before = report(run(root, ['--json'])).arquivos;
    writeFileSync(join(project, `${A}antigo.md`), 'rascunho local\n');
    writeFileSync(join(project, `${A}novo-local.md`), 'novo\n');
    const after = report(run(root, ['--json'])).arquivos;
    sh(project, 'checkout', '--', `${A}antigo.md`);
    rmSync(join(project, `${A}novo-local.md`));
    assert.deepEqual(after, before);
  });

  test('recusa criar sobre arquivo existente e ignorado, sem gravar nada antes', () => {
    writeConfig(root, project, { criar: ['extra'] });
    const ignored = join(worktree, `${A}extra.md`);
    writeFileSync(ignored, 'notas do projeto\n');
    assert.equal(sh(worktree, 'status', '--porcelain'), '');
    const result = run(root, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      worktree,
    ]);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /já existe/);
    assert.equal(
      readFileSync(join(worktree, `${A}antigo.md`), 'utf8'),
      doc({ 5: 'versão um' }),
    );
    rmSync(ignored);
    writeConfig(root, project);
  });

  test('recusa aplicar com a árvore suja e não grava nada', () => {
    writeFileSync(join(worktree, 'rascunho.txt'), 'sujo\n');
    const result = run(root, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      worktree,
    ]);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /não está limpa/);
    assert.equal(
      readFileSync(join(worktree, `${A}antigo.md`), 'utf8'),
      doc({ 5: 'versão um' }),
    );
    rmSync(join(worktree, 'rascunho.txt'));
  });

  test('recusa aplicar na branch base', () => {
    writeConfig(root, project, { branchBase: 'propagar' });
    const result = run(root, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      worktree,
    ]);
    assert.equal(result.code, 2);
    assert.match(result.stderr, /branch base "propagar"/);
    writeConfig(root, project);
  });

  test('aplica troca, mesclagem, remoção, e a segunda execução não muda nada', () => {
    const first = run(root, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      worktree,
      '--json',
    ]);
    assert.equal(first.code, 0);
    const read = (path) => readFileSync(join(worktree, `${A}${path}`), 'utf8');
    assert.equal(read('antigo.md'), doc({ 5: 'versão dois' }));
    assert.equal(read('formatado.md'), TABLE_V2);
    assert.equal(read('formatado-atual.md'), TABLE_V2_FORMATTED);
    assert.equal(
      read('modificado.md'),
      doc({ 2: 'linha 2 nova no _base', 18: 'linha 18 do projeto' }),
    );
    assert.equal(
      read('deriva.md'),
      doc({ 2: 'a2', 3: 'a3', 10: 'a10', 18: 'p18' }),
    );
    assert.equal(existsSync(join(worktree, `${A}apagado-formatado.md`)), false);
    assert.equal(read('tres.md'), doc({ 2: 'c2', 18: 'p18' }));
    assert.equal(read('conflito.md'), doc({ 3: 'linha 3 do projeto' }));
    assert.equal(read('origem.md').startsWith('outro assunto'), true);
    assert.equal(
      read('apagado-modificado.md'),
      doc({ 2: 'conteúdo do projeto' }),
    );
    assert.equal(read('angular_guia.md'), doc({ 1: 'cópia fora do grupo' }));
    assert.equal(existsSync(join(worktree, `${A}apagado-antigo.md`)), false);
    assert.equal(existsSync(join(worktree, `${A}ausente.md`)), false);
    assert.equal(
      readFileSync(join(worktree, '.agent/Plans/README.md'), 'utf8'),
      'plano v1\n',
    );
    assert.equal(
      readFileSync(join(worktree, '.agent/Tasks/README.md'), 'utf8'),
      'tarefas do projeto\n',
    );
    assert.equal(
      readFileSync(join(worktree, '.agent/Tasks/TEMPLATE_spec.md'), 'utf8'),
      'modelo v2\n',
    );
    sh(worktree, 'add', '-A');
    sh(worktree, 'commit', '-q', '-m', 'docs: propaga');
    const second = run(root, [
      '--aplicar',
      '--projeto',
      'loja',
      '--destino',
      worktree,
      '--json',
    ]);
    assert.equal(second.code, 0);
    assert.deepEqual(report(second).aplicados, []);
    assert.equal(sh(worktree, 'status', '--porcelain'), '');
  });

  test('cria o ausente só quando o grupo do projeto pede', () => {
    writeConfig(root, project, { criar: ['extra'] });
    const files = byPath(report(run(root, ['--json'])));
    assert.equal(files['System/extra.md'].acao, 'criar');
    assert.equal(files['System/ausente.md'].acao, 'listar');
    writeConfig(root, project);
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
