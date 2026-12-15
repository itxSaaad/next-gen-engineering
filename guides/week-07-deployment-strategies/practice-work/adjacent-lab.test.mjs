import test from 'node:test';
import assert from 'node:assert/strict';
import { canaryDecision } from './adjacent-lab.mjs';

test('requires enough observations before promotion', () => {
  assert.equal(canaryDecision({ samples: 5, errors: 0, minimum: 100, maxErrorRate: 0.01 }), 'pause');
  assert.equal(canaryDecision({ samples: 200, errors: 4, minimum: 100, maxErrorRate: 0.01 }), 'rollback');
  assert.equal(canaryDecision({ samples: 200, errors: 1, minimum: 100, maxErrorRate: 0.01 }), 'promote');
});
test('rejects inconsistent measurements', () =>
  assert.throws(() => canaryDecision({ samples: 2, errors: 3, minimum: 1, maxErrorRate: 0.1 })));

