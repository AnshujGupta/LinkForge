import assert from 'node:assert/strict';
import test from 'node:test';

const api = process.env.TEST_API_URL || `http://localhost:${process.env.PORT || 3000}`;

test('a running API creates a working short link and records the visit', {
  skip: process.env.RUN_INTEGRATION !== '1',
  timeout: 10000
}, async () => {
  const url = 'https://example.org/linkforge/integration?source=test#details';
  const created = await fetch(new URL('/api/shorten', api), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  });
  assert.equal(created.status, 201);
  const { data } = await created.json();
  assert.equal(data.url, url);
  assert.equal(data.clicks, 0);
  assert.ok(new URL(data.shortUrl).pathname.endsWith(`/${data.code}`));

  const visit = await fetch(data.shortUrl, { redirect: 'manual' });
  assert.equal(visit.status, 302);
  assert.equal(visit.headers.get('location'), url);

  const details = await fetch(new URL(`/api/links/${data.code}`, api));
  assert.equal(details.status, 200);
  assert.deepEqual(await details.json(), { data: { ...data, clicks: 1 } });
});
