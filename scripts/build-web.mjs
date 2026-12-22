#!/usr/bin/env node
// Zero-dependency bundler: compiles src/* into a single offline assets/index.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { englishLevel } from '../src/levels/english.js';
import { LEVELS } from '../src/levels/index.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function stripModule(code) {
  return code
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+(?=(?:const|let|var|function|class)\b)/gm, '');
}

// Strip verifier-only `_sol` data so the shipped HTML stays compact.
const demo = process.argv.includes('--demo');
const cleanLevels = LEVELS.map(({ _sol, ...pub }, i) => ({
  ...pub,
  original: i,
  en: englishLevel(LEVELS[i], i),
}));
const cells = JSON.parse(fs.readFileSync(path.join(root, 'src/levels/codes.json'), 'utf8'));

const legacyCells = demo
  ? JSON.parse(fs.readFileSync(path.join(root, 'src/levels/codes-v40.json'), 'utf8'))
  : [];
const parts = [
  "'use strict';",
  `const LEGACY_CELLS = ${JSON.stringify(legacyCells)};`,
  `const DEMO = ${demo};`,
  `const CELLS = ${JSON.stringify(cells)};`,
  stripModule(fs.readFileSync(path.join(root, 'src', 'translations.js'), 'utf8')),
  stripModule(fs.readFileSync(path.join(root, 'src', 'language.js'), 'utf8')),
  stripModule(fs.readFileSync(path.join(root, 'src', 'chapters.js'), 'utf8')),
  stripModule(fs.readFileSync(path.join(root, 'src', 'achievements.js'), 'utf8')),
  stripModule(fs.readFileSync(path.join(root, 'src', 'engine.js'), 'utf8')),
  `const catalogue = ${JSON.stringify(cleanLevels)};`,
  'const LEVELS = DEMO ? [0,1,2,20,40,60].map(i=>catalogue[i]) : catalogue;',
  stripModule(fs.readFileSync(path.join(root, 'src', 'render.js'), 'utf8')),
  ...['loyalty','premium','code-engine', 'code', 'sharing', 'modes'].map((name) =>
    stripModule(fs.readFileSync(path.join(root, 'src', name + '.js'), 'utf8')),
  ),
  stripModule(fs.readFileSync(path.join(root, 'src', 'challenges.js'), 'utf8')),
  stripModule(fs.readFileSync(path.join(root, 'src', 'ui.js'), 'utf8')),
];

const bundle = parts.join('\n').replace(/<\/script>/gi, '<\\/script>');
const tpl = fs.readFileSync(path.join(root, 'src', 'template.html'), 'utf8');
const markup = fs.readFileSync(path.join(root, 'src/code.html'), 'utf8');
const out = tpl
  .replace('<main>', () => '<template id="codeTemplate">' + markup + '</template><main>')
  .replace(
    '<title>',
    demo
      ? '<meta property="og:title" content="Prison 888 · 4 → 5"><meta property="og:image" content="https://jmdall.github.io/prison-888/preview.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="icon.png"><title>'
      : '<title>',
  )
  .replace('/*BUNDLE*/', () => bundle);

fs.writeFileSync(path.join(root, demo ? 'docs' : 'assets', 'index.html'), out, 'utf8');
console.log(
  `Built ${demo ? 'docs' : 'assets'}/index.html (${Buffer.byteLength(out)} bytes, ${demo ? 6 : cleanLevels.length} campaign levels)`,
);

if (demo) {
  const titles = {
    fr: 'Change un chiffre, ouvre la cage',
    en: 'Change a digit, open the cage',
    es: 'Cambia una cifra, abre la jaula',
    de: 'Ändere eine Ziffer, öffne den Käfig',
    pt: 'Mude um número, abra a cela',
  };
  for (const [lang, title] of Object.entries(titles)) {
    const og = 'Prison 888 · ' + title;
    fs.writeFileSync(
      path.join(root, 'docs', lang + '.html'),
      `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${og}</title><meta property="og:title" content="${og}"><meta property="og:image" content="https://jmdall.github.io/prison-888/preview.png"><meta name="twitter:card" content="summary_large_image"><script>location.replace('index.html'+location.search)</script><a href="index.html">${og}</a></html>`,
    );
  }
}
