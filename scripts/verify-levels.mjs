#!/usr/bin/env node
// Headless deterministic physics verifier for all Prison 888 levels.
// Checks: solvability, par, crystal, no-op, dead warps, duplicate trajectories, and under-par cheese.
// Usage: node scripts/verify-levels.mjs [chapterNumber]
import { createState, changeDigit, tuneBridge, stepState, layoutMetrics } from '../src/engine.js';
import { LEVELS } from '../src/levels/index.js';

const filterCh = process.argv[2] ? Number(process.argv[2]) : null;
const strictAudit = process.env.STRICT !== '0';

function execAction(state, act) {
  if (typeof act === 'string') {
    if (act.startsWith('d')) {
      const idx = Number(act.slice(1));
      const ok = changeDigit(state, idx);
      if (!ok) return `changeDigit(${idx}) refused`;
      return null;
    }
    if (act.startsWith('b')) {
      const [bi, dir] = act.slice(1).split(':');
      const ok = tuneBridge(state, Number(bi), dir ? Number(dir) : 0);
      if (!ok) return `tuneBridge(${bi},${dir ?? 0}) refused`;
      return null;
    }
    return `unknown action ${act}`;
  }
  return null;
}

function runScript(L, script, maxSec = 18) {
  const state = createState(L);
  let stepIdx = 0;
  let failed = null;
  let lastActionTime = -1;
  const maxFrames = Math.ceil(maxSec * 120);
  const events = new Set();
  const trace = [];
  const cmdLog = [];

  const emit = ev => events.add(ev);

  for (let f = 0; f < maxFrames; f++) {
    while (stepIdx < script.length) {
      const item = script[stepIdx];
      let ready = false;
      let actions = [];
      if (Array.isArray(item)) {
        ready = state.time >= item[0];
        actions = Array.isArray(item[1]) ? item[1] : [item[1]];
      } else {
        ready = (item.after == null || state.time >= item.after)
          && (item.minGap == null || state.time - lastActionTime >= item.minGap)
          && (!item.when || item.when(state));
        actions = Array.isArray(item.do) ? item.do : [item.do];
      }
      if (!ready) break;
      for (const a of actions) {
        const err = execAction(state, a);
        if (err) { failed = `step ${stepIdx} (${a}) @ t=${state.time.toFixed(2)}: ${err}`; break; }
        cmdLog.push(a);
      }
      if (failed) break;
      lastActionTime = state.time;
      stepIdx++;
    }
    if (failed) break;
    stepState(state, 1 / 120, null, emit);
    if (f % 20 === 0) {
      trace.push(`${Math.round(state.ball.x / 4)},${Math.round(state.ball.y / 4)},${state.ball.dir},${state.ball.g}`);
    }
    if (state.won) break;
    if (state.fall > 0) {
      failed = `fell @ t=${state.time.toFixed(2)} pos=(${state.ball.x.toFixed(1)},${state.ball.y.toFixed(1)}) step=${stepIdx}/${script.length}`;
      break;
    }
  }
  return {
    won: state.won,
    got: state.got,
    warped: state.warped,
    moves: state.moves,
    time: state.time,
    stepIdx,
    totalSteps: script.length,
    ball: state.ball,
    digits: state.digits,
    events,
    traceKey: trace.join(';'),
    cmdKey: cmdLog.join(','),
    failed,
  };
}

// Flatten a script into timed actions from a successful run, then check if dropping 1 action still wins under par.
function findUnderParCheese(L, parScript, par) {
  // 1. Check single digit tap at t=0.05 (catches #033 1-tap cheese)
  const { count } = layoutMetrics(L);
  if (par > 1) {
    for (let d = 0; d < count; d++) {
      const r = runScript(L, [[0.05, `d${d}`]], 10);
      if (r.won && r.moves < par) return `single tap d${d} wins in ${r.moves} < par ${par}`;
    }
  }
  // 2. Check dropping each individual action from parScript (catches unused arm/bridge clicks & over-pars)
  const flat = [];
  for (const item of parScript) {
    if (Array.isArray(item)) {
      const acts = Array.isArray(item[1]) ? item[1] : [item[1]];
      acts.forEach(a => flat.push({ t: item[0], a, raw: [item[0], a] }));
    } else {
      const acts = Array.isArray(item.do) ? item.do : [item.do];
      acts.forEach(a => flat.push({ raw: { ...item, do: a } }));
    }
  }
  if (flat.length <= 12) {
    for (let drop = 0; drop < flat.length; drop++) {
      const sub = flat.filter((_, idx) => idx !== drop).map(x => x.raw);
      const r = runScript(L, sub, 12);
      if (r.won && r.moves < par && r.got) {
        return `dropping action #${drop} (${flat[drop].raw.do ?? flat[drop].raw[1]}) still wins WITH crystal in ${r.moves} < par ${par}`;
      }
      if (r.won && r.moves <= par - 2 && !L._sol.star) {
        return `dropping action #${drop} (${flat[drop].raw.do ?? flat[drop].raw[1]}) wins in ${r.moves} << par ${par}`;
      }
    }
  }
  return null;
}

