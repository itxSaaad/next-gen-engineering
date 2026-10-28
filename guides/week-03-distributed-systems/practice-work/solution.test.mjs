import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateQueue, percentile } from './solution.mjs';

test('backlog grows during a burst and drains afterward', () => {
  const burst = simulateQueue({ arrivals: 55, capacity: 40, seconds: 600 });
  assert.equal(burst.backlog, 9000);
  const recovery = simulateQueue({ initial: burst.backlog, arrivals: 25, capacity: 40, seconds: 600 });
  assert.equal(recovery.backlog, 0);
  assert.equal(recovery.history[598].backlog, 15);
});

test('tail latency can change while median stays the same', () => {
  const baseline = Array(100).fill(100);
  const slow = [...Array(90).fill(100), ...Array(10).fill(1000)];
  assert.equal(percentile(baseline, 50), percentile(slow, 50));
  assert.equal(percentile(baseline, 99), 100);
  assert.equal(percentile(slow, 99), 1000);
});
