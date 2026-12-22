import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const docsRoot = path.join(root, 'docs', 'brand', 'andi');
const publicRoot = path.join(root, 'public', 'brand', 'andi');
const poseSource = path.join(publicRoot, 'poses');
const exportRoot = path.join(docsRoot, 'exports');

const ensure = (directory) => fs.mkdir(directory, { recursive: true });

const posePng = path.join(exportRoot, 'poses', 'png');
const poseWebp = path.join(exportRoot, 'poses', 'webp');
const viewWebp = path.join(exportRoot, 'vistas', 'webp');
const portalWebp = path.join(exportRoot, 'portal', 'webp');
const publicViews = path.join(publicRoot, 'vistas');
const publicPortal = path.join(publicRoot, 'portal');

await Promise.all([
  posePng,
  poseWebp,
  viewWebp,
  portalWebp,
  publicViews,
  publicPortal,
].map(ensure));

const rightView = path.join(docsRoot, 'vistas', 'andi-tres-cuartos-derecho.png');
const leftView = path.join(docsRoot, 'vistas', 'andi-tres-cuartos-izquierdo.png');
await sharp(rightView).flop().png({ compressionLevel: 9 }).toFile(leftView);

const poseFiles = (await fs.readdir(poseSource))
  .filter((file) => file.endsWith('.webp'))
  .sort();

for (const file of poseFiles) {
  const source = path.join(poseSource, file);
  await fs.copyFile(source, path.join(poseWebp, file));
  await sharp(source)
    .png({ compressionLevel: 9 })
    .toFile(path.join(posePng, file.replace(/\.webp$/, '.png')));
}

for (const side of ['izquierdo', 'derecho']) {
  const source = path.join(docsRoot, 'vistas', `andi-tres-cuartos-${side}.png`);
  const exportFile = path.join(viewWebp, `andi-tres-cuartos-${side}-512.webp`);
  await sharp(source)
    .resize({ width: 512, height: 512, fit: 'contain' })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(exportFile);
  await fs.copyFile(exportFile, path.join(publicViews, path.basename(exportFile)));
}

const portalStates = ['reposo', 'activo', 'exito', 'advertencia', 'sin-conexion'];
for (const state of portalStates) {
  const source = path.join(docsRoot, 'portal-estados', `andi-portal-${state}.png`);
  for (const size of [512, 256]) {
    const file = `andi-portal-${state}-${size}.webp`;
    const destination = path.join(portalWebp, file);
    await sharp(source)
      .resize({ width: size, height: size, fit: 'contain' })
      .webp({ quality: 90, alphaQuality: 100 })
      .toFile(destination);
    await fs.copyFile(destination, path.join(publicPortal, file));
  }
}

console.log(JSON.stringify({
  poses: poseFiles.length,
  poseFormats: ['png', 'webp'],
  views: 2,
  portalStates: portalStates.length,
  portalSizes: [512, 256],
}, null, 2));
