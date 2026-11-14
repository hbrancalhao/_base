/**
 * Horizontal meter: filled blocks then empty ones, `width` columns wide.
 * @param ratio - 0..1; values outside are clamped
 * @param width - number of columns
 */
export function meter(ratio: number, width: number): string {
  const clamped = Math.min(1, Math.max(0, ratio));
  const filled = Math.round(width * clamped);
  return `${'█'.repeat(filled)}${'░'.repeat(width - filled)}`;
}
