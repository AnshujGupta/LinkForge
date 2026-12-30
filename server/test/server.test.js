import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/server.js';

const baseUrl = 'https://go.example.org';
const url = 'https://example.org/guide?lang=en&part=2#intro';

async function startApi(t) {
  const server = createApp({ baseUrl: baseUrl + '/' }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  }));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const request = (path, options) => fetch(origin + path, { redirect: 'manual', ...options });
  const shorten = body => request('/api/shorten', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return { request, shorten };
}

async function expectError(response, status) {
  assert.equal(response.status, status);
  const body = await response.json();
  assert.deepEqual(Object.keys(body), ['error']);
  assert.match(body.error, /\S/);
}

test('the public base URL must use HTTP(S) without credentials, query or fragment', () => {
  for (const value of ['ftp://example.org', 'https://user@example.org', baseUrl + '?a', baseUrl + '#b']) {
    assert.throws(() => createApp({ baseUrl: value }), /BASE_URL/);
  }
});

test('health check succeeds and a new app has no links', async t => {
  const { request } = await startApi(t);
  const response = await request('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { data: { status: 'ok' } });
  assert.deepEqual(await (await request('/api/links')).json(), { data: [] });
});

test('shortening a URL twice creates distinct links and lists the newest first', async t => {
  const { request, shorten } = await startApi(t);
  const links = [];
  for (let i = 0; i < 2; i++) {
    const response = await shorten({ url: '  HTTP://EXAMPLE.ORG  ' });
    assert.equal(response.status, 201);
    const { data } = await response.json();
    assert.match(data.code, /^[a-zA-Z0-9]{7}$/);
    assert.deepEqual(data, {
      code: data.code,
      url: 'http://example.org/',
      shortUrl: `${baseUrl}/${data.code}`,
      clicks: 0,
      createdAt: new Date(data.createdAt).toISOString()
    });
    links.unshift(data);
  }
  assert.notEqual(links[0].code, links[1].code);
  const response = await request('/api/links');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { data: links });
});

test('aliases are case-sensitive and a duplicate cannot replace the first destination', async t => {
  const { request, shorten } = await startApi(t);
  const alias = 'My_guide-1';
  const response = await shorten({ url, alias });
  assert.equal(response.status, 201);
  const { data } = await response.json();
  assert.equal(data.code, alias);
  assert.equal(data.shortUrl, `${baseUrl}/${alias}`);
  await expectError(await shorten({ url: 'https://example.com/', alias }), 409);
  assert.equal((await shorten({ url, alias: alias.toLowerCase() })).status, 201);
  const redirect = await request(`/${alias}`);
  assert.equal(redirect.headers.get('location'), url);
});

test('only GET redirects increment the click count and preserve the full URL', async t => {
  const { request, shorten } = await startApi(t);
  const { data } = await (await shorten({ url, alias: 'abc' })).json();
  const head = await request('/abc', { method: 'HEAD' });
  assert.equal(head.status, 302);
  assert.equal(head.headers.get('location'), url);
  for (let clicks = 0; clicks < 2; clicks++) {
    const details = await request('/api/links/abc');
    assert.equal(details.status, 200);
    assert.deepEqual(await details.json(), { data: { ...data, clicks } });
    const redirect = await request('/abc');
    assert.equal(redirect.status, 302);
    assert.match(redirect.headers.get('cache-control'), /no-store/);
    assert.equal(redirect.headers.get('location'), url);
  }
  const list = await request('/api/links');
  assert.deepEqual(await list.json(), { data: [{ ...data, clicks: 2 }] });
});

test('invalid destinations and malformed JSON return errors without creating links', async t => {
  const { request, shorten } = await startApi(t);
  for (const invalid of [
    undefined, null, 123, [url], {}, '', '   ', 'example.org', '/relative',
    'https://', 'ftp://example.org/', 'javascript:alert(1)', 'https://user:pass@example.org/',
    'https://example.org/foo\nbar', 'https:///missing-host'
  ]) {
    await expectError(await shorten({ url: invalid }), 400);
  }
  await expectError(await request('/api/shorten', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"url":'
  }), 400);
  await expectError(await shorten({ url: url + 'a'.repeat(100 * 1024) }), 413);
  assert.deepEqual(await (await request('/api/links')).json(), { data: [] });
});

test('alias length, character set and reserved names are enforced', async t => {
  const { shorten } = await startApi(t);
  for (const alias of [null, 123, '', 'ab', 'a'.repeat(33), 'a/b', 'a b', 'a.b', 'API', 'Health']) {
    await expectError(await shorten({ url, alias }), 400);
  }
  for (const alias of ['abc', 'A'.repeat(32)]) {
    assert.equal((await shorten({ url, alias })).status, 201);
  }
});

test('missing codes and unknown routes return JSON errors', async t => {
  const { request } = await startApi(t);
  for (const path of ['/unknown', '/api/links/unknown', '/api/missing', '/missing/path']) {
    await expectError(await request(path), 404);
  }
});
