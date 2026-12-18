// Headless deterministic physics engine for Prison 888 (classic 3-digit & 2x2 Tower).
// Zero DOM dependencies — runs identically in browser and Node verifier.

export const MASKS = [
  'abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg',
  'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'
];

export const R = 9;
export const D = 10;

export function layoutMetrics(L) {
  if (L.layout === 'tower') {
    const H = 496;
    const W = 90;
    const xs = [48, 222, 48, 222];
    const ex = L.exit ?? { x: 93, y: 449, top: false };
    const exitDigit = ex.digit ?? (ex.x < 180 ? (ex.top ? 0 : 2) : (ex.top ? 1 : 3));
    return { W, H, xs, bw: 84, bx: 138, exit: ex, exitDigit, count: 4 };
  }
  const H = 346;
  const W = 72;
  const xs = [12, 144, 276];
  const ex = L.exit ?? { x: 312, y: 299, top: false };
  const exitDigit = ex.digit ?? (ex.x < 100 ? 0 : ex.x < 220 ? 1 : 2);
  return { W, H, xs, bw: 60, bx: null, exit: ex, exitDigit, count: 3 };
}

export function segmentsFor(L, i) {
  const { W, xs } = layoutMetrics(L);
  const x = xs[i], m = L.m[i], h = L.h[i];
  return [
    [x, m - h, W, D],
    [x + W - D, m - h + 5, D, h],
    [x + W - D, m + 5, D, h],
    [x, m + h, W, D],
    [x, m + 5, D, h],
    [x, m - h + 5, D, h],
    [x, m, W, D],
  ];
}

export function buildWalls(L, digits) {
  const { W, H, xs, exit, exitDigit, count } = layoutMetrics(L);
  const all = [];
  const openBottom = new Set(L.openBottom ?? (L.layout === 'tower' ? [1, exit.top ? -1 : exitDigit] : [exit.top ? -1 : exitDigit]));
  const openTop = new Set(L.openTop ?? (exit.top ? [exitDigit] : []));

  const leftBound = L.layout === 'tower' ? 48 : 12;
  const rightBound = L.layout === 'tower' ? 312 : 348;

  for (let i = 0; i < count; i++) {
    const segs = segmentsFor(L, i);
    const mask = MASKS[digits[i]];
    for (let j = 0; j < 7; j++) {
      if (mask.includes('abcdefg'[j])) all.push(segs[j]);
    }
    const x = xs[i], y = L.m[i] + L.h[i];
    if (!openBottom.has(i)) {
      all.push([x, y, W, 11]);
    } else if (!exit.top && i === exitDigit) {
      const chuteH = Math.max(0, exit.y + 11 - y);
      if (x > leftBound) all.push([x, y, 10, chuteH]);
      if (x + W < rightBound) all.push([x + W - 10, y, 10, chuteH]);
    }
    if (exit.top && i === exitDigit) {
      const topY = L.m[i] - L.h[i];
      if (topY > exit.y + 36) {
        if (x > leftBound) all.push([x, exit.y + 36, 10, topY - (exit.y + 36)]);
        if (x + W < rightBound) all.push([x + W - 10, exit.y + 36, 10, topY - (exit.y + 36)]);
      }
    }
    if (openTop.has(i)) {
      // Nothing above — open ceiling path
    }
  }

  // Outer bounds (in tower mode, side rails frame the 2x2 shaft cleanly; right shaft guide aligns with b/c bars)
  if (L.layout === 'tower') {
    const gapTop = Math.min(L.m[0] + L.h[0], L.m[1] + L.h[1]);
    const gapBot = Math.max(L.m[2] - L.h[2], L.m[3] - L.h[3]) + 6;
    all.push(
      [312, 0, 48, H + 14],
      [0, 0, 48, H + 14],
      [302, gapTop, 10, Math.max(0, gapBot - gapTop)],
    );
  } else {
    all.push([348, 0, 12, H + 14], [0, 0, 12, H + 14]);
  }
  if (exit.top) {
    // Split ceiling around top exit digit so balls near outer edges enter cleanly
    const half = W / 2;
    const leftEdge = exit.x - half;
    const rightEdge = exit.x + half;
    if (leftEdge > 0) all.push([0, 0, leftEdge, 6]);
    if (rightEdge < 360) all.push([rightEdge, 0, 360 - rightEdge, 6]);
  } else {
    all.push([0, 0, 360, 6]);
  }

  // Optional static walls (e.g. floor dividers or guiding ledges)
  if (L.walls) {
    for (const w of L.walls) all.push(w);
  }

  // Classic lift shelf under first bridge when lift is on slot 0
  if (L.layout !== 'tower' && L.p[0] && L.p[0][0] === 'lift') {
    all.push([84, L.p[0][1], 60, 9]);
  }
  return all;
}

