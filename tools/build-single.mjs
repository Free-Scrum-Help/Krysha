// Squeezes the whole game into one HTML file, for sending to somebody or trying it out privately.
//   node tools/build-single.mjs <folder with esbuild in it>/node_modules dist/krysha.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
const [mods, out = 'dist/krysha.html'] = process.argv.slice(2), root = new URL('../', import.meta.url), read = (f, e = 'utf8') => readFileSync(new URL(f, root), e), { buildSync } = createRequire(mods + '/x.js')('esbuild');
const js = buildSync({ entryPoints: [new URL('src/main.js', root).pathname], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'none' }).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = read('style.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${read(f, 'base64')})`);
const html = read('index.html').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, '').replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`).replace('<script type="module" src="src/main.js"></script>', () => `<script>${js}</script>`);
mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html); console.log(out, Math.round(html.length / 1024), 'KB');
