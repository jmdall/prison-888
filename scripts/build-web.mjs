#!/usr/bin/env node
// Zero-dependency bundler: compiles src/* into a single offline assets/index.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEVELS } from '../src/levels/index.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function stripModule(code) {
  return code
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+(?=(?:const|let|var|function|class)\b)/gm, '');
}

// Strip verifier-only `_sol` data so the shipped HTML stays compact.
const cleanLevels = LEVELS.map(({ _sol, ...pub }) => pub);

const parts = [
  "'use strict';",
  stripModule(fs.readFileSync(path.join(root, 'src', 'chapters.js'), 'utf8')),
  stripModule(fs.readFileSync(path.join(root, 'src', 'achievements.js'), 'utf8')),
  stripModule(fs.readFileSync(path.join(root, 'src', 'engine.js'), 'utf8')),
  `const LEVELS = ${JSON.stringify(cleanLevels)};`,
  stripModule(fs.readFileSync(path.join(root, 'src', 'render.js'), 'utf8')),
  stripModule(fs.readFileSync(path.join(root, 'src', 'ui.js'), 'utf8')),
];

const bundle = parts.join('\n').replace(/<\/script>/gi, '<\\/script>');
const tpl = fs.readFileSync(path.join(root, 'src', 'template.html'), 'utf8');
const out = tpl.replace('/*BUNDLE*/', bundle);

fs.writeFileSync(path.join(root, 'assets', 'index.html'), out, 'utf8');
console.log(`Built assets/index.html (${Buffer.byteLength(out)} bytes, ${cleanLevels.length} levels)`);