export function isManualBridge(p) {
  return p.type === 'arm' || p.type === 'pull' || p.type === 'launch';
}

export function surfaceY(p, x) {
  const w = p.w || 60;
  if (p.type === 'arm') {
    const span = Math.max(10, w - 20);
    return p.y + p.angle * Math.max(0, Math.min(1, (x - p.x - 10) / span));
  }
  return p.y + p.slope * Math.min(1, Math.max(-1, (x - p.x - w / 2) / (w / 3)));
}

export function createState(L) {
  const { W, xs, bw, bx } = layoutMetrics(L);
  const digits = L.n.slice();
  const sd = L.startDigit ?? 0;
  const g0 = L.g ?? 1;
  const dir0 = L.dir ?? 1;
  const startX = L.start ? L.start[0] : xs[sd] + W / 2;
  const startY = L.start
    ? L.start[1]
    : g0 > 0
      ? L.m[sd] + (L.low || 0) * L.h[sd] - R
      : L.m[sd] - (L.low ? 0 : L.h[sd]) + D + R;

  const bridges = (L.p || []).map((spec, j) => {
    const [type, y, to, customX, customW] = spec;
    const x = customX != null ? customX : (L.layout === 'tower' ? bx : xs[j] + W);
    const w = customW != null ? customW : bw;
    return {
      type, x, y, to, w,
      initial: y,
      slope: type === 'flip' ? to * 16 : 0,
      active: true,
      blink: false,
      phase: 0,
      compress: 0,
      side: type === 'arm' ? to : 1,
      angle: type === 'arm' ? to * 32 : 0,
      last: y,
    };
  });

  if (L.extra) {
    if (Array.isArray(L.extra[0])) {
      for (const e of L.extra) {
        if (e.length === 2) bridges.push({ type: 'rail', x: 84 + 132 * e[0], y: e[1], w: 60, slope: 0, active: true, compress: 0, last: e[1] });
        else bridges.push({ type: 'rail', x: e[0], y: e[1], w: e[2] ?? 60, slope: 0, active: true, compress: 0, last: e[1] });
      }
    } else {
      bridges.push({ type: 'rail', x: 84 + 132 * L.extra[0], y: L.extra[1], w: 60, slope: 0, active: true, compress: 0, last: L.extra[1] });
    }
  }

  const warps = L.warps ? L.warps.slice() : (L.warp ? [L.warp] : []);
  const used = digits.map(() => 0);

  return {
    L,
    digits,
    used,
    ball: { x: startX, y: startY, vx: 0, vy: 0, dir: dir0, g: g0, ride: -1 },
    bridges,
    walls: buildWalls(L, digits),
    warps,
    warpedMask: warps.map(() => false),
    warped: false,
    moves: 0,
    time: 0,
    won: false,
    got: false,
    fall: 0,
    turnCd: 0,
    gravCd: 0,
    warpCd: 0,
    flash: digits.map(() => 0),
  };
}

function resolveOverlapAfterChange(state) {
  const b = state.ball;
  for (let k = 0; k < 6; k++) {
    const hit = state.walls.find(
      ([x, y, w, h]) => b.x > x - R + 0.01 && b.x < x + w + R - 0.01 && b.y > y - R + 0.01 && b.y < y + h + R - 0.01
    );
    if (!hit) break;
    const [x, y, w, h] = hit;
    if (w > h) {
      b.y = b.y < y + h / 2 ? y - R : y + h + R;
      b.vy = 0;
    } else {
      b.x = b.x < x + w / 2 ? x - R : x + w + R;
      b.vx = 0;
    }
  }
}

export function changeDigit(state, i, emit) {
  const { L, ball, digits, used } = state;
  const { H } = layoutMetrics(L);
  if (state.won || state.fall || i < 0 || i >= digits.length) return false;
  if (!layoutMetrics(L).exit.top && ball.y > H - 62 && !L.allowLowTap) return false;
  if (L.caps && L.caps[i] != null && used[i] >= L.caps[i]) {
    emit?.('blocked', i);
    return false;
  }

  used[i]++;
  digits[i] = (digits[i] + 1) % 10;
  state.flash[i] = 1;

  if (L.links) {
    for (const link of L.links) {
      if (link[0] === i) {
        const target = link[1];
        const delta = link[2] ?? 1;
        digits[target] = (digits[target] + delta + 10) % 10;
        state.flash[target] = 1;
      }
    }
  }

  state.walls = buildWalls(L, digits);
  state.moves++;
  resolveOverlapAfterChange(state);
  emit?.('change', i);
  if (L.limit && state.moves > L.limit) {
    state.fall = 0.48;
    emit?.('fall', false);
  }
  return true;
}

