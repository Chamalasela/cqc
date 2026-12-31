/**
 * Prepares the CQC logo for the website from the supplied artwork
 * (src/assets/brand/cqc-logo-original.png, a 1080×1080 badge on a dark blue square).
 *
 * It cuts the hexagonal badge out of its background so it sits cleanly on the
 * site's green header, then writes:
 *   src/assets/brand/cqc-logo.png   transparent badge used by the wordmark
 *   public/favicon.png              browser tab icon
 *   public/apple-touch-icon.png     home-screen icon
 *
 * Run with `npm run logo` after replacing the original artwork. If the new
 * artwork has a different shape or position, adjust HEXAGON below — or, better,
 * supply a transparent PNG/SVG and skip the cut-out.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const SOURCE = path('src/assets/brand/cqc-logo-original.png');

// Corner points of the badge in the 1080×1080 source, slightly inside its glowing edge.
const HEXAGON = [
  [540, 232],
  [812, 390],
  [812, 694],
  [540, 852],
  [268, 694],
  [268, 390],
];
const CORNER_RADIUS = 34;
const CROP = { left: 220, top: 180, width: 640, height: 720 };

const points = HEXAGON.map(([x, y]) => `${x},${y}`).join(' ');
const mask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080">
     <polygon points="${points}" fill="#fff" stroke="#fff" stroke-width="${CORNER_RADIUS * 2}" stroke-linejoin="round"/>
   </svg>`,
);

// Two steps: sharp applies a crop before a composite within one pipeline.
const masked = await sharp(SOURCE)
  .ensureAlpha()
  .composite([{ input: mask, blend: 'dest-in' }])
  .png()
  .toBuffer();
const badge = await sharp(masked).extract(CROP).png().toBuffer();

await sharp(badge)
  .resize({ height: 360 })
  .png({ compressionLevel: 9 })
  .toFile(path('src/assets/brand/cqc-logo.png'));

const square = (size) =>
  sharp(badge)
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 });
await square(96).toFile(path('public/favicon.png'));
await sharp({ create: { width: 180, height: 180, channels: 4, background: '#050f2e' } })
  .composite([{ input: await square(148).toBuffer() }])
  .png()
  .toFile(path('public/apple-touch-icon.png'));

console.log('Logo assets written.');
