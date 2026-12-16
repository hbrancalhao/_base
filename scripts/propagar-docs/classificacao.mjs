import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findReferrers, mergeFile, readBlobs } from './git.mjs';
import { isProtected } from './protecao.mjs';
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
};

function entry(path, fileClass, action, extra = {}) {
  return { caminho: path, classe: fileClass, acao: action, ...extra };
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
 * Ancestral da mesclagem: a versão anterior à atual mais parecida com o projeto.
 * A versão atual só serve de ancestral quando não há outra acima do limite,
 * porque mesclar contra ela nunca traz nada novo.
 */
function chooseAncestor(path, projectBuffer, context) {
  const { versions, baseBlobs, headTree, threshold } = context;
  const headBlob = headTree.get(path).blob;
  const older = [...versions.get(path)].filter((blob) => blob !== headBlob);
  const best = pickClosestVersion(projectBuffer, older, baseBlobs);
  if (best.score >= threshold) return best;
  const head = {
    blob: headBlob,
    score: similarity(projectBuffer, baseBlobs.get(headBlob)),
  };
  if (head.score >= threshold) return head;
  return { blob: null, score: Math.max(best.score, head.score) };
}

function hasBinaryContent(...buffers) {
  return buffers.some((buffer) => buffer.includes(0));
}

function tryMerge(projectBuffer, ancestorBuffer, headBuffer) {
  if (hasBinaryContent(projectBuffer, ancestorBuffer, headBuffer)) {
    return { failure: 'arquivo binário' };
  }
  try {
    return mergeThreeWay(projectBuffer, ancestorBuffer, headBuffer);
  } catch (error) {
    return { failure: error.message };
  }
}

function conflictEntry(path, score, merged) {
  const extra = {
    detalhe: DETAIL.CONFLICT,
    semelhanca: score,
    conflitos: merged.conflicts ?? 0,
  };
  if (merged.failure) extra.motivo = merged.failure;
  return entry(path, CLASS.MODIFIED, ACTION.LIST, extra);
}

function classifyModified(path, projectBuffer, headBuffer, context) {
  const best = chooseAncestor(path, projectBuffer, context);
  const score = Number(best.score.toFixed(3));
  if (best.blob === null) {
    return entry(path, CLASS.MODIFIED, ACTION.LIST, {
      detalhe: DETAIL.DIFFERENT_ORIGIN,
      semelhanca: score,
    });
  }
  const ancestor = context.baseBlobs.get(best.blob);
  const merged = tryMerge(projectBuffer, ancestor, headBuffer);
  if (merged.failure || merged.conflicts > 0)
    return conflictEntry(path, score, merged);
  const unchanged = merged.content.equals(projectBuffer);
  const action = unchanged ? ACTION.NONE : ACTION.MERGE;
  const detail = unchanged ? DETAIL.NOTHING_NEW : DETAIL.MERGEABLE;
  return {
    ...entry(path, CLASS.MODIFIED, action, {
      detalhe: detail,
      semelhanca: score,
    }),
    content: merged.content,
  };
}

function classifyDiffering(path, projectBuffer, context) {
  const headBuffer = context.baseBlobs.get(context.headTree.get(path).blob);
  const projectDigest = normalizedDigest(projectBuffer);
  if (projectDigest === normalizedDigest(headBuffer)) {
    return entry(path, CLASS.FORMAT_ONLY, ACTION.NONE, {
      detalhe: 'equivalente ao _base atual',
    });
  }
  const sameAfterFormatting = [...context.versions.get(path)].some(
    (blob) => normalizedDigest(context.baseBlobs.get(blob)) === projectDigest,
  );
  if (sameAfterFormatting) {
    return {
      ...entry(path, CLASS.FORMAT_ONLY, ACTION.REPLACE),
      content: headBuffer,
    };
  }
  return classifyModified(path, projectBuffer, headBuffer, context);
}

function classifyPresent(path, projectBlob, context) {
  const headBlob = context.headTree.get(path).blob;
  if (projectBlob === headBlob) return entry(path, CLASS.SAME, ACTION.NONE);
  if (context.versions.get(path).has(projectBlob)) {
    const content = context.baseBlobs.get(headBlob);
    return { ...entry(path, CLASS.OLD_COPY, ACTION.REPLACE), content };
  }
  return classifyDiffering(
    path,
    context.projectBlobs.get(projectBlob),
    context,
  );
}

function classifyMissing(path, context) {
  const content = context.baseBlobs.get(context.headTree.get(path).blob);
  if (!context.filters.creates(path))
    return entry(path, CLASS.MISSING, ACTION.LIST);
  return { ...entry(path, CLASS.MISSING, ACTION.CREATE), content };
}

function classifyDeleted(path, projectBlob, context) {
  const projectBuffer = context.projectBlobs.get(projectBlob);
  const projectDigest = normalizedDigest(projectBuffer);
  const blobs = [...context.versions.get(path)];
  const identical = blobs.includes(projectBlob);
  const formatOnly = blobs.some(
    (blob) => normalizedDigest(context.baseBlobs.get(blob)) === projectDigest,
  );
  const removable = identical || formatOnly;
  const detail = removable
    ? identical
      ? 'cópia antiga'
      : 'só formatação'
    : 'alterado no projeto';
  return entry(path, CLASS.DELETED, removable ? ACTION.REMOVE : ACTION.LIST, {
    detalhe: detail,
  });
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
  const projectShas = [];
  for (const path of universe) {
    const project = projectTree.get(path);
    baseShas.push(headTree.get(path).blob);
    if (!filters.receives(path) || !project) continue;
    projectShas.push(project.blob);
    baseShas.push(...versions.get(path));
  }
  for (const path of deleted) {
    projectShas.push(projectTree.get(path).blob);
    baseShas.push(...versions.get(path));
  }
  return { baseShas, projectShas };
}

function findDeleted({ versions, headTree, projectTree, isInScope }) {
  return [...versions.keys()].filter(
    (path) => !headTree.has(path) && isInScope(path) && projectTree.has(path),
  );
}

function finalize(item) {
  if (!isProtected(item.caminho)) return item;
  if (item.acao === ACTION.NONE) return { ...item, protegido: true };
  const rest = {
    ...item,
    protegido: true,
    acao: ACTION.PROTECTED,
    acaoOriginal: item.acao,
  };
  delete rest.content;
  return { ...rest, detalhe: undefined, detalheOriginal: item.detalhe };
}

function withReferrers(items, context) {
  const removed = new Set(
    items
      .filter((item) => item.classe === CLASS.DELETED)
      .map((item) => item.caminho),
  );
  return items.map((item) => {
    if (item.classe !== CLASS.DELETED) return item;
    const name = item.caminho.split('/').pop();
    const references = findReferrers(
      context.projectRepo,
      context.projectRef,
      name,
      removed,
    );
    return { ...item, referencias: references };
  });
}

/**
 * Classifica cada documento do `_base` contra a cópia do projeto e devolve o plano.
 * Lê só objetos do Git: `projectRef` em `projectRepo`, nunca arquivos do checkout.
 */
export function planProject({ base, project, filters, isInScope, threshold }) {
  const universe = [...base.headTree.keys()].filter(isInScope).sort();
  const deleted = findDeleted({
    ...base,
    projectTree: project.tree,
    isInScope,
  }).sort();
  const wanted = listBlobsToRead({
    universe,
    ...base,
    projectTree: project.tree,
    deleted,
    filters,
  });
  const context = {
    ...base,
    filters,
    threshold,
    projectRepo: project.repo,
    projectRef: project.ref,
    baseBlobs: readBlobs(base.repo, wanted.baseShas),
    projectBlobs: readBlobs(project.repo, wanted.projectShas),
  };
  const items = [
    ...universe.map((path) =>
      classifyUniversePath(path, project.tree, context),
    ),
    ...deleted.map((path) =>
      classifyDeleted(path, project.tree.get(path).blob, context),
    ),
  ];
  return withReferrers(items.map(finalize), context);
}

function classifyUniversePath(path, projectTree, context) {
  const present = projectTree.get(path);
  if (!context.filters.receives(path)) {
    return entry(path, CLASS.OUT_OF_GROUP, ACTION.NONE, {
      presenteNoProjeto: Boolean(present),
    });
  }
  return present
    ? classifyPresent(path, present.blob, context)
    : classifyMissing(path, context);
}
