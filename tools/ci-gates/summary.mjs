import { appendFileSync, readFileSync } from 'node:fs';

const marker = '<!-- pr-quality-gate -->';
const results = JSON.parse(process.env.CI_NEEDS ?? '{}');
const allowedFailures = new Set(
  (process.env.CI_ALLOWED_FAILURES ?? '').split(/[\s,]+/),
);
const {
  GITHUB_API_URL,
  GITHUB_SERVER_URL,
  GITHUB_REPOSITORY,
  GITHUB_RUN_ID,
  GITHUB_TOKEN,
} = process.env;

function allowed(job) {
  return (
    job === 'pick-runner' || (job !== 'select' && allowedFailures.has(job))
  );
}

function gate() {
  const selected = results.select?.outputs ?? {};
  const failures = Object.entries(results)
    .filter(
      ([job, { result }]) =>
        !allowed(job) &&
        result !== 'success' &&
        (result !== 'skipped' || selected[job] === 'true'),
    )
    .map(([job, { result }]) => job + ': ' + result);

  if (!results.select || results.select.result === 'skipped')
    failures.push('select: not completed');
  if (failures.length > 0) {
    console.error('Required checks failed: ' + failures.join(', '));
    process.exitCode = 1;
  }
}

async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch(
    GITHUB_API_URL + '/repos/' + GITHUB_REPOSITORY + path,
    {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: 'Bearer ' + GITHUB_TOKEN,
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    },
  );
  if (!response.ok)
    throw new Error(method + ' ' + path + ' returned HTTP ' + response.status);
  return response.json();
}

async function list(path, field) {
  const all = [];
  for (let page = 1; ; page += 1) {
    const data = await api(
      path + (path.includes('?') ? '&' : '?') + 'per_page=100&page=' + page,
    );
    const entries = field ? data[field] : data;
    all.push(...entries);
    if (entries.length < 100) return all;
  }
}

const columns = [
  'Grupo',
  'Resultado',
  'Duração',
  'Runner',
  'Classificação',
  'Log',
];
const labels = {
  success: 'Sucesso',
  skipped: 'Pulado',
  failure: 'Falhou',
  cancelled: 'Cancelado',
  timed_out: 'Tempo esgotado',
  action_required: 'Ação necessária',
  startup_failure: 'Falha ao iniciar',
};
const setupStep =
  /^(?:set up job|initialize containers|start (?:postgres|mariadb|redis|local email sink)|(?:run )?actions\/(?:checkout|setup-node)@|(?:run )?(?:pnpm\/action-setup|oven-sh\/setup-bun)@)/i;

function classification(id, result, job) {
  if (result === 'success' || result === 'skipped') return '—';
  if (id === 'pick-runner')
    return 'Infraestrutura / billing (seleção com fallback)';
  if (allowed(id)) return 'Não bloqueante';
  if (
    !job?.runner_name ||
    ['startup_failure', 'action_required', 'cancelled'].includes(result)
  ) {
    return 'Infraestrutura / billing';
  }
  if (
    result === 'timed_out' ||
    job.steps?.some(
      (step) => step.conclusion === 'failure' && setupStep.test(step.name),
    )
  ) {
    return 'Ambiente do runner';
  }
  return 'Código ou check de aplicação';
}

function duration(job) {
  if (!job?.runner_name || !job.started_at || !job.completed_at) return '—';
  const seconds = Math.max(
    0,
    Math.round(
      (Date.parse(job.completed_at) - Date.parse(job.started_at)) / 1000,
    ),
  );
  return Math.floor(seconds / 60) + 'm ' + (seconds % 60) + 's';
}

function runner(job) {
  if (!job?.runner_name) return '—';
  if (job.labels?.some((label) => label.toLowerCase() === 'ci-pc')) return 'PC';
  if (job.labels?.some((label) => label.toLowerCase() === 'self-hosted'))
    return 'Self-hosted';
  return 'GitHub';
}

