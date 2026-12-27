import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lockFrontmatter } from './frontmatter.mjs';
import { mergeFile, readBlobs, readPathHistory } from './git.mjs';
import { MODEL_TABLE_FAILURE, changesModelTable } from './modelos.mjs';
import { isProtected } from './protecao.mjs';
import { analyzeReferences } from './auditoria.mjs';
import { advanceRegistry, keptOf } from './registro.mjs';
import { normalizedDigest, similarity } from './texto.mjs';

export const CLASS = {
  SAME: 'igual',
  OLD_COPY: 'copiaAntiga',
  FORMAT_ONLY: 'soFormatacao',
  MODIFIED: 'modificado',
  DELETED: 'apagado',
  MISSING: 'ausente',
  OUT_OF_GROUP: 'foraDoGrupo',
};

export const ACTION = {
  NONE: 'nenhuma',
  REPLACE: 'trocar',
  MERGE: 'mesclar',
  REMOVE: 'remover',
  CREATE: 'criar',
  LIST: 'listar',
  PROTECTED: 'protegido',
};

export const DETAIL = {
  MERGEABLE: 'mesclavel',
  NOTHING_NEW: 'semNovidade',
  CONFLICT: 'conflito',
  DIFFERENT_ORIGIN: 'origemDiferente',
  NO_ANCESTOR: 'semAncestral',
  MISSING_SUBSTITUTE: 'substitutoAusente',
};

function entry(path, fileClass, action, extra = {}) {
  return { caminho: path, classe: fileClass, acao: action, ...extra };
}

function headBlobOf(path, context) {
  return context.headTree.get(path).blob;
}

function advancing(item, path, context) {
  return { ...item, registrar: true, blobAtual: headBlobOf(path, context) };
}

