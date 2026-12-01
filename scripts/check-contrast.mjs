#!/usr/bin/env node
// Valida los tokens de color de index.css contra WCAG AA, en claro y en oscuro.
// Uso: node scripts/check-contrast.mjs   (sale con código 1 si algún par falla)
//
// Texto normal ≥ 4.5:1 · texto grande y componentes de UI ≥ 3:1.
// Los pares deben mantenerse alineados con components/system/StyleGuide.tsx.

import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');

function block(selectorRe) {
  const m = css.match(selectorRe);
  if (!m) throw new Error(`No encontré el bloque ${selectorRe}`);
  const body = m[1];
  const vars = {};
  for (const v of body.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) vars[v[1]] = v[2].trim();
  return vars;
}

const light = block(/:root\s*\{([\s\S]*?)\n  \}/);
const dark = { ...light, ...block(/\.dark\s*\{([\s\S]*?)\n  \}/) };

function hslToRgb(triplet) {
  const m = triplet.match(/^(-?[\d.]+)\s+([\d.]+)%\s+([\d.]+)%/);
  if (!m) return null;
  const h = ((parseFloat(m[1]) % 360) + 360) % 360;
  const s = parseFloat(m[2]) / 100;
  const l = parseFloat(m[3]) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const mm = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + mm) * 255, (g + mm) * 255, (b + mm) * 255];
}
const lum = ([r, g, b]) => {
  const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const TEXT = 4.5;
const UI = 3;
const pairs = [
  ['foreground', 'background', TEXT, 'Texto sobre fondo'],
  ['foreground', 'card', TEXT, 'Texto sobre tarjeta'],
  ['foreground', 'muted', TEXT, 'Texto sobre superficie'],
  ['muted-foreground', 'background', TEXT, 'Texto secundario sobre fondo'],
  ['muted-foreground', 'card', TEXT, 'Texto secundario sobre tarjeta'],
  ['muted-foreground', 'muted', TEXT, 'Texto secundario sobre superficie'],
  ['primary-foreground', 'primary', TEXT, 'Botón principal'],
  ['primary', 'background', TEXT, 'Enlace / texto de marca sobre fondo'],
  ['primary', 'card', TEXT, 'Enlace / texto de marca sobre tarjeta'],
  ['destructive-foreground', 'destructive', TEXT, 'Botón destructivo'],
  ['destructive', 'background', TEXT, 'Texto de error sobre fondo'],
  ['destructive', 'card', TEXT, 'Texto de error sobre tarjeta'],
  ['ink-foreground', 'ink', TEXT, 'Texto sobre tinta'],
  ['warm-foreground', 'warm', TEXT, 'Acción de viaje'],
  ['gold-foreground', 'gold', TEXT, 'Recompensa'],
  ['success-foreground', 'success', TEXT, 'Éxito (relleno)'],
  ['success', 'success-soft', TEXT, 'Éxito sobre fondo suave'],
  ['warning-foreground', 'warning', TEXT, 'Aviso (relleno)'],
  ['warning-ink', 'warning-soft', TEXT, 'Aviso sobre fondo suave'],
  ['info-foreground', 'info', TEXT, 'Información (relleno)'],
  ['info', 'info-soft', TEXT, 'Información sobre fondo suave'],
  ['input', 'background', UI, 'Borde de campo sobre fondo'],
  ['input', 'card', UI, 'Borde de campo sobre tarjeta'],
  ['ring', 'background', UI, 'Anillo de foco'],
  ['ink', 'background', UI, 'Tinta sobre fondo (UI)', 'light'],
];
// Categorías: relleno de pin/ícono con texto blanco (claro) o oscuro (modo oscuro) y punto de chip sobre tarjeta.
const cats = ['parques', 'museos', 'bibliotecas', 'arte', 'musica', 'gastronomia', 'deportes', 'historia', 'institucional'];

let failures = 0;
function run(name, vars, catFg) {
  console.log(`\n== ${name} ==`);
  for (const [fg, bg, min, label, only] of pairs) {
    if (only && !name.toLowerCase().includes(only === 'light' ? 'claro' : 'oscuro')) continue;
    const a = hslToRgb(vars[fg]);
    const b = hslToRgb(vars[bg]);
    if (!a || !b) { console.log(`  ?     ${label} (falta --${fg} o --${bg})`); failures++; continue; }
    const r = ratio(a, b);
    const ok = r >= min;
    if (!ok) failures++;
    console.log(`  ${ok ? 'OK ' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  (≥${min})  ${label}`);
  }
  for (const c of cats) {
    const a = hslToRgb(vars[`cat-${c}`]);
    const withIcon = ratio(a, catFg);
    const onCard = ratio(a, hslToRgb(vars.card));
    for (const [r, label] of [[withIcon, 'ícono sobre pin'], [onCard, 'punto sobre tarjeta']]) {
      const ok = r >= UI;
      if (!ok) failures++;
      console.log(`  ${ok ? 'OK ' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  (≥${UI})  cat-${c}: ${label}`);
    }
  }
}

run('Modo claro', light, [255, 255, 255]);
run('Modo oscuro', dark, hslToRgb(dark['primary-foreground']));

console.log(failures ? `\n${failures} par(es) NO cumplen.\n` : '\nTodos los pares cumplen WCAG AA.\n');
process.exit(failures ? 1 : 0);
