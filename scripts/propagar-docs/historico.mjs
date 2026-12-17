import { gitText, readTree } from './git.mjs';

function addVersions(versions, tree, isInScope) {
  for (const [path, { blob }] of tree) {
    if (!isInScope(path)) continue;
    if (!versions.has(path)) versions.set(path, new Set());
    versions.get(path).add(blob);
  }
}

/**
 * Indexa todas as versões que cada caminho do escopo já teve no histórico do `_base`
 * (commits alcançáveis de `ref`, do mais novo ao mais antigo). Os caminhos que não
 * estão mais na árvore de `ref` são os apagados.
 */
export function indexHistory({ repo, ref, roots, isInScope }) {
  const versions = new Map();
  const listing = gitText(repo, [
    'rev-list',
    '--full-history',
    ref,
    '--',
    ...roots,
  ]);
  for (const commit of listing.split('\n').filter(Boolean)) {
    addVersions(versions, readTree(repo, commit, roots), isInScope);
  }
  const headTree = readTree(repo, ref, roots);
  addVersions(versions, headTree, isInScope);
  return { headTree, versions };
}
