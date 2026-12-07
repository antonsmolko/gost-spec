import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const referencePath = process.env.GOST_STORE_BOUNDARIES_REFERENCE ?? join(root, 'store-boundaries.md');

test('complete config block equals the evaluated consumer', async () => {
  const reference = await readFile(referencePath, 'utf8');
  const block = reference.match(/```js\n\/\/ eslint\.config\.mjs\n([\s\S]*?)```/);
  assert.ok(block, 'Missing complete eslint.config.mjs listing');
  assert.equal(block[1], await readFile(join(root, 'eslint.config.mjs'), 'utf8'));
});

test('complete tsconfig block equals the evaluated consumer', async () => {
  const reference = await readFile(referencePath, 'utf8');
  const block = reference.match(/```json\n([\s\S]*?)```/);
  assert.ok(block, 'Missing complete tsconfig.json listing');
  assert.deepEqual(JSON.parse(block[1]), JSON.parse(await readFile(join(root, 'tsconfig.json'), 'utf8')));
});

test('consumer uses exact published GOST artifacts, not workspace links', async () => {
  for (const [name, version] of [
    ['@gost-kit/common', '0.8.0'],
    ['@gost-kit/svelte', '0.3.4'],
    ['@gost-kit/eslint-config', '0.6.0'],
    ['@gost-kit/eslint-config-svelte', '0.6.0'],
  ]) {
    // Direct npm dependencies: manifest location does not depend on export depth.
    const path = join(root, 'node_modules', name, 'package.json');
    const metadata = JSON.parse(await readFile(path, 'utf8'));
    assert.equal(metadata.name, name);
    assert.equal(metadata.version, version);
    const lock = JSON.parse(await readFile(join(root, 'package-lock.json'), 'utf8'));
    const artifact = lock.packages[`node_modules/${name}`];
    assert.equal(artifact.version, version);
    assert.ok(artifact.resolved.startsWith('https://registry.npmjs.org/'));
    assert.ok(artifact.integrity.startsWith('sha512-'));
    assert.equal(artifact.link, undefined);
  }
});
