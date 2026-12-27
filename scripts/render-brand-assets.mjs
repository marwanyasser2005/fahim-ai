import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const root = new URL('../public/', import.meta.url);
const assets = [
  ['rassikhli.png', 512, 512],
  ['rassikhli-mask.png', 512, 512],
  ['rassikhli-social.png', 1200, 630],
];
for (const [name, width, height] of assets) {
  const file = await readFile(new URL('brand/' + name, root));
  assert.equal(file.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', name);
  assert.equal(file.readUInt32BE(16), width, name);
  assert.equal(file.readUInt32BE(20), height, name);
}
const icon = await readFile(new URL('brand/rassikhli.png', root), 'base64');
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="رسّخلي"><image width="512" height="512" href="data:image/png;base64,' + icon + '"/></svg>\n';
await writeFile(new URL('favicon.svg', root), svg);
console.log('Verified Rassikhli artwork and generated the standalone favicon.');
