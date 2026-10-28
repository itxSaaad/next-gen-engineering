import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateQueue } from './adjacent-lab.mjs';

test('bounded queue rejects excess and drains', () => {
  const states = simulateQueue([8, 8, 0, 0, 0], 3, 10);
  assert.deepEqual(states.at(-1), { waiting: 0, rejected: 3, completed: 13 });
});
test('invalid rates are rejected', () => assert.throws(() => simulateQueue([-1], 3, 10)));

