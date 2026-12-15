import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';

async function fixture(t) {
  const app = createApp({ version: 'test-version', instance: 'test-instance' });
  app.server.listen(0, '127.0.0.1');
  await once(app.server, 'listening');
  t.after(() => new Promise(resolve => app.server.close(resolve)));
  return { ...app, get: path => fetch('http://127.0.0.1:' + app.server.address().port + path) };
}

test('metadata and health describe the running instance', async t => {
  const app = await fixture(t);
  assert.deepEqual(await (await app.get('/api/meta')).json(), { version: 'test-version', instance: 'test-instance' });
  assert.equal((await app.get('/health/ready')).status, 200);
  app.beginDrain();
  assert.equal((await app.get('/health/ready')).status, 503);
  assert.equal((await app.get('/health/live')).status, 200);
  assert.equal((await app.get('/api/reports')).status, 503);
});

test('cursor pagination is stable and filtered', async t => {
  const app = await fixture(t);
  const first = await (await app.get('/api/reports?limit=2&category=activity')).json();
  const second = await (await app.get('/api/reports?limit=2&category=activity&after=' + first.next)).json();
  assert.deepEqual(first.items.map(x => x.id), [5, 4]);
  assert.deepEqual(second.items.map(x => x.id), [2]);
  assert.equal(second.next, null);
});

test('invalid inputs and missing routes return explicit outcomes', async t => {
  const app = await fixture(t);
  for (const path of ['/api/reports?limit=0', '/api/reports?limit=51', '/api/reports?after=bad', '/api/reports?category=unknown']) {
    assert.equal((await app.get(path)).status, 400);
  }
  assert.equal((await app.get('/missing')).status, 404);
  assert.equal((await fetch('http://127.0.0.1:' + app.server.address().port + '/', { method: 'POST' })).status, 405);
});

test('browser entry point is served', async t => {
  const app = await fixture(t);
  const response = await app.get('/');
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Report service/);
});
