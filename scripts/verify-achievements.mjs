import assert from 'node:assert/strict';
import { achievementList, readStats } from '../src/achievements.js';
import { SKINS } from '../src/chapters.js';

const fresh = { wins: 0, chapters: [0], stars: 0, crowns: 0, crystals: 0, daily: 0, stats: {} };
const earned = data => achievementList({ ...fresh, ...data }).filter(t => t.earned).map(t => t.name);
assert.deepEqual(earned({}), []);
assert.equal(achievementList(fresh).filter(t => t.secret).length, 3);
const legacy = { wins: 100, chapters: [30], stars: 300, crowns: 100, crystals: 100, daily: 3 };
assert.equal(earned(legacy).length, 10);
assert.deepEqual(earned({ stats: { chain: 4, retries: 19, moves: 887 } }), []);
assert.deepEqual(earned({ stats: { chain: 5, retries: 20, moves: 888 } }),
  ['Intouchable', 'Obstiné', 'Prisonnier 888']);
const stats = { chain: 5, retries: 20, moves: 888, blind: 1, fewer: 1, faster: 1,
  turn: 1, grav: 1, warp: 1, spring: 1, launch: 1 };
assert.equal(new Set(earned({ ...legacy, stats })).size, 21);
assert.deepEqual(SKINS.filter(s => s[7]).map(s => s[7]), [6, 15, 18, 21]);
for (const raw of [null, '123', '"oops"', 'true', '[]', '{', 'null']) {
  assert.deepEqual(readStats(raw, 100), {});
}
assert.deepEqual(readStats('{"moves":"887","blind":-1,"daily":4,"hints":[-1,2,2,100]}', 100),
  { daily: 4, hints: [2] });
const bounds = achievementList({ ...fresh, chapters: [], stats: { chain: 12 } });
assert.equal(bounds.find(t => t.name === 'Évasion parfaite').value, 0);
assert.equal(bounds.find(t => t.name === 'Intouchable').value, 5);
console.log('21 succès et lecture des sauvegardes vérifiés');
