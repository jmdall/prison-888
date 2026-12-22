import { MASKS, R, D, layoutMetrics, segmentsFor, isManualBridge } from './engine.js';
import { CHAPTERS, CHAPTER_THEMES, SKINS } from './chapters.js';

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

  // Prisma: three crystal shards behind a faceted rainbow body
  if (face === 'prism') {
    for (const [x, y, lean, h, light, dark] of [
      [-5, -6.6, -0.5, 6.6, '#ff9ad5', '#e8489f'],
      [5, -6.6, 0.5, 6.6, '#8dfbff', '#22a9e8'],
      [0, -8, 0, 8.6, '#fff3a6', '#ffb02e'],
    ]) {
      c.save(); c.translate(x, y); c.rotate(lean);
      c.fillStyle = dark;
      c.beginPath(); c.moveTo(-2.5, 1); c.lineTo(-2.5, -h * 0.55); c.lineTo(0, -h); c.lineTo(2.5, -h * 0.55); c.lineTo(2.5, 1); c.closePath(); c.fill();
      c.fillStyle = light;
      c.beginPath(); c.moveTo(-2.5, 1); c.lineTo(-2.5, -h * 0.55); c.lineTo(0, -h); c.lineTo(0, 1); c.closePath(); c.fill();
      c.restore();
    }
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
  } else if (face === 'prism') {
    d(0, 0, 9.7, shade);
    c.shadowBlur = 0;
    const hues = ['#5ce9ff', '#5b9dff', '#9a78ff', '#ee6cf0', '#ff6b9d', '#ff9f5a', '#ffe45e', '#6df0a4'];
    const corner = (k, rad) => [Math.cos((k - 0.5) * Math.PI / 4) * rad, Math.sin((k - 0.5) * Math.PI / 4) * rad];
    hues.forEach((hue, k) => {
      c.fillStyle = hue;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(...corner(k, 9.7)); c.lineTo(...corner(k + 1, 9.7)); c.closePath(); c.fill();
      ln(...corner(k, 6.6), ...corner(k, 9.4), '#ffffffa0', 0.6);
    });
    c.fillStyle = fill;
    c.beginPath();
    for (let k = 0; k < 8; k++) c.lineTo(...corner(k, 7.3));
    c.closePath(); c.fill();
  } else {
    d(0, 0, 9.7, shade);
    c.shadowBlur = 0;
    d(0, -1, 8.9, fill);
  }
  c.shadowBlur = 0;

  // Gloss highlight
  if (face !== 'prism') r(-5, -7, 4.8, 1.9, '#ffffffb8');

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
  } else if (face === 'prism') {
    // Four-point sparkle eyes and a bright smile
    for (const k of [-2.6, 3.6]) {
      if (happy || air) {
        ln(k - 1.5, -0.6, k, -2.5, '#35236b', 1.6);
        ln(k, -2.5, k + 1.5, -0.6, '#35236b', 1.6);
      } else {
        d(k, -1.4, blink ? 0.6 : panic ? 2.1 : 1.7, '#35236b');
        if (!blink) { r(k - 0.9, -1.8, 1.8, 0.6, '#9ffcff'); r(k - 0.3, -2.4, 0.6, 1.8, '#9ffcff'); }
      }
    }
    if (panic) {
      d(0.5, 3.2, 1.8, '#35236b');
    } else {
      c.beginPath(); c.arc(0.5, 1.2, happy ? 3 : 2.3, 0.2, Math.PI - 0.2);
      c.lineWidth = 1.4; c.strokeStyle = '#35236b'; c.stroke();
    }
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
      bg.fillStyle = row ? '#0e0c1ee6' : '#1d1736ba';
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
    if(typeof dailySave!=='undefined' && dailySave.electric && dailySave.total>=7 && trail.length>1){
      ctx.save();ctx.beginPath();
      trail.forEach(([x,y],i)=>{if(!i||Math.hypot(x-trail[i-1][0],y-trail[i-1][1])>32)ctx.moveTo(x,y);else ctx.lineTo(x,y+(i%2?3:-3))});
      ctx.strokeStyle='#abffff';ctx.shadowColor='#27a7ff';ctx.shadowBlur=6;ctx.lineWidth=2;ctx.stroke();ctx.restore();return;
    }
    const style = SKINS[skin]?.[5] || 'spark';
    const baseFill = SKINS[skin]?.[1] || '#ffe367';
    const baseShade = SKINS[skin]?.[2] || '#ffad2e';
    for (let i = 0; i < trail.length; i++) {
      const [tx, ty] = trail[i];
      const frac = (i + 1) / trail.length;
      const rad = i * 0.72;
      ctx.save();
      ctx.globalAlpha = frac * 0.55;
      if (style === 'nova' || style === 'pulsar') {
        const wave = Math.sin(i * 0.8 + t * 7) * (1 - frac) * 10;
        ctx.shadowBlur = 7;
        ctx.shadowColor = baseFill;
        disk(tx, ty + wave, rad * 0.65, baseFill);
        disk(tx, ty - wave, rad * 0.65, baseShade);
      } else if (style === 'pixel' || style === 'matrix') {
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

  function drawBall(state, trail, skin, t, streak = 0) {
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
    if (['nova', 'pulsar'].includes(SKINS[skin][5])) {
      ctx.save();
      const time = typeof reduced !== 'undefined' && reduced ? 0 : t;
      ctx.rotate(time * (skin === 14 ? 1.4 : -1.6));
      ctx.shadowBlur=6;
      ctx.shadowColor=SKINS[skin][1];
      if (SKINS[skin][5]==='nova') {
        for (let k=0;k<8;k++) {
          ctx.rotate(Math.PI/4);
          line(12,0,k%2 ? 15 : 18,0,k%2 ? '#ff7182' : '#ffe477',1.7);
        }
      } else {
        for (const angle of [-0.65,0.65]) {
          ctx.beginPath();ctx.ellipse(0,0,17,7,angle,0,Math.PI*2);
          ctx.strokeStyle='#7effff';ctx.lineWidth=1.1;ctx.stroke();
          disk(Math.cos(angle)*17,Math.sin(angle)*17,2,'#d7c6ff');
        }
      }
      ctx.restore();
    }
    if (streak >= 3) {
      const pulse = 13.5 + Math.sin(t * 9) * 1.8;
      ctx.save();
      ctx.globalAlpha = streak >= 5 ? 0.65 : 0.45;
      ctx.strokeStyle = streak >= 5 ? '#ffe168' : '#ff9a4d';
      ctx.lineWidth = streak >= 5 ? 2.2 : 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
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
      ctx.fillText(tr('SORTIE', 'EXIT'), ex, 22);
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
    ctx.fillText(tr('SORTIE', 'EXIT'), ex, exit.y + 27);
  }

  function draw({ state, hand, specks, rings = [], floats = [], trail, skin, shake = 0, nightMode = false, chapter = 0, streak = 0, fallText = tr('Nouvel essai !', 'Try again!'), playX = 0, playY = 0, viewW = 360, viewH = 346, t }) {
    const { L } = state;
    const { W, H, xs, exit, exitDigit, count } = layoutMetrics(L);
    const openBottom = new Set(L.openBottom ?? (L.layout === 'tower' ? [1, exit.top ? -1 : exitDigit] : [exit.top ? -1 : exitDigit]));
    const pal = CHAPTER_THEMES[chapter] || CHAPTER_THEMES[0];
    const chColor = CHAPTERS[chapter]?.color || '#ff6687';

    const clamp = v => Math.max(0, Math.min(1, v));
    const sg = ctx.createLinearGradient(0, 0, 0, viewH);
    sg.addColorStop(0, playY > 0 ? pal[5] : pal[0]);
    if (playY > 0) sg.addColorStop(clamp(playY / viewH), pal[1]);
    sg.addColorStop(clamp((playY + H * 0.58) / viewH), pal[2]);
    sg.addColorStop(clamp((playY + H * 0.83) / viewH), pal[3]);
    sg.addColorStop(clamp((playY + H) / viewH), pal[4]);
    if (viewH > playY + H) sg.addColorStop(1, pal[5]);
    rect(0, 0, viewW, viewH, sg);

    const hg = ctx.createRadialGradient(viewW / 2, playY + H * 0.84, 18, viewW / 2, playY + H * 0.84, 210);
    hg.addColorStop(0, chColor + '28');
    hg.addColorStop(1, chColor + '00');
    rect(0, playY, viewW, H, hg);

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
        ctx.fillText(rem > 0 ? '×' + rem : tr('FIXE', 'LOCK'), bx, by + 3);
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
      dg.addColorStop(0, pal[4]);
      dg.addColorStop(0.55, pal[0]);
      dg.addColorStop(1, pal[5]);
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
      rect(64, H / 2 - 28, 232, 42, '#171530ee');
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = fallText === tr('Nouvel essai !', 'Try again!') ? '#ffd2dd' : '#ffe168';
      ctx.fillText(fallText, 180, H / 2 - 2);
    }
    if (!state.won) drawBall(state, trail, skin, t, streak);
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
    for (const f of floats) {
      const p = 1 - f.l / f.maxL;
      const pop = p < 0.16 ? 0.7 + (p / 0.16) * 0.42 : 1.12 - Math.min(0.12, (p - 0.16) * 0.4);
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale((f.s || 1) * pop, (f.s || 1) * pop);
      ctx.globalAlpha = Math.max(0, Math.min(1, (1 - p) * 2.4));
      ctx.font = '900 13px system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#120d26e6';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.c;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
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

// Layered retro-synthwave SVG scenery for each chapter of the vertical saga map (360×700).
export function sagaZoneBackdrop(idx, ch, pal) {
  const r = createRng(1337 + idx * 193);
  const c = ch.color;
  const flip = x => (idx % 2 ? 360 - x : x);
  const out = [];

  // Soft horizon glow and seamless top/bottom chapter blend
  const gid = 'sg' + idx;
  out.push(
    '<defs>',
    '<radialGradient id="' + gid + '" cx="50%" cy="62%" r="58%">',
    '<stop offset="0%" stop-color="' + c + '" stop-opacity=".24"/>',
    '<stop offset="55%" stop-color="' + pal[3] + '" stop-opacity=".14"/>',
    '<stop offset="100%" stop-color="' + pal[3] + '" stop-opacity="0"/>',
    '</radialGradient>',
    '<linearGradient id="sm' + idx + '" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0%" stop-color="' + pal[0] + '" stop-opacity=".35"/>',
    '<stop offset="22%" stop-color="' + pal[2] + '" stop-opacity="0"/>',
    '<stop offset="78%" stop-color="' + pal[4] + '" stop-opacity="0"/>',
    '<stop offset="100%" stop-color="' + pal[5] + '" stop-opacity=".48"/>',
    '</linearGradient>',
    '</defs>',
    '<rect width="360" height="700" fill="url(#' + gid + ')"/>'
  );

  // Subtle vertical tower scaffolding rails framing left & right edges
  for (const sx of [6, 350]) {
    out.push('<rect x="' + sx + '" y="0" width="4" height="700" fill="#0b081b" fill-opacity=".55"/>');
    out.push('<line x1="' + (sx + 2) + '" y1="0" x2="' + (sx + 2) + '" y2="700" stroke="' + c + '" stroke-opacity=".2" stroke-width="1" stroke-dasharray="10 14"/>');
  }

  // Faint retro synthwave horizon grid near bottom
  out.push('<g stroke="' + c + '" stroke-opacity=".1" stroke-width="1">');
  for (let i = 0; i < 6; i++) {
    const gy = 545 + i * i * 6.2;
    out.push('<line x1="0" y1="' + gy.toFixed(1) + '" x2="360" y2="' + gy.toFixed(1) + '"/>');
  }
  for (let i = -4; i <= 4; i++) {
    out.push('<line x1="' + (180 + i * 28) + '" y1="545" x2="' + (180 + i * 74) + '" y2="700"/>');
  }
  out.push('</g>');

  // Giant sliced retro moon / sun behind the S-curve
  const sunX = flip(210), sunY = 340, sunR = 78;
  out.push('<g fill="' + c + '">');
  for (let y = -sunR; y < sunR; y += 8) {
    const hw = Math.sqrt(Math.max(0, sunR * sunR - y * y));
    const sliceH = y > 8 ? Math.max(2, 6 - (y - 8) / 15) : 6.4;
    const op = (0.045 + (1 - (y + sunR) / (sunR * 2)) * 0.085).toFixed(3);
    out.push('<rect x="' + (sunX - hw).toFixed(1) + '" y="' + (sunY + y).toFixed(1) + '" width="' + (hw * 2).toFixed(1) + '" height="' + sliceH.toFixed(1) + '" rx="1.5" fill-opacity="' + op + '"/>');
  }
  out.push('</g>');

  // Giant soft watermark chapter number in the distance
  const numStr = String(ch.id).padStart(2, '0');
  out.push('<text x="180" y="392" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="900" font-size="170" fill="#ffffff" fill-opacity=".03" stroke="' + c + '" stroke-opacity=".07" stroke-width="1.5">' + numStr + '</text>');

  // Twinkling pixel starfield & cross sparkles
  out.push('<g class="saga-stars">');
  for (let i = 0; i < 42; i++) {
    const sx = (14 + r() * 332).toFixed(1);
    const sy = (14 + r() * 610).toFixed(1);
    const op = (0.28 + r() * 0.55).toFixed(2);
    if (i % 7 === 0) {
      out.push('<path d="M' + sx + ' ' + (+sy - 4.5) + 'v9M' + (+sx - 4.5) + ' ' + sy + 'h9" stroke="#fff2cc" stroke-opacity="' + op + '" stroke-width="1.4"/>');
    } else {
      const sz = (1.5 + r() * 1.8).toFixed(1);
      out.push('<rect x="' + sx + '" y="' + sy + '" width="' + sz + '" height="' + sz + '" fill="' + (i % 3 ? '#f3e7ff' : c) + '" fill-opacity="' + op + '"/>');
    }
  }
  out.push('</g>');

  // Soft drifting cloud / neon mist wisps
  const cloud = (cx, cy, w, op) =>
    '<g fill="#ffffff" fill-opacity="' + op + '">' +
    '<rect x="' + (cx - w / 2) + '" y="' + cy + '" width="' + w + '" height="10" rx="5"/>' +
    '<rect x="' + (cx - w * 0.28) + '" y="' + (cy - 7) + '" width="' + (w * 0.56) + '" height="10" rx="5"/>' +
    '</g>';
  out.push(cloud(flip(78), 278, 86, '.05'), cloud(flip(278), 446, 98, '.045'), cloud(flip(110), 112, 70, '.04'));

  // Two-layer city skyline rising from the bottom of the chapter zone
  for (let layer = 0; layer < 2; layer++) {
    const col = layer ? '#0c091a' : '#17112e';
    const op = layer ? '.72' : '.48';
    let bx = 0;
    while (bx < 360) {
      const bw = 18 + Math.floor(r() * 24) + layer * 6;
      const edgeBoost = Math.abs(bx + bw / 2 - 180) / 180;
      const bh = 36 + Math.floor((0.45 + edgeBoost * 0.95) * r() * (layer ? 68 : 96));
      const by = 700 - bh;
      out.push('<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="' + col + '" fill-opacity="' + op + '"/>');
      out.push('<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="2" fill="' + c + '" fill-opacity="' + (layer ? '.18' : '.08') + '"/>');
      if (r() < 0.35 && bh > 62) {
        const ax = bx + Math.floor(bw / 2);
        out.push('<rect x="' + ax + '" y="' + (by - 16) + '" width="1.5" height="16" fill="' + col + '" fill-opacity="' + op + '"/>');
        out.push('<circle cx="' + (ax + 0.75) + '" cy="' + (by - 17) + '" r="2" fill="' + c + '" fill-opacity=".65"/>');
      }
      for (let wx = bx + 4; wx < bx + bw - 5; wx += 7) {
        for (let wy = by + 8; wy < 688; wy += 10) {
          if (r() < (layer ? 0.28 : 0.18)) {
            out.push('<rect x="' + wx + '" y="' + wy + '" width="3" height="4.5" fill="' + (r() < 0.35 ? '#ffd68a' : c) + '" fill-opacity="' + (layer ? '.34' : '.2') + '"/>');
          }
        }
      }
      bx += bw + 1;
    }
  }

  // Helper for crisp mini 7-segment neon signs
  const svgDigit = (x, y, s, d, col, op = '.48') => {
    const mask = MASKS[d] || '';
    const w = s * 1.15, h = s * 1.05, t = Math.max(2, s * 0.24);
    const segs = [
      [x + t, y, w - t * 2, t],
      [x + w - t, y + t, t, h - t],
      [x + w - t, y + h + t, t, h - t],
      [x + t, y + h * 2, w - t * 2, t],
      [x, y + h + t, t, h - t],
      [x, y + t, t, h - t],
      [x + t, y + h, w - t * 2, t],
    ];
    let str = '<g fill="' + col + '" fill-opacity="' + op + '">';
    for (let j = 0; j < 7; j++) {
      if (mask.includes('abcdefg'[j])) {
        const [sx, sy, sw, sh] = segs[j];
        str += '<rect x="' + sx.toFixed(1) + '" y="' + sy.toFixed(1) + '" width="' + sw.toFixed(1) + '" height="' + sh.toFixed(1) + '" rx="1"/>';
      }
    }
    return str + '</g>';
  };

  // Helper for decorative mechanical gear
  const svgGear = (gx, gy, rad, col, cls = 'saga-spin') => {
    let teeth = '';
    for (let a = 0; a < 8; a++) {
      teeth += '<rect x="-3.2" y="' + (-rad - 4.5) + '" width="6.4" height="7" rx="1.5" transform="rotate(' + (a * 45) + ')"/>';
    }
    return '<g transform="translate(' + gx + ' ' + gy + ')"><g class="' + cls + '" fill="' + col + '" fill-opacity=".22" stroke="' + col + '" stroke-opacity=".42" stroke-width="1.6">' +
      teeth + '<circle r="' + rad + '"/><circle r="' + (rad * 0.42).toFixed(1) + '" fill="' + pal[2] + '"/></g></g>';
  };

  // Helper for neon swirling portal
  const svgPortal = (px, py, rad, col) =>
    '<g transform="translate(' + px + ' ' + py + ')">' +
    '<circle r="' + (rad + 7) + '" fill="' + col + '" fill-opacity=".08"/>' +
    '<g class="saga-spin" stroke="' + col + '" stroke-width="2.4">' +
    '<path d="M0 ' + (-rad) + 'A' + rad + ' ' + rad + ' 0 1 1 ' + (-rad * 0.7).toFixed(1) + ' ' + (rad * 0.7).toFixed(1) + '" stroke-opacity=".55"/>' +
    '<path d="M0 ' + (rad * 0.62).toFixed(1) + 'A' + (rad * 0.62).toFixed(1) + ' ' + (rad * 0.62).toFixed(1) + ' 0 1 1 ' + (rad * 0.45).toFixed(1) + ' ' + (-rad * 0.42).toFixed(1) + '" stroke-opacity=".35"/>' +
    '</g><circle r="3.5" fill="#fff" fill-opacity=".5"/></g>';

  // Helper for crystal gem decal
  const svgGem = (gx, gy, sc, col = '#6ef5ff') =>
    '<g transform="translate(' + gx + ' ' + gy + ') scale(' + sc + ')" fill="' + col + '" fill-opacity=".24" stroke="' + col + '" stroke-opacity=".5" stroke-width="1.4">' +
    '<polygon points="-10,-3 -5,-10 5,-10 10,-3 0,11"/><line x1="-10" y1="-3" x2="10" y2="-3" stroke-opacity=".35"/></g>';

  // Chapter-specific themed neon landmarks placed in the S-curve's open pockets
  const pLowX = flip(74), pHighX = flip(286), pMidX = flip(66), pTopX = flip(68), pBotX = flip(292);
  if (idx === 0) {
    // Les toits : 888 neon billboard, coiled spring, crystal
    out.push(
      '<g transform="translate(' + (pHighX - 38) + ' 162)">',
      '<rect width="76" height="44" rx="6" fill="#130d26" fill-opacity=".55" stroke="#ff6687" stroke-opacity=".42" stroke-width="1.6"/>',
      svgDigit(11, 10, 10, 8, '#ff6687', '.65'),
      svgDigit(31, 10, 10, 8, '#ff6687', '.65'),
      svgDigit(51, 10, 10, 8, '#ff6687', '.65'),
      '<line x1="20" y1="44" x2="20" y2="56" stroke="#ff6687" stroke-opacity=".35" stroke-width="2"/>',
      '<line x1="56" y1="44" x2="56" y2="56" stroke="#ff6687" stroke-opacity=".35" stroke-width="2"/>',
      '</g>',
      '<g transform="translate(' + pLowX + ' 516)" stroke="#ffe168" stroke-opacity=".5" stroke-width="2.6">',
      '<line x1="-22" y1="-16" x2="22" y2="-16"/><path d="M-12,-14 l24,8 -24,8 24,8 -18,6"/><line x1="-20" y1="18" x2="20" y2="18" stroke="#ff9a4d"/></g>',
      svgGem(pTopX, 96, 1.05)
    );
  } else if (idx === 1) {
    // Les machines : interlocking gears & vertical lift gauge
    out.push(
      svgGear(pLowX - 8, 504, 20, '#74f6d2', 'saga-spin'),
      svgGear(pLowX + 24, 528, 13, '#74f6d2', 'saga-spin-rev'),
      svgGear(pHighX, 186, 18, '#74f6d2', 'saga-spin-rev'),
      '<g transform="translate(' + pMidX + ' 348)" stroke="#74f6d2" stroke-opacity=".35" stroke-width="2">',
      '<line x1="-10" y1="-36" x2="-10" y2="36" stroke-dasharray="4 5"/><line x1="10" y1="-36" x2="10" y2="36" stroke-dasharray="4 5"/>',
      '<rect x="-18" y="-6" width="36" height="8" rx="3" fill="#74f6d2" fill-opacity=".28"/></g>'
    );
  } else if (idx === 2) {
    // Les passages : swirling portals & tilted seesaw
    out.push(
      svgPortal(pLowX, 514, 22, '#c58bff'),
      svgPortal(pHighX, 186, 20, '#c58bff'),
      '<path d="M' + pLowX + ' 490 Q180 340 ' + pHighX + ' 208" stroke="#c58bff" stroke-opacity=".14" stroke-width="2" stroke-dasharray="5 9"/>',
      '<g transform="translate(' + pMidX + ' 350) rotate(-18)" stroke="#63baff" stroke-opacity=".48" stroke-width="3">',
      '<line x1="-26" y1="0" x2="26" y2="0"/><circle r="5" fill="#171136"/></g>'
    );
  } else if (idx === 3) {
    // Demi-tour : golden turn bumpers & boomerang chevrons
    for (const [bx, by, dir] of [[pLowX, 514, -1], [pHighX, 188, 1]]) {
      out.push(
        '<g transform="translate(' + bx + ' ' + by + ')">',
        '<polygon points="0,-24 24,0 0,24 -24,0" fill="#ffbe55" fill-opacity=".16" stroke="#ffbe55" stroke-opacity=".5" stroke-width="2"/>',
        '<path d="M' + (-6 * dir) + ' -8 L' + (6 * dir) + ' 0 L' + (-6 * dir) + ' 8 M' + (-12 * dir) + ' -6 L' + (-2 * dir) + ' 0 L' + (-12 * dir) + ' 6" stroke="#ffe4a3" stroke-opacity=".62" stroke-width="2.2"/>',
        '</g>'
      );
    }
    out.push(svgGem(pBotX, 608, 1.1, '#ffbe55'));
  } else if (idx === 4) {
    // Gravité : dual cyan/pink inversion rings & upward arrows
    for (const [gx, gy, sc] of [[pLowX, 514, 1.15], [pHighX, 184, 1], [pTopX, 94, 0.72]]) {
      out.push(
        '<g transform="translate(' + gx + ' ' + gy + ') scale(' + sc + ')">',
        '<circle r="22" fill="#0d1b33" fill-opacity=".45"/>',
        '<path d="M0 -18 A18 18 0 0 1 0 18" stroke="#5be7ff" stroke-opacity=".6" stroke-width="3"/>',
        '<path d="M0 18 A18 18 0 0 1 0 -18" stroke="#ff72c6" stroke-opacity=".6" stroke-width="3"/>',
        '<path d="M0 9V-9M-6 -3L0 -9L6 -3" stroke="#ffffff" stroke-opacity=".6" stroke-width="2"/>',
        '</g>'
      );
    }
  } else if (idx === 5) {
    // Câblage : circuit-board traces & +1/-1 chips
    out.push(
      '<g stroke="#ff82c4" stroke-opacity=".26" stroke-width="2">',
      '<path d="M' + pLowX + ' 514 H' + (pLowX > 180 ? 335 : 25) + ' V440"/>',
      '<path d="M' + pHighX + ' 186 H' + (pHighX > 180 ? 335 : 25) + ' V110" stroke="#68e2ff"/>',
      '</g>',
      '<g transform="translate(' + pLowX + ' 514)"><rect x="-24" y="-14" width="48" height="28" rx="6" fill="#23102f" fill-opacity=".65" stroke="#ff82c4" stroke-opacity=".55" stroke-width="1.8"/><text y="5" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="900" font-size="14" fill="#ffc2e2" fill-opacity=".75">+1</text></g>',
      '<g transform="translate(' + pHighX + ' 186)"><rect x="-24" y="-14" width="48" height="28" rx="6" fill="#102138" fill-opacity=".65" stroke="#68e2ff" stroke-opacity=".55" stroke-width="1.8"/><text y="5" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="900" font-size="14" fill="#b8f0ff" fill-opacity=".75">-1</text></g>',
      svgGem(pMidX, 356, 0.95, '#ff82c4')
    );
  } else if (idx === 6) {
    // La Tour 88/88 : stacked 2x2 glowing sign & girders
    out.push(
      '<g transform="translate(' + (pHighX - 30) + ' 152)">',
      '<rect width="60" height="66" rx="6" fill="#1a1423" fill-opacity=".58" stroke="#ffe168" stroke-opacity=".46" stroke-width="1.8"/>',
      svgDigit(11, 8, 9, 8, '#ffe168', '.62'), svgDigit(31, 8, 9, 8, '#ffe168', '.62'),
      '<line x1="8" y1="33" x2="52" y2="33" stroke="#ffe168" stroke-opacity=".32" stroke-width="1.5"/>',
      svgDigit(11, 39, 9, 8, '#ffe168', '.62'), svgDigit(31, 39, 9, 8, '#ffe168', '.62'),
      '</g>',
      '<g transform="translate(' + pLowX + ' 514)" stroke="#ffe168" stroke-opacity=".3" stroke-width="2">',
      '<rect x="-20" y="-34" width="40" height="68" rx="4"/><line x1="-20" y1="0" x2="20" y2="0"/><line x1="-20" y1="-34" x2="20" y2="0"/><line x1="20" y1="0" x2="-20" y2="34"/></g>'
    );
  } else if (idx === 7) {
    // Ascension : emerald aurora ribbons & floating crystal
    out.push(
      '<path d="M0 240 Q120 140 240 220 T360 170" stroke="#68f7a6" stroke-opacity=".16" stroke-width="24"/>',
      '<path d="M0 250 Q120 155 240 230 T360 185" stroke="#5be7ff" stroke-opacity=".12" stroke-width="10"/>',
      '<path d="M0 490 Q110 420 220 470 T360 410" stroke="#68f7a6" stroke-opacity=".11" stroke-width="18"/>',
      svgGem(pLowX, 514, 1.25, '#68f7a6'),
      svgGem(pHighX, 186, 1.15, '#5be7ff')
    );
  } else if (idx === 8) {
    // Double circuit : twin linked portals & microchip
    out.push(
      svgPortal(pLowX, 514, 21, '#9c9bff'),
      svgPortal(pHighX, 186, 21, '#9c9bff'),
      svgGear(pMidX, 352, 15, '#9c9bff', 'saga-spin'),
      '<path d="M' + pLowX + ' 490 C' + pLowX + ' 320 ' + pHighX + ' 380 ' + pHighX + ' 208" stroke="#9c9bff" stroke-opacity=".18" stroke-width="2" stroke-dasharray="6 8"/>'
    );
  } else {
    // Prison 8888 : crimson spotlights, laser bars & 8888 beacon
    out.push(
      '<polygon points="40,700 130,0 190,0 85,700" fill="#ff527b" fill-opacity=".06"/>',
      '<polygon points="320,700 230,0 170,0 275,700" fill="#ff527b" fill-opacity=".06"/>',
      '<g stroke="#ff527b" stroke-opacity=".18" stroke-width="2">',
      '<line x1="20" y1="0" x2="20" y2="700"/><line x1="30" y1="0" x2="30" y2="700"/>',
      '<line x1="330" y1="0" x2="330" y2="700"/><line x1="340" y1="0" x2="340" y2="700"/>',
      '</g>',
      '<g transform="translate(' + (pLowX - 42) + ' 492)">',
      '<rect width="84" height="42" rx="6" fill="#200b1b" fill-opacity=".68" stroke="#ff527b" stroke-opacity=".55" stroke-width="1.8"/>',
      svgDigit(8, 11, 8.5, 8, '#ff527b', '.75'),
      svgDigit(25, 11, 8.5, 8, '#ff527b', '.75'),
      svgDigit(42, 11, 8.5, 8, '#ff527b', '.75'),
      svgDigit(59, 11, 8.5, 8, '#ff527b', '.75'),
      '</g>',
      svgPortal(pHighX, 186, 22, '#ff527b')
    );
  }

  out.push('<rect width="360" height="700" fill="url(#sm' + idx + ')"/>');
  return '<svg class="saga-bg" viewBox="0 0 360 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + out.join('') + '</svg>';
}
