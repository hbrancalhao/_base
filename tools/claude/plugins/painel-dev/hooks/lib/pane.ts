import type { PanelSize } from '../../types/index';

export const FULL_ROWS = 500;
export const FULL_COLUMNS_PERCENT = 45;
export const MIN_PANE_COLUMNS = 24;

export type PaneRequest = { columns?: number; rows?: number };

export type PanePlacement = 'dock' | 'inline';

const RESIZE_KEYS: Record<PanePlacement, string> = {
  dock: 'ctrl+x ← alarga · ctrl+x → estreita',
  inline: 'ctrl+x ↑ aumenta · ctrl+x ↓ diminui',
};
const GROW_KEY: Record<PanePlacement, string> = {
  dock: 'ctrl+x ←',
  inline: 'ctrl+x ↑',
};

export const FULL_REPLY =
  'Painel em tamanho cheio (pedido ao engine). Se o tamanho não mudar, vale o que você já definiu: ajuste com ctrl+x ← (inline: ctrl+x ↑).';

/**
 * Keys that resize the panel in the engine, shown in the header because the
 * plugin cannot resize it itself.
 */
export function resizeHint(placement: PanePlacement): string {
  return `${RESIZE_KEYS[placement]} (painel em foco)`;
}

/**
 * Note shown while the full size is requested: the engine may keep the size
 * the person already set.
 */
export function fullNote(placement: PanePlacement): string {
  return `pedido ao engine; se o tamanho não mudar, vale o que você já definiu: ajuste com ${GROW_KEY[placement]}`;
}

/**
 * Size asked of the engine for the panel. `normal` asks nothing. `full` asks
 * more rows than any terminal has, so inline the panel takes every row the
 * layout spares, and, when the window width is known, the dock's 45% ceiling
 * of columns, never under 24. The engine decides what is granted.
 */
export function paneRequest(
  size: PanelSize,
  viewportColumns: number | null,
): PaneRequest {
  if (size === 'normal') return {};
  if (viewportColumns === null) return { rows: FULL_ROWS };
  const share = Math.floor((viewportColumns * FULL_COLUMNS_PERCENT) / 100);
  return { columns: Math.max(MIN_PANE_COLUMNS, share), rows: FULL_ROWS };
}
