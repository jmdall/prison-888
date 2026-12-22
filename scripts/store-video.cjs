// Render the vertical store previews from the real engine, frame by frame.
// Usage: node scripts/store-video.cjs [output directory]
// The soundtrack is copied from the current store/preview-*.mp4 files, so keep the scene timings.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const FPS = 60;
const out = path.resolve(process.argv[2] || 'dist');

// taps: [seconds since the scene starts, digit index, number of taps]
const scenes = [
  { frames: 168, level: 40, taps: [[0.133, 0, 1], [1.1, 1, 2], [1.7, 2, 1]],
    fr: ['Défie', 'la gravité', 'ÉVASION   /   21'], en: ['Defy', 'gravity', 'ESCAPE   /   21'] },
  { frames: 252, level: 0, taps: [[1.317, 0, 1], [2.5, 1, 1], [3.017, 2, 1]],
    fr: ['Quel chiffre', 'touches-tu ?', '4 → 5   /   +1'], en: ['Which digit', 'do you tap?', '4 → 5   /   +1'] },
  { frames: 180, level: 50, taps: [[0.133, 0, 1], [1.1, 2, 3]],
    fr: ['Déjoue', 'les câbles', 'ÉVASION   /   24'], en: ['Outsmart', 'the wires', 'ESCAPE   /   24'] },
  { frames: 218, level: 60, taps: [[0.133, 0, 1], [0.133, 1, 1], [1.6, 3, 1], [3.167, 2, 2]],
    fr: ['Deux étages', 'Une sortie', 'LA TOUR   /   27'], en: ['Two floors', 'One exit', 'THE TOWER   /   27'] },
  { frames: 240, level: 0, code: '510', endCard: 167, taps: [],
    fr: ['Trouve le', 'code secret', 'À TOI DE JOUER'], en: ['Find the', 'secret code', 'YOUR TURN'] },
];
const endings = {
  fr: ['30 niveaux gratuits', '+ 70 avec Premium', 'Hors ligne · Sans pub', 'À toi de t’évader !'],
  en: ['30 free levels', '+ 70 with Premium', 'Offline · No ads', 'Can you escape?'],
};

