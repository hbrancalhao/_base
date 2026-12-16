import { ACTION, CLASS, DETAIL } from './classificacao.mjs';

const UNIVERSE_CLASSES = [
  CLASS.SAME,
  CLASS.OLD_COPY,
  CLASS.FORMAT_ONLY,
  CLASS.MODIFIED,
  CLASS.MISSING,
  CLASS.OUT_OF_GROUP,
];

function countBy(items, key, keys) {
  const counts = Object.fromEntries(keys.map((name) => [name, 0]));
  for (const item of items) {
    if (item[key] in counts) counts[item[key]] += 1;
  }
  return counts;
}

function summarizeModified(items) {
  const modified = items.filter((item) => item.classe === CLASS.MODIFIED);
  const count = (detail) =>
    modified.filter((item) => item.detalhe === detail).length;
  return {
    mesclaveis: count(DETAIL.MERGEABLE),
    semNovidade: count(DETAIL.NOTHING_NEW),
    conflitos: count(DETAIL.CONFLICT),
    origemDiferente: count(DETAIL.DIFFERENT_ORIGIN),
  };
}

function pick(items, predicate, fields) {
  return items
    .filter(predicate)
    .map((item) =>
      Object.fromEntries(
        fields.filter((f) => f in item).map((f) => [f, item[f]]),
      ),
    );
}

function stripContent(item) {
  const { content, ...rest } = item;
  return { ...rest, bytes: content?.length };
}

/** Reduz o plano às contagens e listas que o relatório e o `--json` expõem. */
export function summarizeProject({
  project,
  ref,
  refSha,
  mode,
  items,
  applied,
}) {
  const universe = items.filter((item) => item.classe !== CLASS.DELETED);
  const outOfGroup = items.filter((item) => item.classe === CLASS.OUT_OF_GROUP);
  return {
    nome: project.nome,
    ref,
    refSha,
    modo: mode,
    total: universe.length,
    contagens: {
      ...countBy(items, 'classe', UNIVERSE_CLASSES),
      apagado: items.filter((item) => item.classe === CLASS.DELETED).length,
    },
    modificados: summarizeModified(items),
    acoes: countBy(items, 'acao', Object.values(ACTION)),
    protegidos: items.filter((item) => item.protegido).length,
    conflitos: pick(items, (i) => i.detalhe === DETAIL.CONFLICT, [
      'caminho',
      'conflitos',
      'semelhanca',
      'motivo',
    ]),
    origemDiferente: pick(items, (i) => i.detalhe === DETAIL.DIFFERENT_ORIGIN, [
      'caminho',
      'semelhanca',
    ]),
    apagados: pick(items, (i) => i.classe === CLASS.DELETED, [
      'caminho',
      'acao',
      'detalhe',
      'detalheOriginal',
      'referencias',
    ]),
    ausentes: pick(items, (i) => i.classe === CLASS.MISSING, [
      'caminho',
      'acao',
    ]),
    foraDoGrupo: {
      total: outOfGroup.length,
      presentesNoProjeto: outOfGroup
        .filter((i) => i.presenteNoProjeto)
        .map((i) => i.caminho),
    },
    arquivos: items.map(stripContent),
    aplicados: applied,
  };
}

function formatCounts(report) {
  const { contagens: c, modificados: m, acoes: a } = report;
  return [
    `  documentos do _base: ${report.total} (fora do grupo: ${c.foraDoGrupo}, protegidos: ${report.protegidos})`,
    `  iguais ${c.igual} | cópia antiga ${c.copiaAntiga} | só formatação ${c.soFormatacao} | modificados ${c.modificado} | ausentes ${c.ausente}`,
    `  modificados: mescláveis ${m.mesclaveis}, sem novidade no _base ${m.semNovidade}, conflitos ${m.conflitos}, mesmo nome e origem diferente ${m.origemDiferente}`,
    `  apagados no _base e presentes no projeto: ${c.apagado}`,
    `  ações: trocar ${a.trocar}, mesclar ${a.mesclar}, remover ${a.remover}, criar ${a.criar}, só listar ${a.listar}, protegido ${a.protegido}`,
  ];
}

function formatList(title, lines) {
  return lines.length === 0
    ? []
    : [`  ${title}:`, ...lines.map((line) => `    - ${line}`)];
}

function formatLists(report) {
  const deleted = report.apagados.map((item) => {
    const refs = item.referencias?.length
      ? ` (referenciado por ${item.referencias.join(', ')})`
      : '';
    return `${item.caminho}: ${item.acao}, ${item.detalhe ?? item.detalheOriginal}${refs}`;
  });
  return [
    ...formatList(
      'conflitos de mesclagem',
      report.conflitos.map(
        (i) =>
          `${i.caminho} (${i.motivo ?? `${i.conflitos} região(ões)`}, semelhança ${i.semelhanca})`,
      ),
    ),
    ...formatList(
      'mesmo nome, origem diferente',
      report.origemDiferente.map(
        (i) => `${i.caminho} (semelhança ${i.semelhanca})`,
      ),
    ),
    ...formatList('apagados no _base', deleted),
    ...formatList(
      'ausentes no projeto',
      report.ausentes.map((i) => `${i.caminho} (${i.acao})`),
    ),
    ...formatList(
      'fora do grupo e já presentes no projeto',
      report.foraDoGrupo.presentesNoProjeto,
    ),
    ...formatList(
      'aplicados',
      (report.aplicados ?? []).map((i) => `${i.acao} ${i.caminho}`),
    ),
  ];
}

export function formatProject(report) {
  const title = `${report.nome} (${report.ref} @ ${report.refSha.slice(0, 8)}, ${report.modo})`;
  return [title, ...formatCounts(report), ...formatLists(report)].join('\n');
}
