import { deepEqual } from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const summary = fileURLToPath(new URL('./summary.mjs', import.meta.url));

function runGate(needs, allowed = '') {
  const { status, stderr } = spawnSync(process.execPath, [summary, 'gate'], {
    encoding: 'utf8',
    env: {
      CI_NEEDS: JSON.stringify(needs),
      CI_ALLOWED_FAILURES: allowed,
    },
  });
  return { status, stderr };
}

const failedWithoutTest = {
  select: { result: 'success', outputs: { test: 'true' } },
  test: { result: 'skipped' },
};

test('rejects a skipped check that the selector required', () => {
  deepEqual(runGate(failedWithoutTest), {
    status: 1,
    stderr: 'Required checks failed: test: skipped\n',
  });
});

test('accepts a skipped check outside the plan and a runner picker failure', () => {
  deepEqual(
    runGate({
      select: { result: 'success', outputs: { test: 'false' } },
      test: { result: 'skipped' },
      'pick-runner': { result: 'failure' },
    }),
    { status: 0, stderr: '' },
  );
});

test('accepts a skipped check explicitly configured as non-blocking', () => {
  deepEqual(runGate(failedWithoutTest, 'test'), { status: 0, stderr: '' });
});

test('rejects a cancelled required check', () => {
  deepEqual(runGate({ ...failedWithoutTest, test: { result: 'cancelled' } }), {
    status: 1,
    stderr: 'Required checks failed: test: cancelled\n',
  });
});
