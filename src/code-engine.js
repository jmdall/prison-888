import { createState, stepState, layoutMetrics, changeDigit } from './engine.js';
export function prepareCode(level, code) {
  const s = createState({ ...level, n: [...code].map(Number), allowLowTap: true });
  return { s, x: s.ball.x, y: s.ball.y, since: 0, ticks: 0, stall: 0, end: '', changes: [] };
}
export function advanceCode(r) {
  const { s } = r;
  stepState(s, 1 / 120, null);
  const { x, y } = s.ball;
  if (s.won) r.end = 'exit';
  else if (s.fall) r.end = 'fall';
  else if (s.time >= (s.L.legacyCode ? 20 : 10)) r.end = 'jam';
  else if (Math.hypot(x - r.x, y - r.y) > 1.5) {
    r.x = x;
    r.y = y;
    r.since = s.time;
    r.stall = 0;
  } else if (s.time - r.since > 0.6) {
    const { xs, W } = layoutMetrics(s.L);
    const i = xs.findIndex((left) => x >= left - 14 && x <= left + W + 14);
    const before = s.digits[i];
    if (i < 0 || ++r.stall > (s.L.legacyCode ? 10 : 3) || !changeDigit(s, i)) {
      r.end = 'jam';
      return;
    }
    r.ticks++;
    r.since = s.time;
    r.changes.push({ i, before, after: s.digits[i] });
  }
}