function cell(value) {
  return String(value)
    .replace(/[\r\n]+/g, ' ')
    .replace(
      /[|<>]/g,
      (char) => ({ '|': '&#124;', '<': '&lt;', '>': '&gt;' })[char],
    );
}

function row(id, result, job, runUrl) {
  const url = Number.isSafeInteger(job?.id)
    ? runUrl + '/job/' + job.id
    : runUrl;
  const name = job?.name ?? id;
  return (
    '| ' +
    [
      name,
      labels[result] ?? result,
      duration(job),
      runner(job),
      classification(id, result, job),
    ]
      .map(cell)
      .concat('[Abrir](' + url + ')')
      .join(' | ') +
    ' |'
  );
}

function matches(name, job) {
  return (
    job.name === name ||
    job.name.startsWith(name + ' (') ||
    job.name.startsWith(name + ' / ')
  );
}

function markdown(jobs) {
  const names = JSON.parse(process.env.CI_JOB_NAMES ?? '{}');
  const runUrl =
    GITHUB_SERVER_URL +
    '/' +
    GITHUB_REPOSITORY +
    '/actions/runs/' +
    GITHUB_RUN_ID;
  const rows = Object.entries(results).flatMap(([id, { result }]) => {
    const matching = jobs.filter((job) => matches(names[id] ?? id, job));
    if (!matching.length) return [row(id, result, undefined, runUrl)];
    return matching.map((job) =>
      row(id, job.conclusion ?? result, job, runUrl),
    );
  });
  return [
    marker,
    '<!-- pr-quality-gate-run ' +
      GITHUB_RUN_ID +
      ' ' +
      process.env.GITHUB_RUN_ATTEMPT +
      ' -->',
    '### PR Quality Gate',
    '',
    'Veredito **' +
      (labels[results.gate?.result] ?? 'Indisponível') +
      '** · [Execução](' +
      runUrl +
      ')',
    '',
    '| ' + columns.join(' | ') + ' |',
    '| ' + columns.map(() => '---').join(' | ') + ' |',
    ...rows,
    '',
  ].join('\n');
}

async function comment(body) {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const pr = event.pull_request;
  if (!pr || pr.head.repo?.full_name !== GITHUB_REPOSITORY) return;
  const current = await api('/pulls/' + pr.number);
  if (current.state !== 'open' || current.head.sha !== pr.head.sha) return;

  const path = '/issues/' + pr.number + '/comments';
  const comments = await list(path);
  const previous = comments.find(
    ({ body, user }) =>
      body?.startsWith(marker) && user?.login === 'github-actions[bot]',
  );
  const newer = previous?.body.match(
    /<!-- pr-quality-gate-run (\d+) (\d+) -->/,
  );
  if (
    newer &&
    (Number(newer[1]) > Number(GITHUB_RUN_ID) ||
      (newer[1] === GITHUB_RUN_ID &&
        Number(newer[2]) > Number(process.env.GITHUB_RUN_ATTEMPT)))
  )
    return;
  if (previous?.body === body) return;
  await api(previous ? '/issues/comments/' + previous.id : path, {
    method: previous ? 'PATCH' : 'POST',
    body: { body },
  });
}

async function summary() {
  let jobs = [];
  if (GITHUB_TOKEN) {
    try {
      jobs = await list(
        '/actions/runs/' + GITHUB_RUN_ID + '/jobs?filter=latest',
        'jobs',
      );
    } catch (error) {
      console.warn('::warning::Unable to get job metadata: ' + error.message);
    }
  }
  const body = markdown(jobs);
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, body);
  if (process.env.CI_CAN_COMMENT === 'true') {
    try {
      await comment(body);
    } catch (error) {
      console.warn('::warning::Unable to update PR comment: ' + error.message);
    }
  }
}

if (process.argv[2] === 'gate') gate();
else if (process.argv[2] === 'summary') await summary();
else throw new Error('Usage: node tools/ci-gates/summary.mjs gate|summary');
