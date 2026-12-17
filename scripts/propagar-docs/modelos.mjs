const MODEL_NAME = /\b(?:opus|sonnet|haiku|fable|gpt-[\w.-]+)\b/i;
const TABLE_ROW = /^\s*\|.*\|\s*$/;

export const MODEL_TABLE_FAILURE = 'tabela de modelos';

function normalizeRow(line) {
  return line
    .trim()
    .split('|')
    .map((cell) => cell.trim().replace(/\s+/g, ' '))
    .join('|');
}

/** Linhas de tabela Markdown que citam modelo, sem espaço nem alinhamento, em ordem estável. */
export function modelRows(buffer) {
  return buffer
    .toString('utf8')
    .split(/\r?\n/)
    .filter((line) => TABLE_ROW.test(line) && MODEL_NAME.test(line))
    .map(normalizeRow)
    .sort();
}

/** Verdadeiro quando a troca alteraria, incluiria ou removeria uma linha de tabela de modelos. */
export function changesModelTable(projectBuffer, newBuffer) {
  const before = modelRows(projectBuffer);
  const after = modelRows(newBuffer);
  return (
    before.length !== after.length || before.some((row, i) => row !== after[i])
  );
}
