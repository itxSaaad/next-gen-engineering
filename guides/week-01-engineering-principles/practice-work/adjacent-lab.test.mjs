import test from 'node:test';
import assert from 'node:assert/strict';
import { makeReporting } from './adjacent-lab.mjs';

test('reporting uses the billing summary contract', () => {
  const reporting = makeReporting(id => id === 7 ? { totalMinor: 1200, currency: 'USD' } : null);
  assert.deepEqual(reporting.report(7), { invoiceId: 7, totalMinor: 1200, currency: 'USD' });
  assert.equal(reporting.report(8), null);
});

