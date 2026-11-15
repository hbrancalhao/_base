import { expect, test } from 'claude-code/testing';
import type { TestBody } from 'claude-code/testing';

type On = Parameters<TestBody>[1];

type Git = {
  conflicts?: string;
  behind?: string;
  upstream?: string;
  isRepo?: boolean;
};

const BAND = {
  plugin: 'painel-dev',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const;

const TURN = {
  answer: '',
  durationMs: 1,
  isAborted: false,
  turnId: 't1',
  reason: 'end_turn',
  text: '',
} as const;

async function settle(): Promise<void> {
  for (let i = 0; i < 50; i += 1) await Promise.resolve();
}

const MEASURE = { rateLimits: [], changed: ['context'] } as const;

function ran(exitCode: number, stdout: string) {
  return {
    value: {
      exitCode,
      stdout,
      stderr: '',
      isStdoutTruncated: false,
      isStderrTruncated: false,
    },
  };
}

function world(on: On, git: Git): string[][] {
  const calls: string[][] = [];
  on('process.run', (_, e) => {
    calls.push([...e.argv]);
    const args = e.argv.join(' ');
    if (git.isRepo === false) return ran(128, '');
    if (args.includes('diff-filter=U')) return ran(0, git.conflicts ?? '');
    if (args.includes('rev-list')) return ran(0, git.behind ?? '0');
    return ran(git.upstream ? 0 : 128, git.upstream ?? '');
  });
  on('turn.complete', () => ({ text: '' }));
  on('session.measure', (_, e) => ({ changed: e.changed }));
  on('session.end', () => ({ sessionId: 's1' }));
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e);
    return <Text>engine</Text>;
  });
  return calls;
}

test('sem alerta, a faixa fica com o engine', async ($, on) => {
  world(on, { upstream: 'origin/main' });
  await $.turn.complete(TURN as never);
  await settle();
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface });
    expect((await ui.find({ type: 'Text' }))?.text).toBe('engine');
    await ui.unmount();
  }
});

test('conflito e branch atrás aparecem, e o botão preenche o git pull', async ($, on) => {
  world(on, {
    conflicts: 'a.ts\nb.ts\n',
    behind: '3',
    upstream: 'origin/main',
  });
  const fills: string[] = [];
  on('prompt.fill', (_, e) => {
    fills.push(e.text);
    return { isFilled: true };
  });
  await $.turn.complete(TURN as never);
  await settle();
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface });
    expect((await ui.find({ type: 'Text', text: /conflito/ }))?.text).toBe(
      '✖ 2 arquivos em conflito ',
    );
    expect((await ui.find({ type: 'Text', text: /atrás/ }))?.text).toBe(
      '↓ 3 commits atrás de origin/main ',
    );
    await ui.press({ key: 'fill-behind' });
    await ui.unmount();
  }
  expect(fills).toEqual(['! git pull --ff-only', '! git pull --ff-only']);
});

test('contexto alto aparece, ocultar some e volta quando o número muda', async ($, on) => {
  world(on, { isRepo: false });
  await $.session.measure({
    ...MEASURE,
    context: { window: 200000, percent: 88 },
  } as never);
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' });
  expect((await ui.find({ type: 'Text', text: /contexto/ }))?.text).toBe(
    '◔ contexto em 88% ',
  );
  await ui.press({ key: 'dismiss' });
  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine');
  await $.session.measure({
    ...MEASURE,
    context: { window: 200000, percent: 92 },
  } as never);
  expect((await ui.find({ type: 'Text', text: /contexto/ }))?.text).toBe(
    '◔ contexto em 92% ',
  );
  await ui.unmount();
});

test('limite do plano alto mostra a janela mais cheia', async ($, on) => {
  world(on, { isRepo: false });
  const rateLimits = [
    { kind: 'semanal', percentUsed: 40 },
    { kind: '5h', percentUsed: 95 },
  ];
  await $.session.measure({
    ...MEASURE,
    rateLimits,
    context: { window: 200000 },
  } as never);
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' });
  expect((await ui.find({ type: 'Text', text: /limite/ }))?.text).toBe(
    '◕ limite 5h em 95% ',
  );
  await ui.unmount();
});

test('fora de repositório git não há alerta de git', async ($, on) => {
  world(on, { isRepo: false });
  await $.turn.complete(TURN as never);
  await settle();
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' });
  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine');
  await ui.unmount();
});

test('depois do fim da sessão, nenhum git é disparado', async ($, on) => {
  const calls = world(on, { upstream: 'origin/main' });
  await $.session.end({ reason: 'prompt_input_exit' } as never);
  await $.turn.complete(TURN as never);
  await settle();
  expect(calls).toEqual([]);
});

test('o git nunca vai à rede', async ($, on) => {
  const calls = world(on, { upstream: 'origin/main' });
  await $.turn.complete(TURN as never);
  await settle();
  expect(calls.length).toBe(3);
  expect(
    calls.some((argv) => argv.includes('fetch') || argv.includes('pull')),
  ).toBe(false);
});
