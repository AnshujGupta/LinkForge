import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

test('the API reports a startup failure when its port is in use', async t => {
  const busy = createServer().listen(0);
  t.after(() => busy.close());
  await once(busy, 'listening');
  const entry = fileURLToPath(new URL('../src/index.js', import.meta.url));
  const port = String(busy.address().port);
  await assert.rejects(promisify(execFile)(process.execPath, [entry], {
    env: { ...process.env, PORT: port, BASE_URL: '' },
    timeout: 5000
  }), error => {
    assert.equal(error.code, 1);
    assert.match(error.stderr, /EADDRINUSE/);
    assert.doesNotMatch(error.stdout, /listening/);
    return true;
  });
});
