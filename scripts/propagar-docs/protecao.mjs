const TASK_TEMPLATE = /^\.agent\/Tasks\/TEMPLATE_[^/]+\.md$/;

const ALWAYS_PROTECTED = [
  /(^|\/)project_profile\.md$/,
  /^\.agent\/propagacao\.json$/,
  /(^|\/)MODELS\.md$/,
  /^\.agent\/System\/model_hierarchy\.md$/,
  /^\.agent\/Plans\//,
  /^\.agent\/System\/bots\//,
  /(^|\/)AGENTS\.md$/,
  /(^|\/)\.mcp\.json$/,
  /(^|\/)\.codex\/config\.toml$/,
  /(^|\/)settings[^/]*\.json$/,
  /(^|\/)(adrs?|decisions)\//i,
  /(^|\/)adr[-_ ]?\d[^/]*$/i,
];

export class ProtectedPathError extends Error {}

/**
 * Caminhos que o script nunca cria, troca, mescla nem remove.
 * Fica no código para que um erro de configuração não os exponha.
 */
export function isProtected(path) {
  if (path.startsWith('.agent/Tasks/')) return !TASK_TEMPLATE.test(path);
  return ALWAYS_PROTECTED.some((pattern) => pattern.test(path));
}

export function assertWritable(path) {
  if (isProtected(path))
    throw new ProtectedPathError(`Caminho protegido: ${path}`);
}
