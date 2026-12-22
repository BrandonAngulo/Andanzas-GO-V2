import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'docs', 'visual-system', 'source', 'v1');
const outputDir = path.join(root, 'public', 'images', 'editorial', 'v1');

const assets = [
  ['route-cali-de-papel-v1.source.png', 'route-cali-de-papel-v1.webp'],
  ['site-iglesia-la-merced-v1.source.png', 'site-iglesia-la-merced-v1.webp'],
  ['site-estadio-pascual-guerrero-v1.source.png', 'site-estadio-pascual-guerrero-v1.webp'],
  ['site-teatro-la-mascara-v1.source.png', 'site-teatro-la-mascara-v1.webp'],
  ['site-bulevar-del-rio-v1.source.png', 'site-bulevar-del-rio-v1.webp'],
  ['site-cerro-tres-cruces-v1.source.png', 'site-cerro-tres-cruces-v1.webp'],
  ['site-edificio-otero-v1.source.png', 'site-edificio-otero-v1.webp'],
  ['site-gato-de-tejada-v1.source.png', 'site-gato-de-tejada-v1.webp'],
  ['site-loma-de-la-cruz-v1.source.png', 'site-loma-de-la-cruz-v1.webp'],
  ['site-monumento-jovita-v1.source.png', 'site-monumento-jovita-v1.webp'],
  ['site-plaza-de-cayzedo-v1.source.png', 'site-plaza-de-cayzedo-v1.webp'],
  ['site-plazoleta-jairo-varela-v1.source.png', 'site-plazoleta-jairo-varela-v1.webp'],
  ['site-san-francisco-torre-mudejar-v1.source.png', 'site-san-francisco-torre-mudejar-v1.webp'],
  ['site-sebastian-belalcazar-v1.source.png', 'site-sebastian-belalcazar-v1.webp'],
  ['site-torre-de-cali-v1.source.png', 'site-torre-de-cali-v1.webp'],
  ['site-universidad-del-valle-v1.source.png', 'site-universidad-del-valle-v1.webp'],
  ['site-barrio-obrero-v1.source.png', 'site-barrio-obrero-v1.webp'],
  ['site-coliseo-el-pueblo-v1.source.png', 'site-coliseo-el-pueblo-v1.webp'],
  ['site-estacion-ferrocarril-cali-v1.source.png', 'site-estacion-ferrocarril-cali-v1.webp'],
  ['site-museo-popular-siloe-v1.source.png', 'site-museo-popular-siloe-v1.webp'],
  ['site-teatro-los-cristales-v1.source.png', 'site-teatro-los-cristales-v1.webp'],
  ['site-colegio-santa-librada-v1.source.png', 'site-colegio-santa-librada-v1.webp'],
  ['site-cementerio-central-cali-v1.source.png', 'site-cementerio-central-cali-v1.webp'],
  ['site-estrella-siloe-v1.source.png', 'site-estrella-siloe-v1.webp'],
  ['site-instituto-popular-cultura-v1.source.png', 'site-instituto-popular-cultura-v1.webp'],
  ['site-iglesia-san-nicolas-v1.source.png', 'site-iglesia-san-nicolas-v1.webp'],
  ['site-biblioteca-departamental-v1.source.png', 'site-biblioteca-departamental-v1.webp'],
  ['site-parque-del-ingenio-v1.source.png', 'site-parque-del-ingenio-v1.webp'],
  ['site-acuaparque-cana-v1.source.png', 'site-acuaparque-cana-v1.webp'],
  ['site-comfandi-pance-v1.source.png', 'site-comfandi-pance-v1.webp'],
  ['site-club-canasgordas-comfenalco-v1.source.png', 'site-club-canasgordas-comfenalco-v1.webp'],
  ['site-orquideorama-v1.source.png', 'site-orquideorama-v1.webp'],
  ['site-teatro-titeres-castillo-sol-luna-v1.source.png', 'site-teatro-titeres-castillo-sol-luna-v1.webp'],
  ['site-colectivo-teatral-infinito-v1.source.png', 'site-colectivo-teatral-infinito-v1.webp'],
  ['site-espacio-t-v1.source.png', 'site-espacio-t-v1.webp'],
  ['site-fundacion-aescena-v1.source.png', 'site-fundacion-aescena-v1.webp'],
  ['site-teatro-casa-naranja-v1.source.png', 'site-teatro-casa-naranja-v1.webp'],
  ['site-teatro-la-concha-v1.source.png', 'site-teatro-la-concha-v1.webp'],
  ['site-fallback-cultural-v1.source.png', 'site-fallback-cultural-v1.webp'],
];

await Promise.all(assets.map(async ([input, output]) => {
  await sharp(path.join(sourceDir, input))
    .resize({ width: 1440, height: 960, fit: 'cover', withoutEnlargement: true })
    .webp({ quality: 82, effort: 5, smartSubsample: true })
    .toFile(path.join(outputDir, output));
  console.log(`Optimized ${output}`);
}));
