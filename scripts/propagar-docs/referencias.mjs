import { posix } from 'node:path';

const ROOTED =
  /(?<![\w./@-])(\.(?:agent|claude|ruler|github)\/[\w@./-]*\w\.[A-Za-z]{1,5})(?![\w/*<{-])/g;
const LINK = /\]\(\s*<?([^)\s>#]+)(?:#[^)\s]*)?>?[^)]*\)/g;
const BARE = /(?<![\w./@-])([\w@-][\w@.-]*\.md)(?![\w/*<{-])/g;
const SCHEME = /^[A-Za-z][A-Za-z0-9+.-]*:/;
const SKIPPED_SOURCES = /^\.agent\/(?:Tasks\/(?!TEMPLATE_)|Plans\/)/;

function rootedTargets(text) {
  return [...text.matchAll(ROOTED)].map((match) => match[1]);
}

function linkTargets(origin, text) {
  const targets = [];
  for (const match of text.matchAll(LINK)) {
    const link = match[1];
    if (SCHEME.test(link) || link.startsWith('#')) continue;
    const base = link.startsWith('/')
      ? link.slice(1)
      : posix.join(posix.dirname(origin), link);
    targets.push(posix.normalize(base));
  }
  return targets;
}

function bareNames(text) {
  return [...text.matchAll(BARE)].map((match) => match[1]);
}

/** Caminhos que o texto de `origin` cita de forma que dê para verificar (raiz do repositório ou link relativo). */
export function extractTargets(origin, text) {
  return new Set([...rootedTargets(text), ...linkTargets(origin, text)]);
}

export function isScannedSource(origin) {
  return !SKIPPED_SOURCES.test(origin);
}

/**
 * Quem ainda aponta para `removed`: caminho completo, link relativo ou nome solto quando
 * nenhum outro arquivo do projeto tem o mesmo nome.
 */
export function findReferrers({ removed, files, allPaths, ignored }) {
  const name = posix.basename(removed);
  const sameName = [...allPaths].filter(
    (path) => posix.basename(path) === name && path !== removed,
  );
  const referrers = [];
  for (const [origin, text] of files) {
    if (origin === removed || ignored.has(origin) || !text.includes(name))
      continue;
    const exact = extractTargets(origin, text).has(removed);
    const relative =
      bareNames(text).includes(name) &&
      posix.join(posix.dirname(origin), name) === removed;
    const unique = bareNames(text).includes(name) && sameName.length === 0;
    if (exact || relative || unique) referrers.push(origin);
  }
  return referrers.sort();
}

/** Referências verificáveis cujo destino não existe em `existing`; chave `origem -> destino`. */
export function findBrokenReferences({ files, existing }) {
  const broken = new Map();
  for (const [origin, text] of files) {
    if (!isScannedSource(origin)) continue;
    for (const target of extractTargets(origin, text)) {
      if (!existing.has(target))
        broken.set(`${origin} -> ${target}`, {
          origem: origin,
          destino: target,
        });
    }
  }
  return broken;
}
