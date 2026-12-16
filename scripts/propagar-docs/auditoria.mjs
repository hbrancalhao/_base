import { grepFileNames, listAllPaths, readFileAt } from './git.mjs';
import { findBrokenReferences, findReferrers } from './referencias.mjs';

function decode(buffer) {
  return buffer.includes(0) ? null : buffer.toString('utf8');
}

function readProjectTexts(context) {
  const files = new Map();
  for (const [path, { blob }] of context.projectTree) {
    const text = decode(context.projectBlobs.get(blob));
    if (text !== null) files.set(path, text);
  }
  return files;
}

function applyItems(files, items) {
  const result = new Map(files);
  for (const item of items) {
    if (item.acao === 'remover') result.delete(item.caminho);
    else if (
      item.content &&
      ['trocar', 'mesclar', 'criar'].includes(item.acao)
    ) {
      const text = decode(item.content);
      if (text !== null) result.set(item.caminho, text);
    }
  }
  return result;
}

function pathsAfterPlan(paths, items) {
  const result = new Set(paths);
  for (const item of items) {
    if (item.acao === 'remover') result.delete(item.caminho);
    if (item.acao === 'criar') result.add(item.caminho);
  }
  return result;
}

function outsideFiles(context, name, known) {
  const extra = new Map();
  for (const path of grepFileNames(
    context.projectRepo,
    context.projectRef,
    name,
  )) {
    if (known.has(path)) continue;
    const text = decode(
      readFileAt(context.projectRepo, context.projectRef, path),
    );
    if (text !== null) extra.set(path, text);
  }
  return extra;
}

function attachReferrers(items, post, paths, context) {
  return items.map((item) => {
    if (item.classe !== 'apagado') return item;
    const name = item.caminho.split('/').pop();
    const files = new Map([...post, ...outsideFiles(context, name, post)]);
    const allPaths = new Set([...paths, ...[...post.keys()]]);
    const referrers = findReferrers({
      removed: item.caminho,
      files,
      allPaths,
      ignored: new Set(),
    });
    return { ...item, referencias: referrers };
  });
}

function describeBroken(post, pre, existing, basePaths) {
  return [...post.values()]
    .map((reference) => ({
      ...reference,
      existeNoBase: basePaths.has(reference.destino),
      introduzidaPeloPlano: !pre.has(
        `${reference.origem} -> ${reference.destino}`,
      ),
    }))
    .sort((a, b) =>
      `${a.origem}${a.destino}`.localeCompare(`${b.origem}${b.destino}`),
    );
}

/** Anexa quem ainda cita cada documento apagado e lista as referências que ficam sem destino depois do plano. */
export function analyzeReferences(items, context) {
  const before = readProjectTexts(context);
  const after = applyItems(before, items);
  const pathsBefore = listAllPaths(context.projectRepo, context.projectRef);
  const pathsAfter = pathsAfterPlan(pathsBefore, items);
  const basePaths = listAllPaths(context.repo, context.sha);
  const brokenBefore = findBrokenReferences({
    files: before,
    existing: pathsBefore,
  });
  const brokenAfter = findBrokenReferences({
    files: after,
    existing: pathsAfter,
  });
  return {
    items: attachReferrers(items, after, pathsBefore, context),
    broken: describeBroken(brokenAfter, brokenBefore, pathsAfter, basePaths),
  };
}
