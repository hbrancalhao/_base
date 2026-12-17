import { resolve, sep } from 'node:path';

export class UnsafePathError extends Error {}

const FORBIDDEN_SEGMENTS = new Set(['', '.', '..']);
const CONTROL_CHARACTERS = /[\0\n\r]/;

/** Motivo pelo qual o caminho relativo não pode ser usado, ou `null` quando é seguro. */
export function unsafePathReason(path) {
  if (typeof path !== 'string' || path === '') return 'caminho vazio';
  if (CONTROL_CHARACTERS.test(path)) return 'nome com quebra de linha ou nulo';
  if (path.startsWith('/') || /^[A-Za-z]:[\\/]/.test(path))
    return 'caminho absoluto';
  const bad = path.split('/').find((part) => FORBIDDEN_SEGMENTS.has(part));
  return bad === undefined ? null : `segmento "${bad}" não permitido`;
}

/** Um glob só diferente de caminho por admitir `*` e `?`; os segmentos valem as mesmas regras. */
export function unsafeGlobReason(glob) {
  return unsafePathReason(glob);
}

export function assertSafePath(path, origin) {
  const reason = unsafePathReason(path);
  if (reason) {
    throw new UnsafePathError(
      `Caminho recusado (${origin}): ${JSON.stringify(path)} — ${reason}.`,
    );
  }
}

/** Caminho absoluto de `path` dentro de `root`; recusa o que escapa dele. */
export function resolveInside(root, path) {
  assertSafePath(path, 'destino');
  const base = resolve(root);
  const target = resolve(base, path);
  if (!target.startsWith(`${base}${sep}`)) {
    throw new UnsafePathError(`Caminho fora do destino: ${path}`);
  }
  return target;
}
