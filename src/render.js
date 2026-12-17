import { MASKS, R, D, layoutMetrics, segmentsFor, isManualBridge } from './engine.js';
import { SKINS } from './chapters.js';

export const FONT = {
  P: [30, 27, 27, 30, 24, 24, 24],
  R: [30, 27, 27, 30, 28, 30, 27],
  I: [31, 14, 14, 14, 14, 14, 31],
  S: [15, 24, 24, 14, 3, 3, 30],
  O: [14, 27, 27, 27, 27, 27, 14],
  N: [25, 29, 29, 31, 23, 23, 19],
  8: [14, 27, 27, 14, 27, 27, 14],
};

export function createRng(initial = 888) {
  let seed = initial;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function drawLogo(logoCtx) {
  for (const offset of [5, 0]) {
    [...'PRISON888'].forEach((ch, i) => {
      FONT[ch].forEach((row, j) => {
        logoCtx.fillStyle = offset ? (i < 6 ? '#715bb5' : '#ad305d') : (i < 6 ? '#fff5dc' : '#ff6687');
        for (let b = 0; b < 5; b++) {
          if (row & (16 >> b)) logoCtx.fillRect(2 + i * 26 + (i >= 6 ? 7 : 0) + b * 4 + 6 - j, j * 3 + offset, 4, 3);
        }
      });
    });
  }
}

// Shared character renderer (radius ~9.7 centered at 0,0, facing right)
export function drawCharacter(c, skinIdx, { mood = 'idle', blink = false, t = 0, glow = true } = {}) {
  const s = SKINS[skinIdx] || SKINS[0];
  const [, fill, shade, , face] = s;
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const d = (x, y, rad, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill(); };
  const ln = (x1, y1, x2, y2, col, lw = 1.6) => {
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  };

  // Back accessories (ears / horns / fluttering ninja tails / halo)
  if (face === 'ninja') {
    const wave = Math.sin(t * 14) * 1.4;
    ln(-8, -3, -13.5, -5 + wave, '#ff4873', 2.2);
    ln(-8, -2, -13, -1 + wave * 0.7, '#ff4873', 1.8);
  } else if (face === 'cat') {
    c.fillStyle = shade;
    c.beginPath(); c.moveTo(-7.5, -4); c.lineTo(-9, -13); c.lineTo(-2, -8); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(2, -8); c.lineTo(8.5, -13); c.lineTo(7.5, -4); c.closePath(); c.fill();
    c.fillStyle = '#ffa4d8';
    c.beginPath(); c.moveTo(-6.5, -5.5); c.lineTo(-7.5, -10.5); c.lineTo(-3.5, -7.5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(3.5, -7.5); c.lineTo(7, -10.5); c.lineTo(6.5, -5.5); c.closePath(); c.fill();
  } else if (face === 'devil') {
    c.fillStyle = '#a61c4b';
    c.strokeStyle = '#ff6b8f';
    c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(-6, -6); c.lineTo(-9.5, -13.5); c.lineTo(-2.2, -8.5); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(2.2, -8.5); c.lineTo(9.5, -13.5); c.lineTo(6, -6); c.closePath(); c.fill(); c.stroke();
  } else if (face === 'cyclops') {
    ln(0, -9, 0, -13.5, '#60bfff', 1.5);
    d(0, -14.2, 2, '#fff59c');
  } else if (face === 'robot') {
    r(-1, -13.5, 2, 4.5, '#59e8aa');
    d(0, -14.2, 1.9, Math.sin(t * 8) > 0 ? '#74ffef' : '#ff6c9a');
  } else if (face === 'aurora') {
    c.save();
    c.strokeStyle = '#fff59d';
    c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(0, -12.5, 6.2, 1.9, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  // Body sphere (ghost has subtle wavy bottom + translucent shimmer)
  if (glow) {
    c.shadowBlur = 24;
    c.shadowColor = shade;
  }
  if (face === 'ghost') {
    c.fillStyle = shade;
    c.beginPath();
    c.arc(0, -0.5, 9.5, Math.PI, 0);
    c.lineTo(9.5, 7.5);
    for (let gx = 9.5; gx >= -9.5; gx -= 4.75) {
      c.lineTo(gx - 2.375, 9.6 + Math.sin(t * 10 + gx) * 1.1);
      c.lineTo(gx - 4.75, 6.8);
    }
    c.closePath();
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = fill;
    c.beginPath();
    c.arc(0, -1.2, 8.3, Math.PI, 0);
    c.lineTo(8.3, 6.2);
    c.lineTo(-8.3, 6.2);
    c.closePath();
    c.fill();
  } else {
    d(0, 0, 9.7, shade);
    c.shadowBlur = 0;
    d(0, -1, 8.9, fill);
  }
  c.shadowBlur = 0;

  // Gloss highlight
  r(-5, -7, 4.8, 1.9, '#ffffffb8');

  const happy = mood === 'happy';
  const panic = mood === 'panic';
  const air = mood === 'air';

  // Face features per character
  if (face === 'ninja') {
    // Headband across forehead
    r(-9.2, -5.8, 18.4, 3.2, '#222038');
    r(-9.2, -4.4, 18.4, 1.1, '#ff4873');
    // Sharp determined eyes
    for (const k of [-2.3, 4.1]) {
      if (happy) {
        ln(k - 1.5, -0.4, k, -2.2, '#1f1636', 1.6);
        ln(k, -2.2, k + 1.5, -0.4, '#1f1636', 1.6);
      } else {
        r(k - 1.4, -2, 2.8, blink ? 0.9 : (panic ? 3.2 : 2.1), '#1f1636');
        if (!blink) r(k - 0.5, -1.7, 1, 1, '#fff');
      }
    }
    // Lower face mask
    c.fillStyle = '#25223d';
    c.beginPath(); c.arc(0, 1.8, 7.6, 0.15, Math.PI - 0.15); c.fill();
  } else if (face === 'cool') {
    // Sleek dark pixel sunglasses + neon glint
    r(-6.8, -3.5, 6.2, 4.1, '#1d1330');
    r(1.6, -3.5, 6.6, 4.1, '#1d1330');
    r(-0.8, -2.4, 2.6, 1.5, '#1d1330');
    r(-5.6, -2.6, 2.4, 1.1, '#8cf7ff');
    r(2.8, -2.6, 2.4, 1.1, '#8cf7ff');
    if (panic) {
      d(1, 3.6, 2.1, '#4b1c3b');
    } else {
      ln(-1.5, 3.4, 3.8, 2.2, '#4b1c3b', 1.6);
    }
  } else if (face === 'cyclops') {
    // Giant expressive single eye
    d(1, -1.5, 4.7, '#ffffff');
    const py = panic ? -0.4 : air ? -2.4 : -1.4;
    if (blink && !panic) {
      ln(-2.5, -1.5, 4.5, -1.5, '#1c2b59', 1.8);
    } else {
      d(2.1, py, panic ? 1.6 : 2.4, '#1c2b59');
      d(2.8, py - 0.9, 0.9, '#ffffff');
    }
    if (happy) {
      c.beginPath(); c.arc(1, 4.2, 2.6, 0.2, Math.PI - 0.2);
      c.lineWidth = 1.5; c.strokeStyle = '#1c2b59'; c.stroke();
    } else if (panic || air) {
      d(1, 5.2, 1.7, '#1c2b59');
    } else {
      ln(-1, 5, 3, 5, '#1c2b59', 1.4);
    }
  } else if (face === 'cat') {
    for (const k of [-2.5, 4.1]) {
      if (happy || air) {
        ln(k - 1.5, -1, k, -2.9, '#3e1e54', 1.6);
        ln(k, -2.9, k + 1.5, -1, '#3e1e54', 1.6);
      } else {
        d(k, -1.7, blink ? 0.6 : (panic ? 2 : 1.5), '#3e1e54');
        if (!blink) d(k + 0.4, -2.2, 0.55, '#fff');
      }
    }
    // Cute cat 'w' mouth + whiskers
    ln(-1.4, 2.2, 0.3, 3.4, '#3e1e54', 1.3);
    ln(0.3, 3.4, 1.4, 2.2, '#3e1e54', 1.3);
    ln(1.4, 2.2, 3.1, 3.4, '#3e1e54', 1.3);
    ln(-8.2, 1.2, -5.2, 1.6, '#563175', 1);
    ln(-8.2, 3.3, -5.2, 2.9, '#563175', 1);
    ln(6.2, 1.6, 9, 1.2, '#563175', 1);
    ln(6.2, 2.9, 9, 3.3, '#563175', 1);
  } else if (face === 'pirate') {
    // Diagonal eyepatch strap + patch over left eye
    ln(-8, -6.2, 7.6, -0.8, '#23162d', 1.6);
    d(-2.3, -2, 2.8, '#23162d');
    // Good right eye
    if (happy || air) {
      ln(2.5, -1, 4.1, -2.9, '#3a1a28', 1.6);
      ln(4.1, -2.9, 5.7, -1, '#3a1a28', 1.6);
    } else {
      r(3.1, -3.2, 2.3, blink ? 0.9 : (panic ? 3.8 : 2.8), '#3a1a28');
    }
    // Cheeky toothy grin
    if (panic) {
      d(1, 3.5, 2.3, '#3a1a28');
    } else {
      c.beginPath(); c.arc(1, 1.6, 3.4, 0.15, Math.PI - 0.25);
      c.lineWidth = 1.6; c.strokeStyle = '#3a1a28'; c.stroke();
      r(1.5, 3.6, 1.7, 1.4, '#fff9e6');
    }
  } else if (face === 'robot') {
    // Dark LED visor bar
    r(-6.8, -4.2, 14.8, 5, '#13262d');
    const eyeCol = panic ? '#ff5c7c' : happy ? '#ffe866' : '#5bffea';
    if (!blink) {
      r(-4.5, -2.8, 3.2, 2.3, eyeCol);
      r(2.4, -2.8, 3.2, 2.3, eyeCol);
    } else {
      r(-4.5, -1.8, 3.2, 0.8, eyeCol);
      r(2.4, -1.8, 3.2, 0.8, eyeCol);
    }
    // Segmented digital mouth
    for (let mx = -3; mx <= 4; mx += 2.3) r(mx, 3.3, 1.4, 1.5, '#13262d');
  } else if (face === 'devil') {
    // Mischievous brows + eyes
    ln(-4.5, -4.4, -0.6, -2.8, '#461028', 1.5);
    ln(2.4, -2.8, 6.2, -4.4, '#461028', 1.5);
    for (const k of [-2.3, 4.1]) {
      r(k - 1, -2.2, 2.2, blink ? 0.9 : 2.7, '#461028');
    }
    c.beginPath(); c.arc(1, 1.4, 3.3, 0.15, Math.PI - 0.15);
    c.lineWidth = 1.5; c.strokeStyle = '#461028'; c.stroke();
    // Little fang
    r(2.4, 3.2, 1.4, 1.6, '#fff8f0');
  } else if (face === 'wizard') {
    // Starry eyes + blush
    for (const k of [-2.4, 4.1]) {
      if (happy || air) {
        r(k - 2, -2, 4, 1.2, '#ffe866');
        r(k - 0.6, -3.4, 1.2, 4, '#ffe866');
      } else {
        d(k, -1.6, blink ? 0.6 : 1.5, '#182459');
        if (!blink) d(k + 0.5, -2.2, 0.6, '#fff7a8');
      }
    }
    c.beginPath(); c.arc(1, 1.6, 2.8, 0.2, Math.PI - 0.2);
    c.lineWidth = 1.5; c.strokeStyle = '#182459'; c.stroke();
    // Pointed wizard hat on top
    c.fillStyle = '#4b63d6';
    c.strokeStyle = '#8fa8ff';
    c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(-9.4, -6.4); c.lineTo(9.4, -6.4); c.lineTo(6.6, -8.6); c.lineTo(-6.6, -8.6); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-6, -8.2); c.lineTo(1.5, -16.8); c.lineTo(6.2, -8.2); c.closePath(); c.fill(); c.stroke();
    r(-5.8, -8.8, 11.6, 1.7, '#ffd859');
    d(0.6, -12, 1.3, '#fff6a6');
  } else if (face === 'aurora') {
    // Sparkling anime star eyes
    for (const k of [-2.5, 4.1]) {
      d(k, -1.6, blink ? 0.7 : 2.1, '#4f1e4c');
      if (!blink) {
        r(k - 1.2, -2.1, 2.4, 0.9, '#fff9c4');
        r(k - 0.45, -2.9, 0.9, 2.4, '#fff9c4');
      }
    }
    r(-6.2, 1.1, 2.8, 1.8, '#ff7ab3');
    r(4.8, 1.1, 2.8, 1.8, '#ff7ab3');
    c.beginPath(); c.arc(1, 1.3, happy ? 3.5 : 2.6, 0.2, Math.PI - 0.2);
    c.lineWidth = 1.5; c.strokeStyle = '#4f1e4c'; c.stroke();
  } else if (face === 'ghost') {
    // Spooky-cute glowing dark hollow eyes + ooh mouth
    for (const k of [-2.4, 4]) {
      d(k, -1.8, panic ? 2.3 : 1.9, '#24184d');
      d(k + 0.5, -2.4, 0.7, '#d5ffff');
    }
    d(0.9, 2.8, happy ? 2.2 : 1.7, '#24184d');
  } else if (face === 'king') {
    // Regal smiling face + golden 3-point crown on top!
    for (const k of [-2.4, 4.1]) {
      if (happy || air) {
        ln(k - 1.6, -1, k, -3, '#4c2640', 1.65);
        ln(k, -3, k + 1.6, -1, '#4c2640', 1.65);
      } else {
        d(k, -1.7, blink ? 0.6 : 1.55, '#4c2640');
        if (!blink) d(k + 0.5, -2.2, 0.55, '#fff');
      }
    }
    r(-6, 1.2, 2.8, 1.7, '#ffa0b8');
    r(4.8, 1.2, 2.8, 1.7, '#ffa0b8');
    c.beginPath(); c.arc(1, 1.3, 3.1, 0.18, Math.PI - 0.18);
    c.lineWidth = 1.55; c.strokeStyle = '#4c2640'; c.stroke();
    // Golden crown with ruby gem
    c.fillStyle = '#ffd84d';
    c.beginPath();
    c.moveTo(-6.2, -7.2);
    c.lineTo(-6.8, -14.2);
    c.lineTo(-2.5, -10.8);
    c.lineTo(0.2, -15.4);
    c.lineTo(2.9, -10.8);
    c.lineTo(6.8, -14.2);
    c.lineTo(6.2, -7.2);
    c.closePath();
    c.fill();
    r(-6.2, -8.4, 12.4, 1.8, '#e39e25');
    d(0.2, -10.2, 1.3, '#ff3b73');
  } else {
    // Classic Soleil
    for (const k of [-2.5, 4]) {
      if (happy || air) {
        ln(k - 1.6, -1, k, -3, '#48203b', 1.65);
        ln(k, -3, k + 1.6, -1, '#48203b', 1.65);
      } else {
        r(k - 1, -3, 2.4, blink ? 1 : panic ? 4 : 3, '#42214a');
      }
    }
    if (panic || air) {
      d(1, 3, 2.4, '#53223d');
    } else {
      c.beginPath();
      c.arc(1, 1, happy ? 3.5 : 2.5, 0.2, Math.PI - 0.2);
      c.lineWidth = 1.5;
      c.strokeStyle = '#502140';
      c.stroke();
    }
    if (happy) { r(-6, 1, 3, 2, '#ff9371'); r(5, 1, 2, 2, '#ff9371'); }
  }
}

// Render a crisp miniature character portrait onto any <canvas> (for Mes billes & unlock popup)
export function renderSkinIcon(canvas, skinIdx, mood = 'idle') {
  const c = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  c.clearRect(0, 0, w, h);
  c.save();
  c.translate(w / 2, h * 0.58);
  const sc = Math.min(w, h) / 31;
  c.scale(sc, sc);
  drawCharacter(c, skinIdx, { mood, blink: false, t: 0.4, glow: false });
  c.restore();
}

export function createRenderer(ctx, rnd) {
  const sky = document.createElement('canvas');
  sky.width = 1080;
  sky.height = 954;
  const bg = sky.getContext('2d');
  bg.scale(3, 3);

  const stars = [];
  for (let i = 0; i < 200; i++) {
    stars.push([rnd() * 360, rnd() * 680 - 240, rnd() * 6.28]);
  }
  for (let row = 0; row < 2; row++) {
    for (let x = 0; x < 360;) {
      const w = 10 + Math.floor(rnd() * 8) * 3;
      const h = 16 + Math.floor(rnd() * 38) + (1 - row) * 20;
      bg.fillStyle = row ? '#161631' : '#342456';
      bg.fillRect(x, 300 - h, w, h + 18);
      if (rnd() < 0.42) bg.fillRect(x + w / 2, 287 - h, 2, 15);
      for (let j = x + 3; j < x + w - 3; j += 6) {
        for (let k = 305 - h; k < 300; k += 9) {
          if (rnd() < 0.38) {
            bg.fillStyle = rnd() < 0.15 ? '#e7929266' : '#9f7cf040';
            bg.fillRect(j, k, 2, 4);
          }
        }
      }
      x += w + 1;
    }
  }

  const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const disk = (x, y, r, c) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); };
  const line = (x, y, x2, y2, c, w = 2) => {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
  };

  function bar([x, y, w, h], active, flash) {
    ctx.save();
    ctx.translate(x, y);
    if (h > w) { ctx.translate(w, 0); ctx.rotate(Math.PI / 2); [w, h] = [h, w]; }
    ctx.scale(1, 10 / 12);
    ctx.beginPath();
    ctx.moveTo(1, 6); ctx.lineTo(7, 0); ctx.lineTo(w - 7, 0);
    ctx.lineTo(w - 1, 6); ctx.lineTo(w - 7, 12); ctx.lineTo(7, 12);
    ctx.closePath();
    if (active) {
      ctx.shadowColor = '#ff315c';
      ctx.shadowBlur = 23;
      ctx.fillStyle = flash > 0.5 ? '#ffced2' : '#ff527b';
      ctx.fill();
      ctx.shadowBlur = 0;
      rect(8, 1, w - 16, 2, '#ffadac');
      rect(8, 10, w - 16, 2, '#da305e');
    } else {
      ctx.fillStyle = '#59406e66';
      ctx.fill();
    }
    ctx.restore();
  }

  function handBridge(p, bridges, hand) {
    const x = p.x, w = p.w || 60;
    let y = p.y;
    const arm = p.type === 'arm', spring = p.type === 'launch';
    const peach = '#ffab58', at = bridges.indexOf(p), pull = hand?.i === at;
    ctx.save();
    if (spring) {
      const down = p.compress * 13 + (pull ? Math.min(16, Math.max(0, hand.delta / 2)) : 0);
      y += down;
      for (const j of [w * 0.27, w * 0.73]) {
        for (let k = 0; k < 6; k++) {
          line(x + j + (k % 2 ? 5 : -5), y + 7 + (29 - down) * k / 6, x + j + (k % 2 ? -5 : 5), y + 7 + (29 - down) * (k + 1) / 6, peach, 3);
        }
      }
      rect(x + 4, p.y + 36, w - 8, 5, '#ca6040');
    } else {
      const u = arm ? x + w - 10 : x + w / 2;
      const a = arm ? p.y - 32 : p.to;
      const b = arm ? p.y + 32 : p.initial;
      if (!arm) for (const k of [8, w - 10]) rect(x + k, a, 2, b - a, '#935f68');
      for (let j = a; j <= b; j += 9) rect(u - 1, j, 2, 5, '#eda264');
      const dotY = Math.abs(y + (arm ? p.angle : 0) - a) < 10 ? b : a;
      disk(u, dotY, 5, '#916365');
      disk(u, dotY, 2, peach);
    }
    const end = arm ? y + p.angle : y;
    const path = (off, c, lw) => {
      line(x, y + off, x + 10, y + off, c, lw);
      line(x + 9, y + off, x + w - 9, end + off, c, lw);
      line(x + w - 10, end + off, x + w, end + off, c, lw);
    };
    path(5, '#923e35', 10);
    path(2, peach, 4);
    if (arm) { disk(x + 8, y + 4, 6, peach); disk(x + 8, y + 4, 3, '#562039'); }
    const hx = x + (arm ? w - 11 : w / 2), hy = end + 6;
    ctx.shadowColor = '#ff913a';
    ctx.shadowBlur = pull ? 35 : 13;
    disk(hx, hy, 11, pull ? '#ffeaba' : peach);
    ctx.shadowBlur = 0;
    for (const dir of [-1, 1]) {
      for (let k = -3; k <= 3; k++) rect(hx + k - 1, hy + dir * (6 - Math.abs(k)) - 1, 2, 2, '#602537');
    }
    ctx.restore();
  }

  function paintBridge(p, state, hand) {
    if (isManualBridge(p)) return handBridge(p, state.bridges, hand);
    const { x, type, slope: s } = p;
    const w = p.w || 60;
    let y = p.y;
    const c = { rail: '#b9b4e8', flip: '#63baff', spring: '#ffe267', gate: '#66f6d4', lift: '#c58bff' }[type];
    ctx.save();
    if (type === 'lift') {
      if (state.L.layout !== 'tower' && x === 84) {
        rect(x, p.initial, w, 9, '#453a69');
        rect(x, p.initial, w, 2, '#ac8dd2');
      }
      for (const i of [x + 9, x + w - 11]) {
        rect(i, Math.min(p.to, p.initial), 2, Math.abs(p.initial - p.to), '#70499f');
        for (let j = Math.min(p.to, p.initial); j <= Math.max(p.to, p.initial); j += 12) rect(i - 1, j, 4, 3, c);
      }
    }
    if (type === 'gate') {
      rect(x, y + 15, w, 2, '#345367');
      rect(x, y + 15, w * (p.active ? 1 - p.phase / 0.58 : (p.phase - 0.58) / 0.42), 2, c);
      if (!p.active) {
        for (let j = 0; j < w; j += 10) rect(x + j, y, 6, 2, '#549197');
        ctx.restore();
        return;
      }
      if (p.blink) ctx.globalAlpha = 0.55 + 0.4 * Math.sin(state.time * 46);
    }
    if (type === 'spring') {
      for (const i of [x + w * 0.2, x + w * 0.63]) {
        for (let j = 0; j < 4; j++) rect(i + 4 * (j % 2), y + 8 + j * 4, 9, 3, '#ec9046');
      }
      rect(x + 5, y + 24, w - 10, 5, '#be6c45');
      y += p.compress * 9;
    }
    if (type === 'flip') {
      for (const [u, v] of [[x, y - s], [x + w - 11, y + s]]) {
        rect(u, v, 11, 9, '#282444');
        rect(u, v, 11, 4, c);
      }
      disk(x + w / 2, y + 10, 12, '#233c77');
      disk(x + w / 2, y + 11, 5, c);
    }
    ctx.translate(x + w / 2, y);
    ctx.rotate(Math.atan2(s, w / 3));
    const hw = Math.hypot(s, s ? w / 3 : w / 2);
    rect(-hw, 0, hw * 2, 10, '#282444');
    rect(-hw, 0, hw * 2, 4, c);
    for (let j = -hw + 4; j < hw - 3; j += 9) rect(j, 5, 4, 3, c);
    ctx.restore();
    if (type === 'spring' || type === 'lift') {
      for (let k = -3; k <= 3; k++) rect(x + w / 2 - 1 + 2 * k, y - 14 + Math.abs(k) * 2, 3, 3, c);
    }
  }

  function drawPortals(state, t) {
    if (!state.warps.length) return;
    ctx.save();
    for (const w of state.warps) {
      for (let i = 0; i < 4; i += 2) {
        const x = w[i], y = w[i + 1];
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((i ? 1 : -1) * t * 2.7);
        ctx.shadowBlur = 18;
        ctx.shadowColor = '#995aff';
        disk(0, 0, 14, '#291243');
        ctx.shadowBlur = 0;
        for (let n = 0; n < 3; n++) {
          ctx.beginPath();
          ctx.arc(0, 0, 12, n * 2.094, n * 2.094 + 1.6);
          ctx.strokeStyle = '#d591ff';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        ctx.restore();
        for (let j = -3; j <= 3; j++) rect(x + 2 - Math.abs(j) * 1.5, y + j * 1.6 - 1, 3, 2, '#f5d6ff');
      }
    }
    ctx.restore();
  }

  function drawTurns(L, t) {
    if (!L.turns) return;
    ctx.save();
    for (const [x, y, toDir] of L.turns) {
      const d = toDir ?? -1;
      const pulse = 1 + 0.08 * Math.sin(t * 5);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = '#ffbe55';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#332040';
      ctx.beginPath();
      ctx.moveTo(0, -13); ctx.lineTo(13, 0); ctx.lineTo(0, 13); ctx.lineTo(-13, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffbe55';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.shadowBlur = 0;
      for (const off of [-3, 3]) {
        line(off - d * 2, -5, off + d * 3, 0, '#ffe699', 2.2);
        line(off + d * 3, 0, off - d * 2, 5, '#ffe699', 2.2);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawGravs(L, t) {
    if (!L.gravs) return;
    ctx.save();
    for (const [x, y, toG] of L.gravs) {
      ctx.save();
      ctx.translate(x, y);
      ctx.shadowColor = '#5be7ff';
      ctx.shadowBlur = 18;
      disk(0, 0, 14, '#182447');
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(0, 0, 12, t * 2, t * 2 + Math.PI * 0.85);
      ctx.strokeStyle = '#5be7ff';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 12, t * 2 + Math.PI, t * 2 + Math.PI * 1.85);
      ctx.strokeStyle = '#ff72c6';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      const arrowDir = toG ?? -1;
      line(0, -6 * arrowDir, 0, 6 * arrowDir, '#ffffff', 2);
      line(-4, 2 * arrowDir, 0, 6 * arrowDir, '#ffffff', 2);
      line(4, 2 * arrowDir, 0, 6 * arrowDir, '#ffffff', 2);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawLinks(L, flash) {
    if (!L.links) return;
    const { W, xs } = layoutMetrics(L);
    ctx.save();
    L.links.forEach(([a, b, delta], idx) => {
      const ax = xs[a] + W / 2, ay = L.m[a] + L.h[a] + 10;
      const bx = xs[b] + W / 2, by = L.m[b] + L.h[b] + 10;
      const lit = flash[a] > 0.2 || flash[b] > 0.2;
      const col = lit ? '#ffda7a' : (delta < 0 ? '#68e2ff' : '#ff82c4');
      const bend = 22 + (idx % 3) * 14 + (a > b ? 10 : 0);
      const cx = (ax + bx) / 2, cy = Math.max(ay, by) + bend;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = lit ? col : col + 'aa';
      ctx.lineWidth = lit ? 2.6 : 1.9;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(cx, cy, bx, by);
      ctx.stroke();
      ctx.restore();
      // Midpoint arrow + sign indicator (t = 0.5 on quadratic Bezier)
      const mx = 0.25 * ax + 0.5 * cx + 0.25 * bx;
      const my = 0.25 * ay + 0.5 * cy + 0.25 * by;
      const ang = Math.atan2(by - ay, bx - ax);
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(6, 0); ctx.lineTo(-4, -4.5); ctx.lineTo(-4, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = col;
      ctx.fillText(delta < 0 ? '-1' : '+1', mx, my + 12);
    });
    ctx.restore();
  }

  function drawCrystal(L, t) {
    const [x, y] = L.star;
    ctx.save();
    ctx.translate(x, y + Math.sin(4 * t) * 1.6);
    ctx.shadowColor = '#48eaff';
    ctx.shadowBlur = 21;
    ctx.fillStyle = '#57ffea';
    ctx.beginPath();
    ctx.moveTo(-10, -3); ctx.lineTo(-5, -9); ctx.lineTo(5, -9); ctx.lineTo(10, -3); ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#379aff';
    ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(10, -3); ctx.lineTo(0, 10); ctx.fill();
    ctx.fillStyle = '#75edff';
    ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(4, -3); ctx.lineTo(0, 10); ctx.fill();
    rect(-5, -7, 6, 3, '#fff');
    ctx.restore();
  }

  function drawTrail(trail, skin, g, t) {
    const style = SKINS[skin]?.[5] || 'spark';
    const baseFill = SKINS[skin]?.[1] || '#ffe367';
    const baseShade = SKINS[skin]?.[2] || '#ffad2e';
    for (let i = 0; i < trail.length; i++) {
      const [tx, ty] = trail[i];
      const frac = (i + 1) / trail.length;
      const rad = i * 0.72;
      ctx.save();
      ctx.globalAlpha = frac * 0.55;
      if (style === 'pixel' || style === 'matrix') {
        const sz = Math.max(2, rad * 1.35);
        rect(tx - sz / 2, ty - sz / 2, sz, style === 'matrix' ? sz * 1.4 : sz, style === 'matrix' ? '#5dff9e' : baseFill);
      } else if (style === 'bubble') {
        ctx.strokeStyle = '#9cf5ff';
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(tx, ty, Math.max(1.5, rad * 0.9), 0, Math.PI * 2); ctx.stroke();
      } else if (style === 'star' || style === 'magic' || style === 'royal') {
        const col = style === 'royal' ? (i % 2 ? '#ffe56b' : '#74f6ff') : (style === 'magic' ? (i % 2 ? '#8cb8ff' : '#ffe56b') : '#ebbfff');
        const sz = Math.max(1.5, rad * 0.85);
        rect(tx - sz, ty - 0.8, sz * 2, 1.6, col);
        rect(tx - 0.8, ty - sz, 1.6, sz * 2, col);
      } else if (style === 'rainbow') {
        const hue = (t * 220 + i * 36) % 360;
        disk(tx, ty, rad * 0.95, `hsl(${hue},95%,68%)`);
      } else if (style === 'mint') {
        line(tx - rad, ty - rad * 0.4, tx + rad, ty + rad * 0.4, '#6bffd6', 2);
      } else if (style === 'fire' || style === 'flame') {
        disk(tx, ty + (1 - frac) * 2, rad * 0.9, i % 2 ? '#ff6a38' : '#ffd159');
      } else if (style === 'ghost') {
        disk(tx, ty, rad * 1.05, '#c8f8ff');
      } else {
        disk(tx, ty, rad, g < 0 ? '#69e7ff' : baseShade);
      }
      ctx.restore();
    }
  }

  function drawBall(state, trail, skin, t) {
    const { x, y, vy, g, dir } = state.ball;
    drawTrail(trail, skin, g, t);
    trail.push([x, y]);
    if (trail.length > 10) trail.shift();
    const panic = vy * g > 250;
    const air = vy * g < -115;
    const happy = state.got && !panic;
    const mood = panic ? 'panic' : air ? 'air' : happy ? 'happy' : 'idle';
    const blink = t % 3.2 < 0.1;
    ctx.save();
    ctx.translate(x, y);
    const squash = Math.min(0.18, Math.abs(vy) / 2300);
    ctx.scale(dir * (1 - squash), g * (1 + squash));
    drawCharacter(ctx, skin, { mood, blink, t, glow: true });
    ctx.restore();
  }

  function drawExit(exit, H, W, t) {
    const ex = exit.x;
    const half = Math.max(28, Math.round(W / 2 - 7));
    if (exit.top) {
      for (let i = 0; i < 2; i++) {
        const y = 62 - 10 * i - 2 * Math.sin(t * 4);
        for (let k = -3; k <= 3; k++) rect(ex - 1 + k * 2, y + Math.abs(k) * 2, 3, 3, '#6af6ca');
      }
      ctx.save();
      ctx.shadowColor = '#58fbd5';
      ctx.shadowBlur = 29;
      rect(ex - half, 0, half * 2, 36, '#60ffd3');
      rect(ex - half + 6, 36, half * 2 - 12, 6, '#60ffd3');
      ctx.restore();
      rect(ex - half + 5, 0, half * 2 - 10, 32, '#155356');
      rect(ex - half + 11, 32, half * 2 - 22, 6, '#155356');
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#83ffe1';
      ctx.fillText('SORTIE', ex, 22);
      return;
    }
    for (let i = 0; i < 2; i++) {
      const y = exit.y - 24 + 10 * i + 2 * Math.sin(t * 4);
      for (let k = -3; k <= 3; k++) rect(ex - 1 + k * 2, y - Math.abs(k) * 2, 3, 3, '#6af6ca');
    }
    ctx.save();
    ctx.shadowColor = '#58fbd5';
    ctx.shadowBlur = 29;
    rect(ex - half, exit.y + 6, half * 2, H - (exit.y + 6), '#60ffd3');
    rect(ex - half + 6, exit.y, half * 2 - 12, 6, '#60ffd3');
    ctx.restore();
    rect(ex - half + 5, exit.y + 10, half * 2 - 10, H - (exit.y + 10) + 1, '#155356');
    rect(ex - half + 11, exit.y + 5, half * 2 - 22, 6, '#155356');
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#83ffe1';
    ctx.fillText('SORTIE', ex, exit.y + 27);
  }

  function draw({ state, hand, specks, rings = [], trail, skin, shake = 0, nightMode = false, playX = 0, playY = 0, viewW = 360, viewH = 346, t }) {
    const { L } = state;
    const { W, H, xs, exit, exitDigit, count } = layoutMetrics(L);
    const openBottom = new Set(L.openBottom ?? (L.layout === 'tower' ? [1, exit.top ? -1 : exitDigit] : [exit.top ? -1 : exitDigit]));

    const clamp = v => Math.max(0, Math.min(1, v));
    const sg = ctx.createLinearGradient(0, 0, 0, viewH);
    sg.addColorStop(0, playY > 0 ? '#0d0a20' : '#100f29');
    if (playY > 0) sg.addColorStop(clamp(playY / viewH), '#141130');
    sg.addColorStop(clamp((playY + H * 0.58) / viewH), '#262052');
    sg.addColorStop(clamp((playY + H * 0.83) / viewH), '#563172');
    sg.addColorStop(clamp((playY + H) / viewH), '#221839');
    if (viewH > playY + H) sg.addColorStop(1, '#0d0a20');
    rect(0, 0, viewW, viewH, sg);

    for (const [x, y, a] of stars) {
      const sy = playY + y;
      if (sy < -4 || sy > playY + H - 60) continue;
      ctx.globalAlpha = 0.46 + 0.32 * Math.sin(a + t * 1.7);
      const sx = playX + x;
      rect(sx, sy, 1.4, 1.4, '#ecdffd');
      if (a < 0.6) { rect(sx - 2, sy, 5, 1, '#edd5ff'); rect(sx, sy - 2, 1, 5, '#edd5ff'); }
    }
    ctx.globalAlpha = 1;

    ctx.save();
    const sxOff = shake > 0.1 ? (Math.sin(t * 97) * shake) : 0;
    const syOff = shake > 0.1 ? (Math.cos(t * 113) * shake) : 0;
    ctx.translate(playX + sxOff, playY + syOff);
    ctx.drawImage(sky, -playX, H - 346, viewW, 346);

    // Subtle tower shaft frame & mid-floor beam on 2x2 Tower levels
    if (L.layout === 'tower') {
      for (const sx of [42, 312]) {
        rect(sx, 8, 6, H - 16, '#261e44');
        rect(sx + (sx < 180 ? 4 : 0), 8, 2, H - 16, '#5f5291');
      }
      for (let x = 48; x < 312; x += 18) rect(x, 228, 9, 2, '#5a4a8a55');
    }

    drawLinks(L, state.flash);
    for (const p of state.bridges) paintBridge(p, state, hand);
    drawPortals(state, t);
    drawTurns(L, t);
    drawGravs(L, t);

    // Optional static guide walls
    if (L.walls) {
      for (const [wx, wy, ww, wh] of L.walls) {
        rect(wx, wy, ww, wh, '#3d355d');
        rect(wx, wy, ww, Math.min(3, wh), '#968cc0');
      }
    }

    // Digits, shelves, and exit chutes
    const leftBound = L.layout === 'tower' ? 48 : 12;
    const rightBound = L.layout === 'tower' ? 312 : 348;
    for (let i = 0; i < count; i++) {
      const x = xs[i], y = L.m[i] + L.h[i];
      if (!openBottom.has(i)) {
        rect(x, y, W, 12, '#423961');
        rect(x, y, W, 3, '#a399c7');
        for (let j = x + 3; j < x + W - 2; j += 10) rect(j, y + 6, 5, 3, '#211d37');
      } else if (!exit.top && i === exitDigit) {
        const ch = Math.max(0, exit.y + 11 - y);
        if (x > leftBound) { rect(x, y, 10, ch, '#233d4d'); rect(x + 3, y, 4, ch, '#41807d'); }
        if (x + W < rightBound) { rect(x + W - 10, y, 10, ch, '#233d4d'); rect(x + W - 7, y, 4, ch, '#41807d'); }
      }
      if (exit.top && i === exitDigit) {
        const topY = L.m[i] - L.h[i];
        if (topY > exit.y + 36) {
          if (x > leftBound) { rect(x, exit.y + 36, 10, topY - (exit.y + 36), '#233d4d'); rect(x + 3, exit.y + 36, 4, topY - (exit.y + 36), '#41807d'); }
          if (x + W < rightBound) { rect(x + W - 10, exit.y + 36, 10, topY - (exit.y + 36), '#233d4d'); rect(x + W - 7, exit.y + 36, 4, topY - (exit.y + 36), '#41807d'); }
        }
      }
      segmentsFor(L, i).forEach((seg, j) => {
        bar(seg, MASKS[state.digits[i]].includes('abcdefg'[j]), state.flash[i]);
      });

      // Cap badge if limited moves on this digit
      if (L.caps && L.caps[i] != null) {
        const rem = Math.max(0, L.caps[i] - state.used[i]);
        const bx = x + W / 2, by = y + (openBottom.has(i) ? 14 : 6);
        rect(bx - 13, by - 7, 26, 13, rem > 0 ? '#2b1e48' : '#3a1b34');
        ctx.strokeStyle = rem > 0 ? '#ff82c4' : '#795472';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx - 13, by - 7, 26, 13);
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = rem > 0 ? '#ffd8ec' : '#9c7896';
        ctx.fillText(rem > 0 ? '×' + rem : 'FIXE', bx, by + 3);
      }
    }

    // Bottom spikes (leaving a clean opening around bottom exit)
    const exitHalf = Math.max(28, Math.round(W / 2 - 7));
    for (let x = 0; x < 360; x += 12) {
      if (!exit.top && x + 12 > exit.x - exitHalf && x < exit.x + exitHalf) continue;
      rect(x, H - 7, 12, 7, '#85234c');
      for (let i = 0; i < 5; i++) rect(x + i, H - 7 - i * 2, 11 - i * 2, 2, '#ef557c');
    }

    // Ceiling spikes on all gravity-flip levels (leaving opening around top exit if any)
    const topSpikes = exit.top || L.g < 0 || !!(L.gravs && L.gravs.length);
    if (topSpikes) {
      const startX = L.layout === 'tower' ? 48 : 0;
      const endX = L.layout === 'tower' ? 312 : 360;
      for (let x = startX; x < endX; x += 12) {
        if (exit.top && x + 12 > exit.x - exitHalf && x < exit.x + exitHalf) continue;
        rect(x, 0, 12, 7, '#85234c');
        for (let i = 0; i < 5; i++) rect(x + i, 7 + i * 2, 11 - i * 2, 2, '#ef557c');
      }
    }

    drawExit(exit, H, W, t);

    // Lower deck extension below playfield in mobile portrait
    if (viewH > playY + H) {
      const ext = viewH - playY - H;
      const dg = ctx.createLinearGradient(0, H, 0, H + ext);
      dg.addColorStop(0, '#17112e');
      dg.addColorStop(0.55, '#110d26');
      dg.addColorStop(1, '#0d0a20');
      rect(-playX, H, viewW, ext, dg);
      if (!exit.top) {
        if (exit.x - exitHalf > -playX) rect(-playX, H, exit.x - exitHalf + playX, 3, '#581c3e');
        if (exit.x + exitHalf < viewW - playX) rect(exit.x + exitHalf, H, viewW - playX - (exit.x + exitHalf), 3, '#581c3e');
        const fadeH = Math.min(90, ext);
        const eg = ctx.createLinearGradient(0, H, 0, H + fadeH);
        eg.addColorStop(0, '#60ffd366'); eg.addColorStop(1, '#60ffd300');
        rect(exit.x - exitHalf, H, 5, fadeH, eg);
        rect(exit.x + exitHalf - 5, H, 5, fadeH, eg);
        const ig = ctx.createLinearGradient(0, H, 0, H + fadeH);
        ig.addColorStop(0, '#155356aa'); ig.addColorStop(1, '#15535600');
        rect(exit.x - exitHalf + 5, H, exitHalf * 2 - 10, fadeH, ig);
      } else {
        rect(-playX, H, viewW, 3, '#581c3e');
      }
    }

    if (!state.got && L.star) drawCrystal(L, t);
    if (state.fall > 0) {
      rect(74, H / 2 - 28, 212, 42, '#171530ee');
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd2dd';
      ctx.fillText('Nouvel essai !', 180, H / 2 - 2);
    }
    if (!state.won) drawBall(state, trail, skin, t);
    // Expanding neon shockwave rings
    for (const rg of rings) {
      const p = 1 - rg.l / rg.maxL;
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.85);
      ctx.strokeStyle = rg.c;
      ctx.lineWidth = Math.max(1, 3 * (1 - p));
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r + (rg.maxR - rg.r) * p, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of specks) {
      ctx.globalAlpha = Math.min(1, p.l * 5);
      rect(p.x, p.y, p.sz || 3, p.sz || 3, p.c);
    }
    ctx.globalAlpha = 1;
    // Optional Daily Challenge "Mode Nuit" neon spotlight around the ball
    if (nightMode && !state.won) {
      const bx = state.ball.x, by = state.ball.y;
      const ng = ctx.createRadialGradient(bx, by, 34, bx, by, 128);
      ng.addColorStop(0, 'rgba(9,6,23,0)');
      ng.addColorStop(0.65, 'rgba(9,6,23,0.42)');
      ng.addColorStop(1, 'rgba(9,6,23,0.88)');
      rect(-playX, -playY, viewW, viewH, ng);
      // Keep exit softly visible through the dark
      ctx.save();
      ctx.globalAlpha = 0.72;
      drawExit(exit, H, W, t);
      ctx.restore();
    }
    ctx.restore();
  }

  return { draw };
}

export function createHeroRenderer(artCtx, rnd) {
  const scape = document.createElement('canvas');
  scape.width = 760;
  scape.height = 620;
  artCtx.scale(2, 2);

  function skyline() {
    const c = scape.getContext('2d');
    c.scale(2, 2);
    const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const grad = c.createLinearGradient(0, 0, 0, 310);
    [[0, '#2c1f4900'], [0.32, '#36215d'], [0.61, '#793780'], [0.74, '#fa7392'], [0.92, '#41205f'], [1, '#23153700']]
      .forEach(([v, col]) => grad.addColorStop(v, col));
    r(0, 0, 380, 310, grad);
    for (let i = 0; i < 95; i++) {
      const x = rnd() * 380, y = rnd() * 201;
      r(x, y, 1.8, 1.8, '#ffd7fa99');
      if (i % 10 === 0) { r(x - 3, y, 8, 2, '#ffecbd'); r(x, y - 3, 2, 8, '#ffecbd'); }
    }
    for (let y = 0; y < 125; y += 4) {
      const w = Math.sqrt(90 * 90 - (y - 90) ** 2);
      r(190 - w, 131 + y, w * 2, y < 55 ? 4 : 2.6, '#ffcb7955');
    }
    for (let k = 0; k < 3; k++) {
      let x = 0;
      while (x < 380) {
        const w = Math.floor(rnd() * 16) + 12 + k * 5;
        const base = 248 + k * 23;
        const y = base - 18 - Math.floor((0.33 + Math.abs(x - 190) / 180) * rnd() * 85);
        const col = ['#533065', '#362355', '#191331'][k];
        r(x, y, w, base - y, col);
        r(x + 3, y - 5, w / 2, 5, col);
        if (rnd() < 0.42) { r(x + 5, y - 23, 2, 20, col); r(x + 4, y - 24, 4, 3, '#ff90ae'); }
        for (let j = x + 3; j < x + w - 3; j += 6) {
          for (let t = y + 5; t < base - 4; t += 8) {
            if (rnd() < 0.49) r(j, t, 3, 4, rnd() < 0.3 ? '#ffc989bb' : '#af91f268');
          }
        }
        x += w;
      }
    }
    c.save();
    c.translate(190, 0);
    c.transform(1, 0, -0.08, 1, 7, 0);
    c.imageSmoothingEnabled = false;
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 7; j++) {
        const val = FONT['PRISON'[i]][j];
        for (let b = 0; b < 5; b++) {
          if (val & (16 >> b)) {
            const x = -157 + i * 54 + b * 9, y = 23 + j * 9;
            r(x, y + 8, 9, 10, '#231530');
            r(x, y + 5, 9, 9, '#9871ce');
            r(x, y, 9, 9, j < 4 ? '#fff9df' : '#ffedcd');
          }
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = i * 84 - 117;
      for (const [left, top, w, h] of [[0, 0, 66, 14], [0, 52, 66, 14], [0, 104, 66, 14], [0, 7, 14, 52], [52, 7, 14, 52], [0, 59, 14, 52], [52, 59, 14, 52]]) {
        c.save();
        c.translate(x + left + 0.5, 107 + top);
        let rw = w, rh = h;
        if (rw < rh) { c.translate(rw, 0); c.rotate(Math.PI / 2); [rw, rh] = [rh, rw]; }
        c.beginPath();
        c.moveTo(1, 7); c.lineTo(8, 0); c.lineTo(rw - 8, 0);
        c.lineTo(rw - 1, 7); c.lineTo(rw - 8, 14); c.lineTo(8, 14);
        c.closePath();
        c.shadowColor = '#ff306f'; c.shadowBlur = 27; c.fillStyle = '#ff4879'; c.fill();
        c.shadowBlur = 0;
        r(9, 1, rw - 18, 3, '#ffadab');
        r(9, 11, rw - 18, 2, '#dd2059');
        c.restore();
      }
    }
    c.restore();
    const fade = c.createLinearGradient(0, 230, 0, 299);
    fade.addColorStop(0, '#1c173700'); fade.addColorStop(1, '#1c1737');
    r(0, 230, 380, 67, fade);
    c.globalCompositeOperation = 'destination-in';
    const edge = c.createLinearGradient(0, 0, 380, 0);
    [[0, 0], [0.09, 1], [0.91, 1], [1, 0]].forEach(([x, a]) => edge.addColorStop(x, 'rgba(0,0,0,' + a + ')'));
    r(0, 0, 380, 310, edge);
    const bottom = c.createLinearGradient(0, 260, 0, 310);
    bottom.addColorStop(0, '#000'); bottom.addColorStop(1, '#0000');
    r(0, 0, 380, 310, bottom);
  }

  function hero(t, skin, reduced) {
    if (reduced) t = 1.5;
    artCtx.clearRect(0, 0, 380, 310);
    artCtx.drawImage(scape, 0, 0, 380, 310);
    const c = artCtx, [, fill, shade] = SKINS[skin];
    const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const ball = (x, y, a, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, a, 0, 7); c.fill(); };
    c.save();
    c.translate(190, 272);
    c.rotate(-0.08);
    r(-96, 1, 192, 11, '#181335');
    r(-96, 1, 192, 4, '#69ffd4');
    for (let i = -89; i < 95; i += 14) r(i, 7, 7, 3, '#48899c');
    const hop = Math.abs(Math.sin(t * 2.35)), x = 10 + Math.sin(t * 1.175) * 43;
    c.translate(x, -25 - 29 * hop);
    c.rotate(0.1 * Math.sin(t * 4));
    c.scale(2.7, 2.7);
    drawCharacter(c, skin, { mood: hop > 0.65 ? 'happy' : 'idle', blink: t % 4.5 < 0.12, t, glow: true });
    c.restore();
    for (const [sx, sy, a] of [[44, 104, 6], [330, 53, 4], [322, 247, 7], [66, 233, 4]]) {
      const b = a + Math.sin(t * 4 + sx) * 1.5;
      r(sx - 1, sy - b, 3, 2 * b, '#ffeaba');
      r(sx - b, sy - 1, 2 * b, 3, '#ffeaba');
    }
  }

  skyline();
  return { hero };
}
