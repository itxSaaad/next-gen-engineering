import test from 'node:test';
import assert from 'node:assert/strict';
import { nextState } from './adjacent-lab.mjs';

test('failed shipment releases a reservation', () => {
  let state = nextState('new', 'reserved');
  state = nextState(state, 'shipmentFailed');
  assert.equal(nextState(state, 'released'), 'failed');
});
test('unknown shipment needs reconciliation', () => {
  assert.equal(nextState('reserved', 'shipmentUnknown'), 'review');
  assert.throws(() => nextState('completed', 'released'));
});

