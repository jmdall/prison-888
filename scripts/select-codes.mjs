import fs from 'node:fs';
const source = process.argv.slice(2);
if (!source.length) source.push('/tmp/prison888-candidates.jsonl');
const candidates = source
  .flatMap((file) =>
    fs
      .readFileSync(file, 'utf8')
      .trim()
      .split('\n')
      .map((s) => JSON.parse(s)),
  )
  .sort(([a], [b]) => a - b);
const unique = new Map();
for (const [j, c] of candidates) {
  if (j >= 1500 && j < 4500) continue;
  const tag = JSON.stringify(c.level);
  if (!unique.has(tag)) unique.set(tag, c);
}
const pool = [...unique.values()];
const cells = [pool.shift()];
function select(n, lo, hi, daily = false) {
  const recent = daily ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const choices = pool.filter((c) => c.wins >= lo && c.wins <= hi);
    const cost = (c) => {
      const pattern = c.keys.join();
      const same = (d) => d.keys.join() === pattern;
      return (
        10000 * cells.slice(-recent).filter(same).length +
        300 * cells.filter(same).length +
        100 * cells.slice(-2).filter((d) => d.id === c.id).length +
        (daily ? 4 * Math.abs(c.wins - 200) : 2 * c.gold - c.keys.length)
      );
    };
    choices.sort((a, b) => cost(a) - cost(b));
    if (!choices.length) throw Error('Missing candidates at ' + cells.length);
    cells.push(pool.splice(pool.indexOf(choices[0]), 1)[0]);
  }
}
select(4, 270, 450);
select(5, 200, 269);
select(10, 100, 199);
select(10, 40, 99);
select(90, 120, 280, true);
fs.writeFileSync(
  new URL('../src/levels/codes.json', import.meta.url),
  '[\n' + cells.map((c) => JSON.stringify(c)).join(',\n') + '\n]\n',
);
