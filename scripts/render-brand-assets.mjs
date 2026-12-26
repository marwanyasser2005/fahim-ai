import { readFile, writeFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';

// Shape-only assets. The ones that contain Arabic type (logo, social card, stamps)
// need the web fonts and are rendered by scripts/render-brand-type.mjs.
const assets = [
  ['takhta-icon.svg', 'takhta-icon-512.png', 512],
  ['takhta-icon.svg', 'takhta-icon-192.png', 192],
  ['takhta-maskable.svg', 'takhta-maskable-512.png', 512],
];

for (const [source, output, width] of assets) {
  const svg = await readFile(new URL(`../public/brand/${source}`, import.meta.url), 'utf8');
  await writeFile(new URL(`../public/brand/${output}`, import.meta.url), new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng());
}
console.log(`Rendered ${assets.length} Takhta brand assets.`);
