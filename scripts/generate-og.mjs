/**
 * Generates the default social sharing image (public/og-default.png).
 * Run with `npm run og` after changing the tagline or brand colours.
 * Uses the logo badge produced by `npm run logo`.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../public/og-default.png', import.meta.url));

const nodes = [
  [820, 120, 7],
  [940, 80, 5],
  [1060, 150, 9],
  [1140, 90, 5],
  [880, 260, 8],
  [1010, 290, 5],
  [1120, 320, 10],
  [840, 410, 5],
  [960, 440, 9],
  [1080, 470, 5],
  [900, 550, 6],
  [1040, 570, 7],
  [1150, 540, 5],
];
const edges = [
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 4],
  [4, 5],
  [5, 2],
  [5, 6],
  [6, 3],
  [4, 7],
  [7, 8],
  [8, 5],
  [8, 9],
  [9, 6],
  [8, 10],
  [10, 11],
  [11, 9],
  [11, 12],
  [12, 6],
];
const bright = new Set([2, 6, 8]);

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="85%" cy="100%" r="70%">
      <stop offset="0" stop-color="#1437c8" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#050f2e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#050f2e"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g stroke="#22f0a8" stroke-opacity="0.3" stroke-width="1.5">
    ${edges.map(([a, b]) => `<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}"/>`).join('')}
  </g>
  ${nodes
    .map(([x, y, r], i) =>
      bright.has(i)
        ? `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="#22f0a8" opacity="0.25"/><circle cx="${x}" cy="${y}" r="${r}" fill="#22f0a8"/>`
        : `<circle cx="${x}" cy="${y}" r="${r}" fill="#050f2e" stroke="#22f0a8" stroke-opacity="0.75" stroke-width="2"/>`,
    )
    .join('')}
  <text x="176" y="112" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="26" fill="#ffffff">Colombo</text>
  <text x="176" y="144" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="26" fill="#ffffff">Quality Camp</text>
  <text font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="76" fill="#ffffff">
    <tspan x="80" y="330">Engineering a</tspan>
    <tspan x="80" y="418">better <tspan fill="#22f0a8">quality</tspan></tspan>
    <tspan x="80" y="506">future.</tspan>
  </text>
  <text x="80" y="566" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#b9cdf3">A software quality engineering community from Sri Lanka</text>
</svg>`;

const logo = await sharp(
  fileURLToPath(new URL('../src/assets/brand/cqc-logo.png', import.meta.url)),
)
  .resize({ height: 92 })
  .toBuffer();

await sharp(Buffer.from(svg))
  .composite([{ input: logo, left: 78, top: 72 }])
  .png({ compressionLevel: 9 })
  .toFile(out);
console.log(`Wrote ${out}`);