// Runs inside the game page, where the engine and renderer are already loaded.
function setup({ scene, words, ending }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const g = canvas.getContext('2d');
  const L = LEVELS[scene.level];
  const { H } = layoutMetrics(L);
  const tower = L.layout === 'tower';
  const scale = tower ? 816 / 360 : 2.8;
  const width = Math.round(360 * scale), height = Math.round(H * scale);
  const left = (1080 - width) / 2, top = 508;
  const board = document.createElement('canvas');
  board.width = width;
  board.height = height;
  const b = board.getContext('2d');
  b.scale(scale, scale);
  const artist = createRenderer(b, createRng(888));
  const run = scene.code ? prepareCode(L, scene.code) : null;
  const state = run ? run.s : createState(L);
  const trail = [];
  const lit = {};
  const taps = scene.taps.map(([s, digit, count]) => ({ frame: Math.round(s * 60), digit, count }));
  const text = (value, y, size, color, font = 'system-ui') => {
    g.font = `900 ${size}px ${font}`;
    g.fillStyle = color;
    g.fillText(value, 540, y, 1010);
  };
  const logo = (x, y, s) => {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    drawLogo(g);
    g.restore();
  };
  window.nextFrame = (frame) => {
    for (const tap of taps) {
      if (tap.frame !== frame) continue;
      for (let k = 0; k < tap.count; k++) changeDigit(state, tap.digit);
      lit[tap.digit] = frame + 16;
    }
    for (let k = 0; k < 2; k++) {
      if (run ? run.end : state.won || state.fall) break;
      if (run) advanceCode(run);
      else stepState(state, 1 / 120, null, () => {});
    }
    const bg = g.createLinearGradient(0, 0, 700, 1920);
    bg.addColorStop(0, '#2d1d4e');
    bg.addColorStop(0.5, '#0d0a24');
    bg.addColorStop(1, '#2e1343');
    g.fillStyle = bg;
    g.fillRect(0, 0, 1080, 1920);
    g.textAlign = 'center';
    logo(295, 96, 2);
    text(words[0], 311, 102, '#fff6df');
    text(words[1], 437, 114, '#76ffdf');
    // The view must be as tall as the level, otherwise the horizon glow piles up on every frame.
    artist.draw({
      state, hand: null, specks: [], trail, skin: 0,
      chapter: Math.floor(L.original / 10), viewW: 360, viewH: H, t: frame / 60 + 0.4,
    });
    g.save();
    g.beginPath();
    g.roundRect(left, top, width, height, 48);
    g.clip();
    g.drawImage(board, left, top);
    g.restore();
    g.beginPath();
    g.roundRect(left, top, width, height, 48);
    g.lineWidth = 3;
    g.strokeStyle = '#6d568f';
    g.stroke();
    if (!tower) {
      for (let k = 0; k < 3; k++) {
        const x = 60 + k * 333;
        g.fillStyle = frame < lit[k] ? '#ffe58a' : '#ff628b';
        g.beginPath();
        g.roundRect(x, 1522, 294, 134, 30);
        g.fill();
        g.font = '900 68px monospace';
        g.fillStyle = '#35122f';
        g.fillText(scene.code ? scene.code[k] : '+1', x + 147, 1612);
      }
    }
    text(words[2], tower ? 1772 : 1777, 54, '#ffde77');
    if (scene.endCard && frame >= scene.endCard) {
      g.fillStyle = `rgba(10,7,27,${Math.min(0.96, ((frame - scene.endCard + 1) / 12) * 0.96)})`;
      g.fillRect(0, 0, 1080, 1920);
      logo(52, 540, 4);
      text(ending[0], 880, 84, '#fff6df');
      text(ending[1], 1020, 84, '#76ffdf');
      text(ending[2], 1200, 62, '#ffde77');
      text(ending[3], 1422, 72, '#ff6f96');
    }
    return canvas.toDataURL('image/jpeg', 0.96).split(',')[1];
  };
  // Play the scene without drawing first, so bad timings fail before the long render.
  const trial = createState(L);
  for (let frame = 0; !run && frame < scene.frames && !trial.won; frame++) {
    for (const tap of taps) if (tap.frame === frame) for (let k = 0; k < tap.count; k++) changeDigit(trial, tap.digit);
    for (let k = 0; k < 2; k++) stepState(trial, 1 / 120, null, () => {});
  }
  if (!run && !trial.won) throw new Error('Level ' + scene.level + ' does not reach the exit');
  window.outcome = () => (run ? { end: run.end, changes: run.changes.length } : { won: state.won, crystal: state.got });
}

async function renderScene(browser, locale, scene, file) {
  const page = await browser.newPage({ locale, viewport: { width: 360, height: 640 } });
  page.on('pageerror', (e) => { throw e; });
  await page.goto(pathToFileURL(path.resolve('assets/index.html')).href);
  await page.evaluate(setup, { scene, words: scene[locale], ending: endings[locale] });
  const ffmpeg = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-',
    '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-threads', '2', file],
  { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((resolve, reject) => ffmpeg.on('close', (code) => (code ? reject(new Error('ffmpeg ' + code)) : resolve())));
  for (let frame = 0; frame < scene.frames; frame++) {
    const image = await page.evaluate((n) => window.nextFrame(n), frame);
    if (!ffmpeg.stdin.write(Buffer.from(image, 'base64'))) await new Promise((r) => ffmpeg.stdin.once('drain', r));
  }
  ffmpeg.stdin.end();
  await done;
  const outcome = await page.evaluate(() => window.outcome());
  await page.close();
  console.log(locale, 'level', scene.level, JSON.stringify(outcome));
}

(async () => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'store-video-'));
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  try {
    await Promise.all(['fr', 'en'].map(async (locale) => {
      const parts = scenes.map((_, i) => path.join(work, `${locale}-${i}.mp4`));
      await Promise.all(scenes.map((scene, i) => renderScene(browser, locale, scene, parts[i])));
      const list = path.join(work, locale + '.txt');
      fs.writeFileSync(list, parts.map((p) => `file '${p}'\n`).join(''));
      const sound = path.resolve('store', `preview-${locale}.mp4`);
      const result = path.join(work, locale + '-final.mp4');
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', sound,
        '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', result]);
      fs.copyFileSync(result, path.join(out, `preview-${locale}.mp4`));
    }));
  } finally {
    await browser.close();
    fs.rmSync(work, { recursive: true, force: true });
  }
})().catch((e) => { console.error(e); process.exit(1); });