let failures = 0;
let checked = 0;
const seenNames = new Set();
const seenTrajCmd = new Map();

for (let i = 0; i < LEVELS.length; i++) {
  const ch = Math.floor(i / 10) + 1;
  if (filterCh && ch !== filterCh) continue;
  const L = LEVELS[i];
  checked++;
  const tag = `#${String(i + 1).padStart(3, '0')} [Ch.${String(ch).padStart(2, '0')}] ${L.name}`;
  const errs = [];

  if (seenNames.has(L.name)) errs.push('duplicate name');
  seenNames.add(L.name);

  const { count, H } = layoutMetrics(L);
  if (L.n.length !== count || L.m.length !== count || L.h.length !== count) errs.push(`bad digit array lengths (expected ${count})`);
  if (!L.star || L.star.length !== 2) errs.push('missing star');
  if (!L.tip || !L.help) errs.push('missing tip/help');
  for (let d = 0; d < count; d++) {
    if (L.m[d] - L.h[d] < 6 || L.m[d] + L.h[d] > H - 20) errs.push(`digit ${d} out of vertical bounds`);
  }

  // 1. No-op check
  const noop = runScript(L, [], 8);
  if (noop.won) errs.push('winnable with 0 moves!');

  // 2. Solution verification
  if (!L._sol || !L._sol.par) {
    errs.push('missing _sol.par');
  } else {
    const rPar = runScript(L, L._sol.par);
    if (!rPar.won) {
      errs.push(`parRun did NOT win (${rPar.failed || `timeout @ (${rPar.ball.x.toFixed(1)},${rPar.ball.y.toFixed(1)}) step ${rPar.stepIdx}/${rPar.totalSteps}`})`);
    } else if (rPar.moves > L.par) {
      errs.push(`parRun took ${rPar.moves} moves > par ${L.par}`);
    }

    const rStar = L._sol.star ? runScript(L, L._sol.star) : rPar;
    if (!L.split && !rPar.got && rStar.moves > L.par) errs.push("no verified crown route");
    if (!rStar.won || !rStar.got) {
      errs.push(`starRun failed (won=${rStar.won}, got=${rStar.got}, ${rStar.failed || `pos=(${rStar.ball.x.toFixed(1)},${rStar.ball.y.toFixed(1)}) step ${rStar.stepIdx}/${rStar.totalSteps}`})`);
    }

    if (strictAudit && rPar.won) {
      // 3. Dead portal check
      const hasWarp = !!(L.warp || (L.warps && L.warps.length));
      if (hasWarp && !rPar.warped && !rStar.warped) {
        errs.push('dead portal: warp defined but never triggered in par or star run');
      }

      // 4. Duplicate trajectory + command signature check
      const sig = `${rPar.traceKey}|${rPar.cmdKey}`;
      if (seenTrajCmd.has(sig)) {
        errs.push(`duplicate trajectory & commands of ${seenTrajCmd.get(sig)}`);
      } else {
        seenTrajCmd.set(sig, tag);
      }

      // 5. Under-par cheese check
      const cheese = findUnderParCheese(L, L._sol.par, L.par);
      if (cheese) errs.push(`cheese: ${cheese}`);
    }
  }

  if (errs.length) {
    failures++;
    console.error(`FAIL ${tag}: ${errs.join(' | ')}`);
  } else if (process.env.VERBOSE) {
    console.log(`PASS ${tag} (par=${L.par})`);
  }
}

console.log(`\nVerified ${checked} levels: ${checked - failures} passed, ${failures} failed.`);
if (!filterCh && checked !== 100) {
  console.error(`Expected 100 levels, found ${checked}!`);
  process.exit(1);
}
if (failures > 0) process.exit(1);