export function tuneBridge(state, i, direction, emit) {
  const p = state.bridges[i];
  if (!p || state.won || state.fall || !isManualBridge(p)) return false;
  if (p.type === 'launch') {
    if (state.ball.ride !== i) {
      emit?.('launchWait', i);
      return false;
    }
    state.ball.vy = -450 * state.ball.g;
    state.ball.ride = -1;
    p.compress = 1;
    state.moves++;
    emit?.('launch', i);
    return true;
  }
  const side = direction || -p.side;
  if (side === p.side) return false;
  p.side = side;
  state.moves++;
  emit?.('tune', i, side);
  return true;
}

export function stepState(state, dt, hand, emit) {
  const { L, ball: b, bridges, walls } = state;
  const { H, exit } = layoutMetrics(L);

  for (let i = 0; i < state.flash.length; i++) {
    state.flash[i] = Math.max(0, state.flash[i] - dt * 5);
  }
  if (state.won) return;
  if (state.fall > 0) {
    state.fall -= dt;
    if (state.fall <= 0) {
      state.fall = 0;
      emit?.('restart');
    }
    return;
  }

  state.time += dt;
  if (state.turnCd > 0) state.turnCd -= dt;
  if (state.gravCd > 0) state.gravCd -= dt;
  if (state.warpCd > 0) state.warpCd -= dt;

  const oldY = b.g > 0 ? b.y + R : b.y - R;
  const prev = b.ride;
  b.ride = -1;

  for (let i = 0; i < bridges.length; i++) {
    const p = bridges[i];
    p.compress = Math.max(0, p.compress - dt * 4);
    p.last = surfaceY(p, b.x);
    if (p.type === 'arm' || p.type === 'pull') {
      const key = p.type === 'arm' ? 'angle' : 'y';
      let goal = p.type === 'arm' ? p.side * 32 : (p.side < 0 ? p.to : p.initial);
      if (hand && hand.i === i && Math.abs(hand.delta) >= 5) {
        goal = p.type === 'arm'
          ? Math.max(-32, Math.min(32, 32 * p.side + hand.delta))
          : Math.max(p.to, Math.min(p.initial, (p.side < 0 ? p.to : p.initial) + hand.delta));
      }
      p[key] += Math.max(-dt * 280, Math.min(dt * 280, goal - p[key]));
    }
    if (p.type === 'gate') {
      const phase = (state.time / 3.3) % 1;
      p.active = phase < 0.58;
      p.blink = phase > 0.42 && p.active;
      p.phase = phase;
    }
    if (p.type === 'lift') {
      p.y = p.initial + (p.to - p.initial) * Math.max(0, Math.min(1, 0.5 - 0.62 * Math.cos(state.time * 2.35 + (i ? 2.4 : -1.6))));
    }
    if (p.type === 'flip') {
      const d = p.to * (state.moves % 2 ? -1 : 1) * 16 - p.slope;
      p.slope += Math.sign(d) * Math.min(Math.abs(d), dt * 128);
    }
  }

  // Horizontal motion
  if (b.dir > 0) b.vx = Math.min(142, b.vx + 495 * dt);
  else b.vx = Math.max(-142, b.vx - 495 * dt);

  // Vertical motion (normal or inverted gravity)
  if (b.g > 0) b.vy = Math.min(b.vy + 870 * dt, 410);
  else b.vy = Math.max(b.vy - 870 * dt, -410);

  const oldX = b.x;
  b.x += b.vx * dt;
  for (let i = 0; i < walls.length; i++) {
    const [x, y, w, h] = walls[i];
    if (b.y > y - R + 0.001 && b.y < y + h + R - 0.001 && b.x > x - R && b.x < x + w + R) {
      b.x = oldX <= x + w / 2 ? x - R : x + w + R;
      b.vx = 0;
    }
  }

  b.y += b.vy * dt;

  // Bridge collisions
  for (let i = 0; i < bridges.length; i++) {
    const p = bridges[i];
    const pw = p.w || 60;
    if (!p.active || b.x < p.x || b.x > p.x + pw) continue;
    const top = surfaceY(p, b.x);
    if (b.g > 0) {
      const flipEdge = p.type === 'flip' && ((b.dir > 0 && b.x < p.x + 11) || (b.dir < 0 && b.x > p.x + pw - 11)) && Math.abs(oldY - top) < 10 && b.vy >= 0 && b.y + R >= top;
      if (prev === i || flipEdge || (oldY <= p.last + 0.05 && b.y + R >= top && b.vy >= 0)) {
        b.y = top - R;
        b.vy = 0;
        b.ride = i;
        if (p.type === 'spring' && ((b.dir > 0 && b.x > p.x + 14) || (b.dir < 0 && b.x < p.x + pw - 14))) {
          b.vy = -433;
          b.ride = -1;
          p.compress = 1;
          emit?.('spring', i);
        }
      }
    } else {
      const bot = top + 10;
      const lastBot = p.last + 10;
      if (prev === i || (oldY >= lastBot - 0.05 && b.y - R <= bot && b.vy <= 0)) {
        b.y = bot + R;
        b.vy = 0;
        b.ride = i;
        if (p.type === 'spring' && ((b.dir > 0 && b.x > p.x + 14) || (b.dir < 0 && b.x < p.x + pw - 14))) {
          b.vy = 433;
          b.ride = -1;
          p.compress = 1;
          emit?.('spring', i);
        }
      }
    }
  }

  // Vertical wall collisions
  for (let i = 0; i < walls.length; i++) {
    const [x, y, w, h] = walls[i];
    if (b.x > x - R + 0.001 && b.x < x + w + R - 0.001 && b.y > y - R + 0.001 && b.y < y + h + R - 0.001) {
      b.y = b.vy >= 0 ? y - R : y + h + R;
      if (Math.abs(b.vy) > 135 && b.vy * b.g > 0) {
        emit?.('bounce');
        b.vy *= -0.37;
      } else {
        b.vy = 0;
      }
      b.ride = -1;
    }
  }

  // Direction reversers (turn bumpers)
  if (L.turns && state.turnCd <= 0) {
    for (let i = 0; i < L.turns.length; i++) {
      const [tx, ty, toDir] = L.turns[i];
      if (Math.hypot(tx - b.x, ty - b.y) < 16) {
        const nextDir = toDir ?? -b.dir;
        if (nextDir !== b.dir) {
          b.dir = nextDir;
          b.vx = b.dir * 85;
          state.turnCd = 0.38;
          emit?.('turn', tx, ty, b.dir);
        }
        break;
      }
    }
  }

  // Gravity flip rings
  if (L.gravs && state.gravCd <= 0) {
    for (let i = 0; i < L.gravs.length; i++) {
      const [gx, gy, toG] = L.gravs[i];
      if (Math.hypot(gx - b.x, gy - b.y) < 17) {
        const nextG = toG ?? -b.g;
        if (nextG !== b.g) {
          b.g = nextG;
          b.vy = b.g * 35;
          b.ride = -1;
          state.gravCd = 0.45;
          emit?.('grav', gx, gy, b.g);
        }
        break;
      }
    }
  }

  // Portals / warps
  if (state.warps.length && state.warpCd <= 0) {
    for (let i = 0; i < state.warps.length; i++) {
      if (state.warpedMask[i]) continue;
      const [x, y, tx, ty, toDir] = state.warps[i];
      if (Math.hypot(x - b.x, y - b.y) < 17) {
        b.x = tx;
        b.y = ty;
        b.vy = 0;
        if (toDir) b.dir = toDir;
        b.vx = b.dir * 70;
        b.ride = -1;
        state.warpedMask[i] = true;
        state.warped = true;
        state.warpCd = 0.25;
        emit?.('warp', x, y, tx, ty);
        break;
      }
    }
  }

  // Crystal collection
  if (!state.got && L.star && Math.hypot(L.star[0] - b.x, L.star[1] - b.y) < 19) {
    state.got = true;
    emit?.('star');
  }

  // Win / fall check
  const { W } = layoutMetrics(L);
  const winHalf = W / 2;
  const topSpikes = exit.top || L.g < 0 || !!(L.gravs && L.gravs.length);
  if (exit.top) {
    if (b.y < exit.y + 34 && b.x >= exit.x - winHalf && b.x <= exit.x + winHalf) {
      state.won = true;
      emit?.('win');
    } else if (b.y > H - 9 || b.y < 16) {
      state.fall = 0.48;
      emit?.('fall', b.y < 16);
    }
  } else {
    if (b.y > exit.y && b.x >= exit.x - winHalf && b.x <= exit.x + winHalf) {
      state.won = true;
      emit?.('win');
    } else if (b.y > H - 9 || (topSpikes && b.y < 16)) {
      state.fall = 0.48;
      emit?.('fall', topSpikes && b.y < 16);
    }
  }
}
