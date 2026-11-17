import test from 'node:test';
import assert from 'node:assert/strict';
import { ExpiringCache, TokenBucket } from './solution.mjs';

test('cache expires and invalidates entries', () => {
  let time = 0;
  const cache = new ExpiringCache({ now: () => time, ttl: 15000 });
  cache.set('workspace:1:report:2', 'summary');
  time = 14999;
  assert.equal(cache.get('workspace:1:report:2'), 'summary');
  time = 15000;
  assert.equal(cache.get('workspace:1:report:2'), undefined);
  cache.set('key', 'old');
  cache.invalidate('key');
  assert.equal(cache.get('key'), undefined);
});

test('weighted work consumes tokens and refill permits later work', () => {
  let time = 0;
  const bucket = new TokenBucket({ now: () => time, capacity: 20, refillPerSecond: 5 });
  for (let i = 0; i < 4; i++) assert.equal(bucket.spend(5), true);
  assert.equal(bucket.spend(1), false);
  time = 1000;
  assert.equal(bucket.spend(5), true);
  assert.equal(bucket.spend(1), false);
});
