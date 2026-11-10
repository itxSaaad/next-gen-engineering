import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDailyTotals } from './adjacent-lab.mjs';

test('projection stays stale until refresh', () => {
  const rows = [{ day: 'Mon', amountMinor: 100 }];
  const view = makeDailyTotals();
  view.refresh(rows);
  rows.push({ day: 'Mon', amountMinor: 50 });
  assert.equal(view.total('Mon'), 100);
  view.refresh(rows);
  assert.equal(view.total('Mon'), 150);
});

