import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateTotal, thresholdDiscount, createCheckout } from './solution.mjs';

const line = unitPrice => [{ currency: 'USD', quantity: 1, unitPrice }];

test('discount boundary and invalid lines', () => {
  assert.equal(calculateTotal(line(9999), 'USD', thresholdDiscount).total, 9999);
  assert.equal(calculateTotal(line(10000), 'USD', thresholdDiscount).total, 9500);
  assert.throws(() => calculateTotal(line(-1), 'USD', thresholdDiscount));
  assert.throws(() => calculateTotal(line(100), 'EUR', thresholdDiscount));
});

test('checkout persists the calculated result and propagates storage failure', async () => {
  let saved;
  const checkout = createCheckout({
    discountPolicy: thresholdDiscount,
    repository: { async save(order) { saved = order; return 'order-1'; } }
  });
  const result = await checkout(line(10000), 'USD');
  assert.equal(result.id, 'order-1');
  assert.equal(saved.total, 9500);
  const failing = createCheckout({
    discountPolicy: thresholdDiscount,
    repository: { async save() { throw new Error('Storage unavailable'); } }
  });
  await assert.rejects(failing(line(100), 'USD'), /Storage unavailable/);
});
