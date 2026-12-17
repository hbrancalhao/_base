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
  const count = (detail, classes = [CLASS.MODIFIED]) =>
    items.filter(
      (item) => classes.includes(item.classe) && item.detalhe === detail,
    ).length;
  return {
    mesclaveis: count(DETAIL.MERGEABLE),
    semNovidade: count(DETAIL.NOTHING_NEW),
    conflitos: count(DETAIL.CONFLICT, [
      CLASS.MODIFIED,
      CLASS.OLD_COPY,
      CLASS.FORMAT_ONLY,
    ]),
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
  const rest = { ...item, bytes: item.content?.length };
  for (const field of ['content', 'registrar', 'desregistrar', 'blobAtual']) {
    delete rest[field];
  }
  return rest;
}

function summarizeRegistry(registry, items) {
  const advance = items.filter((item) => item.registrar).length;
  return {
    entradasAntes: registry.antes.size,
    entradasDepois: registry.depois.size,
    avancam: advance,
    removidas: items.filter((item) => item.desregistrar).length,
  };
}

/** Reduz o plano às contagens e listas que o relatório e o `--json` expõem. */
export function summarizeProject({
  project,
  ref,
  refSha,
  mode,
  plan,
  applied,
  warnings = [],
  warningExits = [],
}) {
  const items = plan.items;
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
      'ancestral',
      'muitoDivergente',
      'motivo',
    ]),
    origemDiferente: pick(items, (i) => i.detalhe === DETAIL.DIFFERENT_ORIGIN, [
      'caminho',
      'semelhanca',
    ]),
    semAncestral: pick(items, (i) => i.detalhe === DETAIL.NO_ANCESTOR, [
      'caminho',
      'semelhanca',
    ]),
    apagados: pick(items, (i) => i.classe === CLASS.DELETED, [
      'caminho',
      'acao',
      'detalhe',
      'detalheOriginal',
      'substitutosAusentes',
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
    registro: summarizeRegistry(plan.registry, items),
    avisos: warnings,
    avisosSaidas: warningExits,
    referenciasQuebradas: plan.referenciasQuebradas,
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
    `  apagados no _base e presentes no projeto: ${c.apagado}; sem ancestral confiável: ${report.semAncestral.length}`,
    `  registro de propagação: ${report.registro.entradasAntes} entradas antes, ${report.registro.entradasDepois} depois`,
    `  ações: trocar ${a.trocar}, mesclar ${a.mesclar}, remover ${a.remover}, criar ${a.criar}, só listar ${a.listar}, protegido ${a.protegido}`,
  ];
}

function formatList(title, lines) {
  return lines.length === 0
    ? []
    : [`  ${title}:`, ...lines.map((line) => `    - ${line}`)];
}

function formatWarnings(report) {
  return report.avisos.length === 0
    ? []
    : [
        '  AVISO: o registro de propagação não bate com o _base em uso:',
        ...report.avisos.map(
          (issue) =>
            `    - commit ${issue.commit.slice(0, 12)} ${issue.tipo === 'ausente' ? 'não existe no checkout do _base' : 'não é ancestral do commit em uso'} (${issue.documentos.length} documento(s))`,
        ),
        '    Saída:',
        ...report.avisosSaidas.map((exit) => `    - ${exit}`),
      ];
}

function formatLists(report) {
  const deleted = report.apagados.map((item) => {
    const refs = item.referencias?.length
      ? ` (referenciado por ${item.referencias.join(', ')})`
      : '';
    return `${item.caminho}: ${item.acao}, ${item.detalhe ?? item.detalheOriginal}${item.substitutosAusentes ? ` (falta ${item.substitutosAusentes.join(', ')})` : ''}${refs}`;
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
    ...formatList(
      'sem ancestral confiável (versão atual é a mais parecida)',
      report.semAncestral.map(
        (i) => `${i.caminho} (semelhança ${i.semelhanca})`,
      ),
    ),
    ...formatList('apagados no _base', deleted),
    ...formatBroken(report.referenciasQuebradas),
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

function formatBroken(references) {
  const introduced = references.filter((item) => item.introduzidaPeloPlano);
  const inBase = introduced.filter((item) => item.existeNoBase);
  const lines = [
    `${references.length} referência(s) sem destino depois do plano; ${introduced.length} introduzida(s) por ele, ${inBase.length} com destino que existe no _base`,
    ...introduced
      .slice(0, 15)
      .map(
        (i) =>
          `${i.origem} -> ${i.destino}${i.existeNoBase ? ' (existe no _base)' : ''}`,
      ),
  ];
  if (introduced.length > 15)
    lines.push(`... e mais ${introduced.length - 15} no JSON`);
  return formatList(
    'referências quebradas',
    references.length === 0 ? [] : lines,
  );
}

export function formatProject(report) {
  const title = `${report.nome} (${report.ref} @ ${report.refSha.slice(0, 8)}, ${report.modo})`;
  return [
    title,
    ...formatWarnings(report),
    ...formatCounts(report),
    ...formatLists(report),
  ].join('\n');
}
