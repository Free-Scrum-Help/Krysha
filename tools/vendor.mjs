// Copies only the parts of three.js that get used into vendor/three.js. Run it after using something new from the library:
//   npm i three esbuild   (anywhere), then   node tools/vendor.mjs <that folder>/node_modules [street]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const mods = process.argv[2], home = new URL(process.argv[3] ? `../${process.argv[3]}/` : '../', import.meta.url), src = new URL('src/', home), used = new Set();
for (const f of readdirSync(src)) for (const m of readFileSync(new URL(f, src), 'utf8').matchAll(/\bT\.([A-Z]\w+)/g)) used.add(m[1]);
const { buildSync } = createRequire(mods + '/x.js')('esbuild'), code = `export { ${[...used].sort().join(', ')} } from 'three';`;
const out = buildSync({ stdin: { contents: code, resolveDir: mods }, bundle: true, minify: true, format: 'esm', write: false, legalComments: 'none' }).outputFiles[0].text;
writeFileSync(new URL('vendor/three.js', home), '// three.js, MIT licence, see three-LICENSE.txt. Made by tools/vendor.mjs, only the parts this page uses.\n' + out); console.log([...used].length, 'parts,', Math.round(out.length / 1024), 'KB');
