import fs from 'node:fs';
import assert from 'node:assert/strict';
import { prepareCode, advanceCode } from '../src/code-engine.js';
const cells = JSON.parse(fs.readFileSync(new URL('../src/levels/codes.json', import.meta.url)));
assert.equal(cells.length, 120);
assert.equal(new Set(cells.map((c) => JSON.stringify(c.level))).size, 120);
for (const [i, c] of cells.entries()) {
  assert.ok(c.keys.length);
  assert.ok(!c.keys.includes(c.start));
  const start = prepareCode(c.level, c.start);
  while (!start.end) advanceCode(start);
  assert.ok(!start.s.won && start.s.time < 5);
  if (i >= 30) assert.ok(c.wins >= 120 && c.wins <= 280);
  for (const code of c.keys) {
    const r = prepareCode(c.level, code);
    while (!r.end) advanceCode(r);
    assert.ok(r.s.won && r.s.got && r.ticks === c.gold, 'Gold route ' + (i + 1) + ' · ' + code);
  }
}
console.log('120 unique boards, all gold routes replayed');
if (process.argv.includes('--full')) {
  for (const [i, c] of cells.entries()) {
    let gold = Infinity,
      wins = 0,
      keys = [];
    for (let n = 0; n < 1000; n++) {
      const code = String(n).padStart(3, '0'),
        r = prepareCode(c.level, code);
      while (!r.end) advanceCode(r);
      if (!r.s.won) continue;
      wins++;
      if (r.ticks < gold) {
        gold = r.ticks;
        keys = [];
      }
      if (r.ticks === gold && r.s.got) keys.push(code);
    }
    assert.deepEqual({ gold, wins, keys }, { gold: c.gold, wins: c.wins, keys: c.keys }, 'Cell ' + (i + 1));
  }
  console.log('All 120,000 combinations checked');
}
