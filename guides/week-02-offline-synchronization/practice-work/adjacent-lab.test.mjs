import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeScalars } from './adjacent-lab.mjs';

test('independent edits merge', () => {
  assert.deepEqual(mergeScalars({ title: 'Draft', count: 2 }, { title: 'Summary', count: 2 }, { title: 'Draft', count: 3 }),
    { result: { title: 'Summary', count: 3 }, conflicts: [] });
});
test('divergent edits need a decision', () => {
  assert.deepEqual(mergeScalars({ title: 'Draft' }, { title: 'Summary' }, { title: 'Overview' }).conflicts, ['title']);
});
test('equal edits agree', () => {
  assert.deepEqual(mergeScalars({ n: 1 }, { n: 2 }, { n: 2 }), { result: { n: 2 }, conflicts: [] });
});

