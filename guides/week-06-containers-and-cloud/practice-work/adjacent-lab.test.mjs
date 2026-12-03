import test from 'node:test';
import assert from 'node:assert/strict';
import { findVariant } from './adjacent-lab.mjs';

test('selects the requested platform from an index fixture', () => {
  const index = { manifests: [
    { platform: { os: 'linux', architecture: 'arm64' }, digest: 'fixture-arm' },
    { platform: { os: 'linux', architecture: 'amd64' }, digest: 'fixture-x86' }
  ] };
  assert.equal(findVariant(index, 'linux', 'amd64'), 'fixture-x86');
  assert.equal(findVariant(index, 'windows', 'amd64'), null);
});

