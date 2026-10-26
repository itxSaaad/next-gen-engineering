import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openClient, openServer } from './solution.mjs';

test('a lost acknowledgment survives restart without a duplicate effect', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sync-lab-'));
  let client;
  let server;
  try {
    const clientFile = join(dir, 'client.db');
    client = openClient(clientFile);
    server = openServer(join(dir, 'server.db'));
    client.save('op-1', 'answer-1', 0, 'First draft');
    assert.deepEqual(server.apply(client.pending('op-1')), { revision: 1, duplicate: false });
    client.close();
    client = openClient(clientFile);
    assert.deepEqual(server.apply(client.pending('op-1')), { revision: 1, duplicate: true });
    client.acknowledge('op-1');
    assert.equal(client.pending('op-1'), undefined);
    client.save('op-2', 'answer-1', 0, 'Stale edit');
    assert.throws(() => server.apply(client.pending('op-2')), /Revision conflict/);
    assert.ok(client.pending('op-2'));
    assert.equal(server.count(), 1);
  } finally {
    client?.close();
    server?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('an operation ID cannot be reused for different content', () => {
  const server = openServer(':memory:');
  try {
    const operation = { id: 'op-1', answer_id: 'answer-1', base: 0, content: 'Draft A' };
    assert.deepEqual(server.apply(operation), { revision: 1, duplicate: false });
    assert.throws(() => server.apply({ ...operation, content: 'Draft B' }), /Operation ID reused/);
    assert.deepEqual(server.apply(operation), { revision: 1, duplicate: true });
    assert.equal(server.count(), 1);
  } finally {
    server.close();
  }
});
