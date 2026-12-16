import fs from 'node:fs';
const dir = 'docs/design/direcciones/';
let html = fs.readFileSync(dir + 'board.src.html', 'utf8');
const mime = { jpg: 'image/jpeg', png: 'image/png' };
html = html.replace(/__ASSET:([\w.-]+)__/g, (_, f) => `data:${mime[f.split('.').pop()]};base64,` + fs.readFileSync(dir + 'assets/' + f).toString('base64'));
const fonts = {
  outfit: 'node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2',
  inter: 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
};
html = html.replace(/__FONT:(\w+)__/g, (_, k) => 'data:font/woff2;base64,' + fs.readFileSync(fonts[k]).toString('base64'));
fs.writeFileSync(dir + 'direcciones-visuales.html', html);
console.log('ok', (html.length / 1024).toFixed(0) + ' KB');