function mergeThreeWay(ours, base, theirs) {
  const dir = mkdtempSync(join(tmpdir(), 'propagar-docs-'));
  try {
    const files = [ours, base, theirs].map((content, index) => {
      const file = join(dir, String(index));
      writeFileSync(file, content);
      return file;
    });
    return mergeFile(...files);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function hasBinaryContent(...buffers) {
  return buffers.some((buffer) => buffer.includes(0));
}

function withProjectLocks(projectBuffer, buffer) {
  const locked = lockFrontmatter(projectBuffer, buffer);
  return locked.failure ? buffer : locked.content;
}

/** Os campos travados vêm do projeto nas duas pontas, para que o valor do projeto nunca vire conflito. */
function tryMerge(projectBuffer, ancestorBuffer, headBuffer) {
  if (hasBinaryContent(projectBuffer, ancestorBuffer, headBuffer)) {
    return { failure: 'arquivo binário' };
  }
  try {
    return mergeThreeWay(
      projectBuffer,
      withProjectLocks(projectBuffer, ancestorBuffer),
      withProjectLocks(projectBuffer, headBuffer),
    );
  } catch (error) {
    return { failure: error.message };
  }
}

/** Versão mais parecida; em empate vence a mais antiga, que expõe o conflito em vez de escondê-lo. */
function pickClosestVersion(projectBuffer, versionBlobs, baseBlobs) {
  let best = { blob: null, score: -1 };
  for (const blob of [...versionBlobs].reverse()) {
    const score = similarity(projectBuffer, baseBlobs.get(blob));
    if (score > best.score) best = { blob, score };
  }
  return best;
}

/**
 * Ancestral de confiança: o blob do registro de propagação ou, sem registro, o último blob
 * daquele caminho no histórico do projeto que também existe no histórico do `_base`.
 */
function findTrustedAncestor(path, context) {
  const known = context.versions.get(path);
  const recorded = context.registry.get(path)?.blob;
  if (recorded && known.has(recorded))
    return { blob: recorded, origin: 'registro' };
  const history = readPathHistory(
    context.projectRepo,
    context.projectRef,
    path,
  );
  const found = history.find((blob) => known.has(blob));
  return found ? { blob: found, origin: 'historico' } : null;
}

function findAncestorBySimilarity(path, projectBuffer, context) {
  const best = pickClosestVersion(
    projectBuffer,
    context.versions.get(path),
    context.baseBlobs,
  );
  const score = Number(best.score.toFixed(3));
  if (best.score < context.threshold) return { kind: 'different', score };
  if (best.blob === headBlobOf(path, context))
    return { kind: 'noAncestor', score };
  return { kind: 'ancestor', blob: best.blob, origin: 'semelhanca', score };
}

function conflictEntry(path, extra) {
  return entry(path, CLASS.MODIFIED, ACTION.LIST, {
    detalhe: DETAIL.CONFLICT,
    ...extra,
  });
}

function guardedContent(projectBuffer, content) {
  const locked = lockFrontmatter(projectBuffer, content);
  if (locked.failure) return { failure: `frontmatter: ${locked.failure}` };
  if (changesModelTable(projectBuffer, locked.content)) {
    return { failure: MODEL_TABLE_FAILURE };
  }
  return { content: locked.content };
}

function finishMerge(path, projectBuffer, merged, extra, context) {
  const locked = guardedContent(projectBuffer, merged.content);
  if (locked.failure)
    return conflictEntry(path, { ...extra, motivo: locked.failure });
  const unchanged = locked.content.equals(projectBuffer);
  const action = unchanged ? ACTION.NONE : ACTION.MERGE;
  const detail = unchanged ? DETAIL.NOTHING_NEW : DETAIL.MERGEABLE;
  const item = entry(path, CLASS.MODIFIED, action, {
    detalhe: detail,
    ...extra,
  });
  return advancing({ ...item, content: locked.content }, path, context);
}

function classifyWithAncestor(path, projectBuffer, ancestor, context) {
  const ancestorBuffer = context.baseBlobs.get(ancestor.blob);
  const headBuffer = context.baseBlobs.get(headBlobOf(path, context));
  const score = Number(similarity(projectBuffer, ancestorBuffer).toFixed(3));
  const extra = { semelhanca: score, ancestral: ancestor.origin };
  const merged = tryMerge(projectBuffer, ancestorBuffer, headBuffer);
  if (merged.failure)
    return conflictEntry(path, {
      ...extra,
      motivo: merged.failure,
      conflitos: 0,
    });
  if (merged.conflicts > 0) {
    const divergent = score < context.threshold;
    return conflictEntry(path, {
      ...extra,
      conflitos: merged.conflicts,
      ...(divergent && { muitoDivergente: true }),
    });
  }
  return finishMerge(path, projectBuffer, merged, extra, context);
}

function classifyModified(path, projectBuffer, context) {
  const trusted = findTrustedAncestor(path, context);
  if (trusted)
    return classifyWithAncestor(path, projectBuffer, trusted, context);
  const found = findAncestorBySimilarity(path, projectBuffer, context);
  if (found.kind === 'different') {
    return entry(path, CLASS.MODIFIED, ACTION.LIST, {
      detalhe: DETAIL.DIFFERENT_ORIGIN,
      semelhanca: found.score,
    });
  }
  if (found.kind === 'noAncestor') {
    return entry(path, CLASS.MODIFIED, ACTION.LIST, {
      detalhe: DETAIL.NO_ANCESTOR,
      semelhanca: found.score,
    });
  }
  return classifyWithAncestor(path, projectBuffer, found, context);
}

function replaceWithHead(path, fileClass, projectBuffer, context, extra = {}) {
  const headBuffer = context.baseBlobs.get(headBlobOf(path, context));
  const locked = guardedContent(projectBuffer, headBuffer);
  if (locked.failure) {
    return entry(path, fileClass, ACTION.LIST, {
      detalhe: DETAIL.CONFLICT,
      motivo: locked.failure,
    });
  }
  const action = locked.content.equals(projectBuffer)
    ? ACTION.NONE
    : ACTION.REPLACE;
  return advancing(
    { ...entry(path, fileClass, action, extra), content: locked.content },
    path,
    context,
  );
}

function equivalentToHead(path, projectBuffer, context) {
  const headBuffer = context.baseBlobs.get(headBlobOf(path, context));
  return normalizedDigest(projectBuffer) === normalizedDigest(headBuffer);
}

/** Versão que o registro diz ter sido recebida, quando o projeto mudou o documento depois dela. */
function findRecordedAncestor(path, projectBlob, context) {
  const recorded = context.registry.get(path)?.blob;
  if (!recorded || recorded === projectBlob) return null;
  if (!context.versions.get(path).has(recorded)) return null;
  return { blob: recorded, origin: 'registro' };
}

function classifyDiffering(path, projectBuffer, context) {
  const projectDigest = normalizedDigest(projectBuffer);
  const sameAfterFormatting = [...context.versions.get(path)].some(
    (blob) => normalizedDigest(context.baseBlobs.get(blob)) === projectDigest,
  );
  if (sameAfterFormatting)
    return replaceWithHead(path, CLASS.FORMAT_ONLY, projectBuffer, context);
  return classifyModified(path, projectBuffer, context);
}

function classifyPresent(path, projectBlob, context) {
  const headBlob = headBlobOf(path, context);
  if (projectBlob === headBlob)
    return advancing(entry(path, CLASS.SAME, ACTION.NONE), path, context);
  const projectBuffer = context.projectBlobs.get(projectBlob);
  if (equivalentToHead(path, projectBuffer, context)) {
    const item = entry(path, CLASS.FORMAT_ONLY, ACTION.NONE, {
      detalhe: 'equivalente ao _base atual',
    });
    return advancing(item, path, context);
  }
  const recorded = findRecordedAncestor(path, projectBlob, context);
  if (recorded)
    return classifyWithAncestor(path, projectBuffer, recorded, context);
  if (context.versions.get(path).has(projectBlob)) {
    return replaceWithHead(path, CLASS.OLD_COPY, projectBuffer, context);
  }
  return classifyDiffering(path, projectBuffer, context);
}

function classifyMissing(path, context) {
  const content = context.baseBlobs.get(headBlobOf(path, context));
  const removedByProject = context.registry.has(path);
  if (!context.filters.creates(path) || removedByProject)
    return entry(path, CLASS.MISSING, ACTION.LIST, {
      ...(removedByProject && { detalhe: 'removido pelo projeto' }),
    });
  const mode = context.headTree.get(path).mode;
  return advancing(
    { ...entry(path, CLASS.MISSING, ACTION.CREATE), content, mode },
    path,
    context,
  );
}

function classifyUniversePath(path, context) {
  const present = context.projectTree.get(path);
  if (!context.filters.receives(path)) {
    return entry(path, CLASS.OUT_OF_GROUP, ACTION.NONE, {
      presenteNoProjeto: Boolean(present),
    });
  }
  return present
    ? classifyPresent(path, present.blob, context)
    : classifyMissing(path, context);
}

function missingSubstitutes(path, context, available) {
  const declared = context.substitutes[path] ?? [];
  return declared.filter((substitute) => !available.has(substitute));
}

function changedAfterReceiving(path, projectBlob, context) {
  const recorded = context.registry.get(path)?.blob;
  return Boolean(recorded) && recorded !== projectBlob;
}

function classifyDeleted(path, projectBlob, context, available) {
  if (keptOf(context.registry).includes(path)) {
    return entry(path, CLASS.DELETED, ACTION.NONE, {
      detalhe: 'mantido pelo projeto',
    });
  }
  if (changedAfterReceiving(path, projectBlob, context)) {
    return entry(path, CLASS.DELETED, ACTION.LIST, {
      detalhe: 'alterado depois de recebido',
    });
  }
  const projectDigest = normalizedDigest(context.projectBlobs.get(projectBlob));
  const blobs = [...context.versions.get(path)];
  const identical = blobs.includes(projectBlob);
  const formatOnly = blobs.some(
    (blob) => normalizedDigest(context.baseBlobs.get(blob)) === projectDigest,
  );
  if (!identical && !formatOnly)
    return entry(path, CLASS.DELETED, ACTION.LIST, {
      detalhe: 'alterado no projeto',
    });
  const missing = missingSubstitutes(path, context, available);
  if (missing.length > 0) {
    return entry(path, CLASS.DELETED, ACTION.LIST, {
      detalhe: DETAIL.MISSING_SUBSTITUTE,
      substitutosAusentes: missing,
    });
  }
  const detail = identical ? 'cópia antiga' : 'só formatação';
  return {
    ...entry(path, CLASS.DELETED, ACTION.REMOVE, { detalhe: detail }),
    desregistrar: true,
  };
}

function listBlobsToRead({
  universe,
  headTree,
  versions,
  projectTree,
  deleted,
  filters,
}) {
  const baseShas = [];
  const projectShas = [...projectTree.values()].map((file) => file.blob);
  for (const path of universe) {
    baseShas.push(headTree.get(path).blob);
    if (filters.receives(path) && projectTree.has(path))
      baseShas.push(...versions.get(path));
  }
  for (const path of deleted) baseShas.push(...versions.get(path));
  return { baseShas, projectShas };
}

function findDeleted({ versions, headTree, projectTree, isInScope }) {
  return [...versions.keys()].filter(
    (path) => !headTree.has(path) && isInScope(path) && projectTree.has(path),
  );
}

function finalize(item) {
  if (!isProtected(item.caminho)) return item;
  if (item.acao === ACTION.NONE)
    return {
      ...item,
      protegido: true,
      registrar: undefined,
      desregistrar: undefined,
    };
  const rest = {
    ...item,
    protegido: true,
    acao: ACTION.PROTECTED,
    acaoOriginal: item.acao,
  };
  for (const field of ['content', 'registrar', 'desregistrar'])
    delete rest[field];
  return { ...rest, detalhe: undefined, detalheOriginal: item.detalhe };
}

function createdPaths(items) {
  return new Set(
    items
      .filter((item) => item.acao === ACTION.CREATE)
      .map((item) => item.caminho),
  );
}

function buildContext({
  base,
  project,
  filters,
  threshold,
  substitutes,
  universe,
  deleted,
}) {
  const wanted = listBlobsToRead({
    universe,
    ...base,
    projectTree: project.tree,
    deleted,
    filters,
  });
  const projectBlobs = readBlobs(project.repo, wanted.projectShas);
  return {
    ...base,
    filters,
    threshold,
    substitutes,
    projectTree: project.tree,
    projectRepo: project.repo,
    projectRef: project.ref,
    baseBlobs: readBlobs(base.repo, wanted.baseShas),
    projectBlobs,
    registry: project.registry,
  };
}

/**
 * Classifica cada documento do `_base` contra a cópia do projeto e devolve o plano.
 * Lê só objetos do Git: `project.ref` em `project.repo`, nunca arquivos do checkout.
 */
export function planProject({
  base,
  project,
  filters,
  isInScope,
  threshold,
  substitutes = {},
}) {
  const universe = [...base.headTree.keys()].filter(isInScope).sort();
  const deleted = findDeleted({
    ...base,
    projectTree: project.tree,
    isInScope,
  }).sort();
  const context = buildContext({
    base,
    project,
    filters,
    threshold,
    substitutes,
    universe,
    deleted,
  });
  const present = universe
    .map((path) => classifyUniversePath(path, context))
    .map(finalize);
  const available = new Set([...project.tree.keys(), ...createdPaths(present)]);
  const removed = deleted.map((path) =>
    classifyDeleted(path, project.tree.get(path).blob, context, available),
  );
  const items = [...present, ...removed.map(finalize)];
  const registry = {
    antes: context.registry,
    depois: advanceRegistry(context.registry, items, base.sha),
  };
  const audit = analyzeReferences(items, context);
  return { items: audit.items, registry, referenciasQuebradas: audit.broken };
}
