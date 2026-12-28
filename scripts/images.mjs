// Génère les images optimisées (AVIF + WebP + JPEG de repli) dans assets/img/.
// Usage : npm run images
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const OUT = 'assets/img';
mkdirSync(OUT, { recursive: true });

const jobs = [
  // source, nom de sortie, largeurs, formats
  ['assets/fleury.jpg', 'fleury', [480], ['jpg']],                                  // données structurées
  ['assets/fleury-cut.png', 'fleury-cut', [640, 1000], ['avif', 'webp', 'png']],    // accueil et CV
  ['assets/img/halal-assistant-hoff.jpg', 'shot-hoff', [800, 1600], ['avif', 'jpg']],
  ['assets/shots/pricewatch.png', 'shot-pricewatch', [800, 1600], ['avif', 'jpg']],
  ['assets/shots/fraud.png', 'shot-fraud', [800, 1600], ['avif', 'jpg']],
  ['assets/shots/databricks.png', 'shot-databricks', [800, 1600], ['avif', 'jpg']],
  ['assets/shots/health.png', 'shot-health', [800, 1600], ['avif', 'jpg']]
];

const encode = {
  avif: img => img.avif({ quality: 50 }),
  webp: img => img.webp({ quality: 72 }),
  jpg: img => img.jpeg({ quality: 78, mozjpeg: true }),
  png: img => img.png({ palette: true, quality: 85, compressionLevel: 9 })
};

for (const [src, name, widths, formats] of jobs) {
  for (const w of widths) {
    const base = sharp(src).resize({ width: w, withoutEnlargement: true });
    for (const f of formats) await encode[f](base.clone()).toFile(`${OUT}/${name}-${w}.${f}`);
  }
  console.log('✓', name);
}
