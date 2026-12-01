#!/usr/bin/env node
// Métricas de consistencia de diseño de Andanzas GO.
// Cuenta patrones que delatan falta de sistema (colores sueltos, tamaños arbitrarios, etc.)
// para comparar "antes/después" de cada ola del rediseño.
//
// Uso:
//   node scripts/design-metrics.mjs            -> imprime tabla
//   node scripts/design-metrics.mjs --json     -> imprime JSON (para guardar/comparar)
//   node scripts/design-metrics.mjs --scope=components/panels   -> limita a una carpeta
//
// Solo cuenta código de interfaz de usuario (components/ + App.tsx); excluye admin salvo --admin.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const args = process.argv.slice(2);
const asJson = args.includes('--json');
const includeAdmin = args.includes('--admin');
const scopeArg = args.find((a) => a.startsWith('--scope='));
const scope = scopeArg ? scopeArg.split('=')[1] : null;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (name === 'node_modules' || name === 'dist' || name === 'dist_temp') continue;
      walk(full, out);
    } else if (/\.(tsx|ts)$/.test(name)) {
      out.push(full);
    }
  }
  return out;
}

const roots = scope ? [join(ROOT, scope)] : [join(ROOT, 'components')];
let files = roots.flatMap((r) => walk(r));
if (!scope) files.push(join(ROOT, 'App.tsx'));
if (!includeAdmin) files = files.filter((f) => !relative(ROOT, f).split(sep).includes('admin'));

const HUES = [
  'emerald', 'amber', 'orange', 'violet', 'red', 'green', 'slate', 'yellow', 'blue',
  'purple', 'sky', 'fuchsia', 'indigo', 'teal', 'cyan', 'pink', 'rose',
];

const counters = {
  archivos: files.length,
  'texto arbitrario text-[Npx] (total)': 0,
  'texto <=11px (7..11px)': 0,
  'texto <=9px (5..9px)': 0,
  'font-black': 0,
  'uppercase + tracking (misma línea)': 0,
  'hex literal #rrggbb': 0,
  'clase de color arbitrario [#hex]': 0,
  'bg-gradient-to-*': 0,
  'animate-pulse/bounce/ping': 0,
  'bg-white': 0,
  'text-white': 0,
  'rounded-[arbitrario]': 0,
  'shadow-[arbitrario]': 0,
  'h-[Nvh] / max-h-[Nvh]': 0,
  'archivos con dark:': 0,
};
const hueCounts = Object.fromEntries(HUES.map((h) => [h, 0]));
const hueFiles = Object.fromEntries(HUES.map((h) => [h, new Set()]));

const hueRe = new RegExp(`\\b(?:bg|text|border|from|via|to|ring|shadow|fill|stroke|divide|outline|accent|decoration|placeholder)-(${HUES.join('|')})-\\d{2,3}`, 'g');

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const lines = src.split(/\r?\n/);
  let hasDark = false;
  for (const line of lines) {
    for (const m of line.matchAll(/text-\[(\d+(?:\.\d+)?)(px|rem)\]/g)) {
      counters['texto arbitrario text-[Npx] (total)']++;
      const px = m[2] === 'rem' ? parseFloat(m[1]) * 16 : parseFloat(m[1]);
      if (px <= 11) counters['texto <=11px (7..11px)']++;
      if (px <= 9) counters['texto <=9px (5..9px)']++;
    }
    counters['font-black'] += (line.match(/\bfont-black\b/g) || []).length;
    if (/\buppercase\b/.test(line) && /\btracking-/.test(line)) counters['uppercase + tracking (misma línea)']++;
    counters['hex literal #rrggbb'] += (line.match(/#[0-9a-fA-F]{6}\b/g) || []).length;
    counters['clase de color arbitrario [#hex]'] += (line.match(/\b(?:bg|text|border|from|via|to|ring|shadow|fill|stroke)-\[#[0-9a-fA-F]{3,8}\]/g) || []).length;
    counters['bg-gradient-to-*'] += (line.match(/\bbg-gradient-to-/g) || []).length;
    counters['animate-pulse/bounce/ping'] += (line.match(/\banimate-(pulse|bounce|ping)\b/g) || []).length;
    counters['bg-white'] += (line.match(/\bbg-white\b/g) || []).length;
    counters['text-white'] += (line.match(/\btext-white\b/g) || []).length;
    counters['rounded-[arbitrario]'] += (line.match(/\brounded(?:-[a-z]{1,2})?-\[/g) || []).length;
    counters['shadow-[arbitrario]'] += (line.match(/\bshadow-\[/g) || []).length;
    counters['h-[Nvh] / max-h-[Nvh]'] += (line.match(/\b(?:max-)?h-\[\d+(?:\.\d+)?vh\]/g) || []).length;
    if (/\bdark:/.test(line)) hasDark = true;
    for (const m of line.matchAll(hueRe)) {
      hueCounts[m[1]]++;
      hueFiles[m[1]].add(file);
    }
  }
  if (hasDark) counters['archivos con dark:']++;
}

const familiasActivas = HUES.filter((h) => hueCounts[h] > 0 && h !== 'slate').length;
const totalHue = HUES.reduce((a, h) => a + hueCounts[h], 0);

const result = {
  generado: new Date().toISOString(),
  alcance: scope || 'components/ + App.tsx' + (includeAdmin ? ' (con admin)' : ' (sin admin)'),
  metricas: counters,
  colores: {
    'familias de color decorativas (sin slate)': familiasActivas,
    'usos totales de paleta Tailwind por tono': totalHue,
    detalle: Object.fromEntries(HUES.filter((h) => hueCounts[h] > 0).map((h) => [h, { usos: hueCounts[h], archivos: hueFiles[h].size }])),
  },
};

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`\nMétricas de diseño — ${result.alcance}\n`);
  for (const [k, v] of Object.entries(counters)) console.log(`  ${String(v).padStart(6)}  ${k}`);
  console.log(`\n  ${String(familiasActivas).padStart(6)}  familias de color decorativas (sin slate)`);
  console.log(`  ${String(totalHue).padStart(6)}  usos de paleta Tailwind por tono\n`);
  const detail = HUES.filter((h) => hueCounts[h] > 0).sort((a, b) => hueCounts[b] - hueCounts[a]);
  console.log('  Por tono: ' + detail.map((h) => `${h} ${hueCounts[h]}`).join(' · ') + '\n');
}
