import sharp from 'sharp';
const out = 'docs/design/direcciones/assets/';
const jobs = [
  ['public/images/ilus_ermita.png', 'ermita.jpg', 520],
  ['public/images/ilus_capilla.png', 'capilla.jpg', 520],
  ['public/images/ilus_gato.png', 'gato.jpg', 520],
  ['public/images/ilus_salsa.png', 'salsa.jpg', 520],
  ['public/images/ilus_juegos.png', 'juegos.jpg', 520],
  ['public/images/banners/unified/explorar-v2.webp', 'banner.jpg', 900],
  ['public/badges/badge_salsa.png', 'badge-salsa.jpg', 220],
  ['public/brand/andi/andi-frontal-512-transparent-v2.png', 'andi.png', 300],
];
for (const [src, dst, w] of jobs) {
  const img = sharp(src).resize({ width: w });
  if (dst.endsWith('.png')) await img.png({ compressionLevel: 9 }).toFile(out + dst);
  else await img.jpeg({ quality: 72 }).toFile(out + dst);
  console.log('ok', dst);
}
