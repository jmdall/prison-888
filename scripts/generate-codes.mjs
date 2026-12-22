// Fixed seeds and stable ordering, independent of the worker count.
import fs from 'node:fs';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { LEVELS } from '../src/levels/index.js';
import { prepareCode, advanceCode } from '../src/code-engine.js';
function inspect(j) {
  let seed = 888 + j * 1171;
  const pick = (a) => a[((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8) % a.length];
  const id =
    j % 3 === 0
      ? [1, 3, 5, 7, 8, 11, 12, 15, 16, 19, 34, 37, 39, 40, 47, 57, 60][Math.floor(j / 3) % 17]
      : pick(Array.from({ length: 60 }, (_, i) => i + 1));
  const { _sol, tip, help, caps, links, name, par, limit, split, ...base } = LEVELS[id - 1];
  const level = structuredClone(base);
  if (j) {
    for (let i = 0; i < 3; i++) {
      level.h[i] += pick([-12, -8, 0, 8, 12]);
      level.m[i] += pick([-12, -6, 0, 6, 12]);
    }
    for (const p of level.p) {
      if (!['rail', 'spring', 'gate', 'flip'].includes(p[0]) || pick([0, 1, 2]) === 0)
        p.splice(0, p.length, 'rail', p[1]);
    }
    if (level.h.some((h, i) => level.m[i] - h < 6 || level.m[i] + h > 315)) return;
  }
  if (j >= 4500) {
    // A portal carries the marble to the far side for the last drop.
    const dir = pick([1, -1]),
      top = pick([true, false]);
    const m = pick([104, 122, 140, 158]),
      h = pick([60, 72, 84]);
    const a = dir === 1 ? 0 : 2,
      b = 2 - a,
      x = (i) => 48 + 132 * i;
    const start = pick([a, 1]),
      mid = start === 1 ? b : 1,
      end = start === 1 ? a : b;
    const y = m + (top ? 10 : h) - 9;
    const bridge = Math.min(start, mid);
    for (const k of Object.keys(level)) delete level[k];
    Object.assign(level, {
      n: [8, 8, 8],
      m: [m, m, m],
      h: [h, h, h],
      p: [
        ['rail', m + h],
        ['rail', m + h],
      ],
      startDigit: start,
      dir,
      low: pick([0, 1]),
      star: [x(mid), y],
      warp: [x(mid) + dir * 22, y, x(end), m + pick([-26, 26, h - 10]), dir],
      exit: { x: x(end), y: 299, top: false },
    });
    level.p[bridge] = ['rail', top ? m : m + h];
    level.h[end] += pick([-12, 0, 10]);
    level.m[end] += pick([-16, 0, 16]);
  }
  let gold = Infinity,
    keys = [],
    wins = 0;
  const fails = [];
  for (let n = 0; n < 1000; n++) {
    const code = String(n).padStart(3, '0'),
      r = prepareCode(level, code);
    while (!r.end) advanceCode(r);
    if (!r.s.won) {
      if (r.s.time < 5 && r.ticks > 0 && r.s.time > 1) fails.push(code);
      continue;
    }
    wins++;
    if (r.ticks < gold) {
      gold = r.ticks;
      keys = [];
    }
    if (r.ticks === gold && r.s.got) keys.push(code);
  }
  if (!keys.length || keys.length > 55 || wins < 40 || wins > 850 || gold > 5 || !fails.length) return;
  const dist = (c) => Math.min(...keys.map((k) => [...c].filter((v, i) => v !== k[i]).length));
  const near = fails.filter((c) => dist(c) === 1);
  const start = pick(near.length ? near : fails);
  return { id, level, start, gold, keys, wins };
}
if (!isMainThread) {
  for (let j = workerData; j < 4950; j += 12) {
    if (j >= 1500 && j < 4500) continue;
    const cell = inspect(j);
    if (cell) parentPort.postMessage([j, cell]);
  }
} else {
  const out = fs.createWriteStream(process.argv[2] || '/tmp/prison888-candidates.jsonl');
  let left = 12;
  for (let i = 0; i < 12; i++) {
    const worker = new Worker(new URL(import.meta.url), { workerData: i + Number(process.argv[3] || 0) });
    worker.on('message', (cell) => out.write(JSON.stringify(cell) + '\n'));
    worker.on('exit', () => {
      if (!--left) out.end();
    });
  }
}
