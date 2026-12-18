import { achievementList, mechanics, readStats } from './achievements.js';
import { layoutMetrics, isManualBridge, createState, changeDigit, tuneBridge, stepState } from './engine.js';
import { CHAPTERS, CHAPTER_THEMES, SKINS } from './chapters.js';
import { createRng, drawLogo, renderSkinIcon, createRenderer, createHeroRenderer, sagaZoneBackdrop } from './render.js';
import { LEVELS } from './levels/index.js';

const $ = s => document.querySelector(s);
const ctx = $('#game').getContext('2d');
const scale = Math.min(2, window.devicePixelRatio || 1);
const rnd = createRng(888);
const renderer = createRenderer(ctx, rnd);
const heroRenderer = createHeroRenderer($('#city').getContext('2d'), rnd);
drawLogo($('#logo').getContext('2d'));

const TOTAL = LEVELS.length;
const starLimit = () => routeLength()*3;
const CHAPTER_UNLOCK_REQ = 7;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

let music = true, theme = 0;
let best = [], collected = [], perfect = [], bestTime = [];
let view = 'home', returnTo = 'home', skin = 0, haptic = true, timerOn = false, resume = 0, unlockedMax = 0, on = true, local = true;
let mapChapter = 0;
let dailySave = { date: '', done: [false, false, false], streak: 0, lastCompleted: '' };


function dateKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}



let stats = {}, feats = {}, chain = [], retries = 0, attemptOpen = false;
let toastTimer;
const announcements = [], pendingSkins = new Set();

function showAnnouncement() {
  const toast = $('#trophyToast');
  toast.hidden = true;
  toastTimer = null;
  if (!announcements.length) return;
  toast.textContent = announcements.shift();
  void toast.offsetWidth; // Restart the animation for consecutive unlocks.
  toast.hidden = false;
  toastTimer = setTimeout(showAnnouncement, 3200);
}

function trophies() {
  const list = achievementList({
    wins: best.filter(v => v != null).length, chapters: CHAPTERS.map((_, i) => chapterStars(i)),
    stars: totalStars(), crowns: totalCrowns(), crystals: collected.filter(Boolean).length,
    daily: Math.max(stats.daily || 0, dailySave.streak), stats,
  });
  if (english) list.forEach((t, i) => { [t.name, t.goal] = awardLabels[i].map(translate); });
  return list.concat(extraAwards());
}
function earnedCount(list = trophies()) {
  return list.filter(t => t.earned).length;
}
function canEquip(s) {
  return s && (s[9] ? premium : s[8] ? dailyDays()>=s[8] : s[7] ? earnedCount() >= s[7] : totalStars() >= s[3]);
}
function announce(before) {
  const after = trophies();
  const names = after.filter((t, i) => t.earned && !before[i].earned).map(t => t.name);
  if (!names.length) return;
  const bonus = SKINS.filter(s => s[7] > earnedCount(before) && s[7] <= earnedCount(after));
  for (const s of bonus) pendingSkins.add(SKINS.indexOf(s));
  announcements.push('♛ ' + names.join(' · ') + bonus.map(s => tr(' • Bille ', ' • Marble ') + s[0] + tr(' débloquée', ' unlocked')).join(''));
  if (!toastTimer) showAnnouncement();
}
function saveStats() {
  try { localStorage.setItem(savePrefix + 'achievements', JSON.stringify(stats)); }
  catch { local = false; }
}

// Load save (with seamless migration from v1 15-level save & v2 2-array save)
try {
  const v2 = localStorage.getItem(savePrefix + 'v2');
  if (v2) {
    const parsed = JSON.parse(v2);
    best = parsed[0] || [];
    collected = parsed[1] || [];
    perfect = parsed[2] || [];
    bestTime = parsed[3] || [];
  } else {
    const v1 = localStorage.getItem(savePrefix + 'detours1');
    if (v1) {
      const [b1, c1] = JSON.parse(v1);
      const oldNames = [
        'Premier saut', 'L’aiguillage', 'Tremplin', 'Deux étages', 'À temps',
        'Monte-charge', 'Le treuil', 'Haute voltige', 'La bascule', 'Le passage',
        'Le détour', 'Catapulte', 'Deux ascenseurs', 'Ricochet', 'La grande fuite',
      ];
      oldNames.forEach((nm, oi) => {
        const ni = LEVELS.findIndex(l => l.name === nm);
        if (ni >= 0) {
          if (b1[oi] != null) best[ni] = b1[oi];
          if (c1[oi]) collected[ni] = true;
        }
      });
    }
  }
  const p = JSON.parse(localStorage.getItem(savePrefix + 'mobile') || '{}');

  firstLaunch = !v2 && !localStorage.getItem(savePrefix + 'detours1') && !localStorage.getItem(savePrefix + 'mobile') && !localStorage.getItem(savePrefix + 'achievements');
  reviewed = !!p.reviewed;
  for (const key of Object.keys(records)) if (Number.isSafeInteger(p.records?.[key])) records[key] = p.records[key];
  haptic = p.haptic !== false;
  timerOn = !!p.timerOn;
  on = p.on !== false;
  if (Number.isInteger(p.unlockedMax)) {
    unlockedMax = Math.max(0, Math.min(CHAPTERS.length - 1, p.unlockedMax));
  } else {
    for (let i = 0; i < TOTAL; i++) if (best[i] != null) unlockedMax = Math.max(unlockedMax, Math.floor(i / 10));
  }
  syncUnlocks();
  if (Number.isInteger(p.resume) && LEVELS[p.resume] && positionOf(p.resume)>=0 && isChapterUnlocked(chapterFor(p.resume))) resume = p.resume;
  if (Array.isArray(p.chain)) {
    chain = [...new Set(p.chain.filter(i => Number.isInteger(i) && i >= 0 && i < TOTAL))];
  }
  const ds = JSON.parse(localStorage.getItem(savePrefix + 'daily') || 'null');
  if (ds && typeof ds === 'object') {
    dailySave = {
      total: Number.isSafeInteger(ds.total)&&ds.total>=0?ds.total:0,
      grace: Number.isInteger(ds.grace)?ds.grace:null,
      minute:Number.isInteger(ds.minute)&&ds.minute>=0&&ds.minute<1440?ds.minute:1110,
      asked:ds.asked===true,electric:ds.electric===true,
      scores: Array.isArray(ds.scores) ? ds.scores.slice(0, 3).map(r =>
        r && [1,2,3].includes(r.stars) && Number.isInteger(r.moves) ? r : null) : [],
      date: ds.date || '',
      done: [0, 1, 2].map(i => ds.done?.[i] === true),
      streak: Number.isInteger(ds.streak) ? ds.streak : 0,
      lastCompleted: ds.lastCompleted || '',
    };
  }
  music = p.music !== false;
  theme = Number.isInteger(p.theme) && p.theme >= 0 && p.theme < palettes.length ? p.theme : 0;
  LEVELS.forEach((l,i)=>{ if(l.split && starsFor(i).every(Boolean)) perfect[i]=true; });
  stats = readStats(localStorage.getItem(savePrefix + 'achievements'), TOTAL);
  stats.daily = Math.max(stats.daily || 0, dailySave.streak);
  dailySave.total=Math.max(dailyDays(),stats.daily||0);
  maintainStreak();
  if (Number.isInteger(p.skin) && canEquip(SKINS[p.skin])) skin = p.skin;
} catch {
  local = false;
}

localizeGame();

function save() {
  saveStats();
  try {
    localStorage.setItem(savePrefix + 'mobile', JSON.stringify({ records, reviewed, theme, music, on, haptic, timerOn, skin, resume, unlockedMax, chain: attemptOpen ? [] : chain.slice(-TOTAL) }));
    localStorage.setItem(savePrefix + 'v2', JSON.stringify([best, collected, perfect, bestTime]));
    localStorage.setItem(savePrefix + 'daily', JSON.stringify(dailySave));
  } catch {
    local = false;
  }
}

let chime = null;
function unlockAudio() {
  if (window.AudioContext) {
    chime ??= new AudioContext();
    if (chime.state === 'suspended') chime.resume();
  }
}
document.addEventListener('pointerdown', unlockAudio);

function tone(f, d = 0.08, delay = 0, kind = 'sine', volume = 0.072) {
  if (!on || !chime) return;
  const t = chime.currentTime + delay;
  const o = chime.createOscillator(), v = chime.createGain();
  o.type = kind;
  o.frequency.value = f;
  v.gain.setValueAtTime(volume, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(v);
  v.connect(chime.destination);
  o.start(t);
  o.stop(t + d);
}

let combo = 0;
function comboTone(baseBoost = 0, kind = 'sine', d = 0.14) {
  const idx = Math.min(PENTA.length - 1, combo + baseBoost);
  tone(PENTA[idx], d, 0, kind);
  combo = Math.min(PENTA.length - 1, combo + 1);
}

function buzz(ms) { if (haptic && navigator.vibrate) navigator.vibrate(ms); }

function starsFor(i) {
  return [best[i] != null, !!collected[i], best[i] != null && best[i] <= LEVELS[i].par];
}

function totalStars() {
  let n = 0;
  for (let i = 0; i < TOTAL; i++) {
    if(limited()&&!sample.includes(i))continue;
    const s = starsFor(i);
    if (s[0]) n++;
    if (s[1]) n++;
    if (s[2]) n++;
  }
  return n;
}

function totalCrowns() {
  let n = 0;
  for (let i = 0; i < TOTAL; i++) if (perfect[i]&&(!limited()||sample.includes(i))) n++;
  return n;
}

function chapterStars(ch) {
  if(limited())return sample.slice(ch*10,ch*10+10).reduce((n,i)=>n+starsFor(i).filter(Boolean).length,0);
  let n = 0;
  const from = ch * 10, to = Math.min(TOTAL, from + 10);
  for (let i = from; i < to; i++) n += starsFor(i).filter(Boolean).length;
  return n;
}

function chapterWins(ch) {
  if(limited())return sample.slice(ch*10,ch*10+10).filter(i=>best[i]!=null).length;
  let n = 0;
  const from = ch * 10, to = Math.min(TOTAL, from + 10);
  for (let i = from; i < to; i++) if (best[i] != null) n++;
  return n;
}

function syncUnlocks() {
  if(!DEMO)unlockedMax=premium?9:0;
  while (unlockedMax < chapterList().length - 1 && chapterWins(unlockedMax) >= CHAPTER_UNLOCK_REQ) unlockedMax++;
}

function isChapterUnlocked(ch) {
  return ch <= 0 || ch <= unlockedMax;
}

function hardIndexInChapter(ch) {
  const from = ch * 10;
  const score = l => l.par + (l.caps?.some(c => c != null) ? 2 : 0) + (l.links?.length ? 2 : 0);
  let pick = from + 5;
  for (let k = 4; k <= 7; k++) {
    if (LEVELS[from + k] && score(LEVELS[from + k]) > score(LEVELS[pick])) pick = from + k;
  }
  return pick;
}

function selectSkin() {
  document.documentElement.style.setProperty('--orb', SKINS[skin][1]);
  document.documentElement.style.setProperty('--shade', SKINS[skin][2]);
  const hc = $('#homeSkin');
  if (hc) renderSkinIcon(hc, skin, 'happy');
}

function soundIcon() {
  $('#waves').setAttribute('d', on ? 'M16 8q4 4 0 8M19 5q7 7 0 14' : 'M16 9l6 6m0-6-6 6');
  $('#sound').setAttribute('aria-label', on ? tr('Couper le son', 'Mute') : tr('Activer le son', 'Unmute'));
}

let level = 0, state = null, hand = null, hintStage = 0;
let specks = [], rings = [], floats = [], trail = [];
let shake = 0, hitstop = 0, runMs = 0, minStarDist = Infinity, fallText = tr('Nouvel essai !', 'Try again!');
let winCue = null, winTimers = [];

const INTRO_RULES = {
  0: tr('Touche un chiffre pour ajouter 1. La bille roule vers la sortie verte.', 'Tap a digit to add 1. Reach the green exit.'),
  1: tr('Touche ou glisse le pont orange pour changer son inclinaison.', 'Tap or drag the orange bridge to tilt it.'),
  2: tr('Le ressort jaune propulse la bille vers le haut.', 'Yellow springs launch the ball upwards.'),
  10: tr('Le pont turquoise disparaît quand sa jauge se vide.', 'The turquoise bridge fades as its gauge empties.'),
  11: tr('La nacelle violette monte et descend automatiquement.', 'The purple lift moves up and down on its own.'),
  12: tr('Glisse ou touche la nacelle orange pour la déplacer.', 'Drag or tap the orange lift to move it.'),
  14: tr('Chaque +1 inverse la pente de la bascule bleue.', 'Each +1 flips the blue seesaw.'),
  20: tr('Les anneaux violets téléportent la bille.', 'Purple rings teleport the ball.'),
  22: tr('Tire ou touche la plaque orange quand la bille est dessus.', 'Tap the orange pad when the ball lands on it.'),
  30: tr('Le losange doré inverse le sens de la bille.', 'Gold diamonds reverse the ball’s direction.'),
  40: tr('L’anneau cyan-rose inverse la gravité.', 'The cyan and pink ring flips gravity.'),
  50: tr('Les câbles relient les chiffres (+1 rose, -1 bleu).', 'Wires link digits (+1 pink, -1 blue).'),
  60: tr('Tour 2×2 : touche directement un chiffre ou les 4 boutons.', '2×2 tower: tap a digit or one of the four buttons.'),
};
let playX = 0, playY = 0, viewW = 360, viewH = 346;
let last = 0, acc = 0, heroTime = 0;

function burst(x, y, c, n, speed = 100) {
  for (let j = 0; j < n; j++) {
    const a = rnd() * Math.PI * 2, v = 25 + speed * rnd();
    specks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 45, c, l: 0.3 + rnd() * 0.4, sz: 2.5 + rnd() * 2 });
  }
}

function ring(x, y, maxR, c, maxL = 0.28) {
  if (reduced) return;
  rings.push({ x, y, r: 6, maxR, c, l: maxL, maxL });
}

function addFloat(x, y, text, c, s = 1, maxL = 0.72) {
  if (reduced) return;
  floats.push({ x: Math.max(28, Math.min(332, x)), y, text, c, s, l: maxL, maxL });
}

function popCombo(x, y, c) {
  if (combo >= 2) addFloat(x, y - 16, '×' + combo, c, 1 + Math.min(0.35, (combo - 2) * 0.1));
}

function clearWinTimers() {
  for (const id of winTimers) clearTimeout(id);
  winTimers = [];
}

function addShake(amount) {
  if (!reduced) shake = Math.max(shake, amount);
}

function addHitstop(sec) {
  if (!reduced) hitstop = Math.max(hitstop, sec);
}

function fireworks(H) {
  if (reduced) return;
  const cols = ['#ff6687', '#74f6d2', '#ffe168', '#c58bff', '#5be7ff'];
  for (let k = 0; k < 4; k++) {
    const fx = 65 + rnd() * 230, fy = 60 + rnd() * (H * 0.55);
    const col = cols[k % cols.length];
    burst(fx, fy, col, 24, 145);
    ring(fx, fy, 42, col, 0.42);
  }
}

function fitCanvas() {
  const L = state ? state.L : LEVELS[level];
  const { H } = layoutMetrics(L);
  const screen = $('#screen'), g = $('#game');
  screen.style.aspectRatio = '360/' + H;
  const sr = screen.getBoundingClientRect?.(), br = $('#board').getBoundingClientRect?.();
  const full = sr && br && br.height > 0 && sr.width > 0 && window.innerWidth / window.innerHeight <= 0.75;
  if (full) {
    const left = sr.left - br.left;
    const top = sr.top - br.top;
    g.style.left = -left + 'px';
    g.style.top = -top + 'px';
    g.style.width = br.width + 'px';
    g.style.height = br.height + 'px';
    playX = left * 360 / sr.width;
    playY = top * 360 / sr.width;
    viewW = br.width * 360 / sr.width;
    viewH = br.height * 360 / sr.width;
  } else {
    g.style.left = '';
    g.style.top = '';
    g.style.width = '';
    g.style.height = '';
    playX = 0;
    playY = 0;
    viewW = 360;
    viewH = H;
  }
  const cw = Math.round(viewW * scale), ch = Math.round(viewH * scale);
  if (ctx.canvas.width !== cw || ctx.canvas.height !== ch) {
    ctx.canvas.width = cw;
    ctx.canvas.height = ch;
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

function buildControls(L) {
  const { count } = layoutMetrics(L);
  const tower = L.layout === 'tower';
  $('#board').classList.toggle('tower', tower);

  const tZone = $('.targets'), kZone = $('.keys');
  tZone.replaceChildren();
  kZone.replaceChildren();

  for (let i = 0; i < count; i++) {
    const tb = document.createElement('button');
    tb.dataset.i = i;
    tb.tabIndex = -1;
    tb.onclick = () => triggerDigit(i);
    tZone.append(tb);

    const kb = document.createElement('button');
    kb.dataset.i = i;
    kb.innerHTML = '<span>+1</span>';
    kb.onclick = () => triggerDigit(i);
    kZone.append(kb);
  }
}

function mountHandles() {
  hand = null;
  const zone = $('#handles');
  zone.replaceChildren();
  const { H } = layoutMetrics(state.L);
  state.bridges.forEach((p, i) => {
    if (!isManualBridge(p)) return;
    const b = document.createElement('button');
    b.className = 'handle';
    b.style.left = (p.x / 3.6) + '%';
    b.style.width = ((p.w || 60) / 3.6) + '%';
    const lo = p.type === 'pull' ? p.to : p.initial - 32;
    const hi = p.type === 'launch' ? p.initial + 42 : p.initial + 32;
    b.style.top = ((lo - 24) / (H / 100)) + '%';
    b.style.height = ((hi - lo + 48) / (H / 100)) + '%';
    b.setAttribute('aria-label', p.type === 'pull' ? tr('Déplacer la nacelle', 'Move the lift') : p.type === 'launch' ? tr('Actionner la catapulte', 'Fire the catapult') : tr('Incliner le pont', 'Tilt the bridge'));
    b.onpointerdown = e => {
      if (hand || state.won || state.fall) return;
      b.setPointerCapture(e.pointerId);
      hand = { i, y: e.clientY, id: e.pointerId, delta: 0 };
    };
    b.onpointermove = e => {
      if (hand?.id === e.pointerId) hand.delta = (e.clientY - hand.y) * 360 / $('#screen').clientWidth;
    };
    b.onpointerup = e => {
      if (hand?.id !== e.pointerId) return;
      const dy = (e.clientY - hand.y) * 360 / $('#screen').clientWidth;
      hand = null;
      triggerBridge(i, Math.abs(dy) < 8 ? 0 : Math.sign(dy));
    };
    b.onlostpointercapture = b.onpointercancel = () => { hand = null; };
    b.onclick = e => { if (!e.detail && e.pointerType !== 'touch' && e.pointerType !== 'mouse') triggerBridge(i); };
    zone.append(b);
  });
}


function updateHud() {
  const L = state.L;

  const lvlBtn = $('#level');

    lvlBtn.textContent = (positionOf(level)+1) + '/' + routeLength() + ' ▾';
    lvlBtn.classList.remove('daily');
    lvlBtn.setAttribute('aria-label', tr('Choisir le parcours', 'Select level'));

  lvlBtn.disabled = !!arcade || DEMO;
  if (arcade) lvlBtn.textContent = arcadeLabel();
  else if (DEMO) lvlBtn.textContent = (level + 1) + '/' + TOTAL;
  $('#name').textContent = L.name;
  const stEl = $('#streak');
  stEl.hidden = !!arcade || chain.length < 2;
  if (chain.length >= 2 && !arcade) {
    stEl.textContent = '↗' + chain.length;
    stEl.classList.toggle('hot', chain.length >= 3);
    stEl.setAttribute('aria-label', tr('Série de ', 'Streak of ') + chain.length + tr(' victoires', ' wins'));
  }
  const mvEl = $('#moves');
  mvEl.textContent = String(state.moves).padStart(2, '0');
  mvEl.classList.toggle('over', state.moves > L.par);
  const tEl = $('#timer');
  tEl.hidden = !timerOn || !!arcade;
  if (timerOn) tEl.textContent = (runMs / 1000).toFixed(1) + 's';

  $('#hint').hidden = $('#objectives').hidden = !!arcade;
  $('#clue').textContent = hintStage === 2
    ? L.help
    : hintStage === 1
      ? (L.tip || L.help)
      : (INTRO_RULES[L.original] || '');
  if (guideMove === state.moves && !hintStage) $('#clue').textContent = guideMove === 1
    ? tr('Au centre, touche 1 → 2 !', 'Middle: tap 1 → 2!')
    : tr('À droite, touche 0 → 1 !', 'Right: tap 0 → 1!');
  const waiting = !arcade && level < 3 && !state.moves;
  if (!hintStage && waiting) $('#clue').textContent = [
    tr('Touche 4 → 5 pour libérer la bille.', 'Tap 4 → 5 to release the ball.'),
    tr('Touche le pont orange pour le relever, puis passe de 4 à 5.', 'Tap the orange bridge to raise it, then change 4 to 5.'),
    tr('Touche 1 → 2 pour rejoindre le ressort jaune.', 'Tap 1 → 2 to reach the yellow spring.')
  ][level];
  if (!hintStage && L.split && !perfect[level] && !$('#clue').textContent) $('#clue').textContent = tr('♛ Deux chemins · cumule les étoiles.', '♛ Two paths · combine stars across runs.');
  if (L.limit && !hintStage) $('#clue').textContent = tr('Limite stricte · ', 'Hard limit · ') + state.moves + '/' + L.limit;
  $('#hint').lastChild.textContent = hintStage === 0 ? tr('Indice', 'Hint') : hintStage === 1 ? tr('Solution','Solution') : tr('Masquer', 'Hide');

  if(!arcade && level===1 && state.moves===1 && state.bridges[0].side===-1 && !hintStage)
    $('#clue').textContent=tr('Touche 4 → 5 pour libérer la bille.', 'Tap 4 → 5 to release the ball.');
  if(arcade?.target!=null)$('#clue').textContent=tr('Score à battre','Score to beat')+' · '+arcade.target;
  if(!arcade) $('#objectives').innerHTML = [tr('Sortie', 'Exit'), tr('Cristal', 'Crystal'), L.par + (L.par === 1 ? tr(' geste max', ' move max') : tr(' gestes max', ' moves max'))].map((s, i) => {
    const done = starsFor(level)[i];
    const live = [state.won, state.got, state.moves <= L.par][i];
    const miss = i === 2 && !done && state.moves > L.par;
    return '<span class="' + (done ? 'done' : live ? 'live' : miss ? 'miss' : '') + '">' + (done ? '★ ' : '☆ ') + s + '</span>';
  }).join('');

  const labels = L.layout === 'tower' ? [tr('Haut gauche', 'Top left'), tr('Haut droite', 'Top right'), tr('Bas gauche', 'Bottom left'), tr('Bas droite', 'Bottom right')] : [tr('Gauche', 'Left'), tr('Milieu', 'Middle'), tr('Droite', 'Right')];
  const keyBtns = $('.keys').children;
  for (let i = 0; i < state.digits.length; i++) {
    const cap = L.caps?.[i];
    const rem = cap != null ? Math.max(0, cap - state.used[i]) : null;
    const kb = keyBtns[i];
    if (kb) {
      kb.classList.toggle('guide', (waiting && level !== 1 && i === 0) || (guideMove === state.moves && i === guideMove));
      kb.disabled = rem === 0;
      const linked = L.links?.some(l => l[0] === i);
      const cur = state.digits[i];
      const tag = rem != null ? (rem === 0 ? tr('FIXE', 'LOCK') : '×' + rem) : (linked ? '⚡' : '');
      const sub = rem === 0 ? '' : '<em>' + cur + '→' + ((cur + 1) % 10) + '</em>';
      kb.innerHTML = (L.layout === 'tower' ? '<i>' + (i + 1) + '</i>' : '') + '<span>+1</span>' + sub + (tag ? '<small>' + tag + '</small>' : '');
    }
    const aria = labels[i] + ' · ' + state.digits[i] + ' → ' + ((state.digits[i] + 1) % 10);
    document.querySelectorAll('[data-i="' + i + '"]').forEach(el => el.setAttribute('aria-label', aria));
  }
}

function handleEvent(ev, a, b, c) {
  if (!arcade && ['change', 'launch', 'tune'].includes(ev) && !(stats.moves >= 888)) {
    const before = stats.moves === 887 ? trophies() : null;
    stats.moves = (stats.moves || 0) + 1;
    saveStats();
    if (before) announce(before);
  }
  if (mechanics.includes(ev)) feats[ev] = 1;
  const L = state.L;
  const { W, xs } = layoutMetrics(L);
  if (ev === 'change') {
    buzz(9);tone(140,.04,0,'square',.018);
    tone(PENTA[(state.digits[a] + a) % PENTA.length] * 0.75, 0.11, 0, 'triangle');
    const cx = xs[a] + W / 2, cy = L.m[a] + L.h[a];
    burst(cx, cy, '#ff87a6', 8);
    ring(cx, L.m[a], 36, '#ff87a6', 0.22);
    updateHud();
  } else if (ev === 'blocked') {
    tone(140, 0.08, 0, 'square');
    addShake(2.2);
  } else if (ev === 'launchWait') {
    $('#clue').textContent = tr('Attends que la bille soit sur la plaque orange.', 'Wait for the ball to land on the orange pad.');
  } else if (ev === 'launch') {
    buzz(16);
    burst(state.ball.x, state.ball.y, '#ffb757', 20, 125);
    ring(state.ball.x, state.ball.y, 38, '#ffb757', 0.28);
    addShake(4.8);
    addHitstop(0.042);
    comboTone(1, 'triangle', 0.18);
    tone(880, 0.18, 0.05);
    popCombo(state.ball.x, state.ball.y, '#ffb757');
    updateHud();
  } else if (ev === 'tune') {
    tone(b < 0 ? 740 : 410, 0.12);
    updateHud();
  } else if (ev === 'spring') {
    buzz(12);
    burst(state.ball.x, state.ball.y + 8 * state.ball.g, '#ffde72', 16, 115);
    ring(state.ball.x, state.ball.y, 32, '#ffde72', 0.25);
    addShake(3);
    comboTone(0, 'sine', 0.16);
    tone(PENTA[Math.min(PENTA.length - 1, combo + 1)], 0.16, 0.05);
    popCombo(state.ball.x, state.ball.y, '#ffde72');
  } else if (ev === 'bounce') {
    tone(190, 0.085);
    burst(state.ball.x, state.ball.y + 9 * state.ball.g, '#ffde72', 5);
  } else if (ev === 'turn') {
    buzz(10);
    comboTone(0, 'triangle', 0.12);
    popCombo(a, b, '#ffbe55');
    burst(a, b, '#ffbe55', 14);
    ring(a, b, 28, '#ffbe55', 0.24);
  } else if (ev === 'grav') {
    buzz(14);
    tone(c < 0 ? 640 : 380, 0.14); tone(c < 0 ? 960 : 260, 0.18, 0.05);
    burst(a, b, '#5be7ff', 20, 120);
    ring(a, b, 36, '#5be7ff', 0.3);
    addShake(2.6);
  } else if (ev === 'warp') {
    buzz(18);
    burst(a, b, '#c781ff', 18);
    ring(a, b, 34, '#c781ff', 0.28);
    burst(c, state.ball.y, '#ba74ff', 20);
    ring(c, state.ball.y, 38, '#e3a6ff', 0.3);
    addShake(3.2);
    addHitstop(0.045);
    comboTone(2, 'sine', 0.18);
    tone(1174.66, 0.16, 0.07);
    popCombo(c, state.ball.y, '#e3a6ff');
    trail = [];
  } else if (ev === 'star') {
    buzz(24);
    burst(...L.star, '#ffe352', 26, 130);
    ring(L.star[0], L.star[1], 42, '#74f6ff', 0.34);
    addShake(3);
    addHitstop(0.045);
    tone(880, 0.15); tone(1318.5, 0.22, 0.07);
    addFloat(L.star[0], L.star[1] - 14, '+1 ★', '#ffe352', 1.12);
    updateHud();
  } else if (ev === 'win') {
    finish();
  } else if (ev === 'fall') {
    const { H, exit } = layoutMetrics(L);
    retries++;
    combo = 0;
    fallText = L.limit && state.moves>L.limit ? tr('Limite dépassée','Over limit') : !!a === !!exit.top && Math.abs(state.ball.x - exit.x) < W * 0.9
      ? tr('Sortie frôlée !', 'So close!')
      : !state.got && L.star && minStarDist < 42
        ? tr('Cristal frôlé !', 'Near the crystal!')
        : tr('Nouvel essai !', 'Try again!');
    buzz(30);
    addShake(6.5);
    tone(123, 0.38);
    burst(state.ball.x, a ? 14 : H - 14, '#ff7090', 18, 125);
  } else if (ev === 'restart') {
    if (arcade) return restartAttempt();
    start(level, true);
  }
}

function triggerDigit(i) {
  if (view !== 'game') return;
  if (changeDigit(state, i, handleEvent)) {
    const key = $('.keys').children[i];
    if (key) { key.classList.add('down'); setTimeout(() => key.classList.remove('down'), 90); }
  }
}

function triggerBridge(i, dir = 0) {
  if (view !== 'game') return;
  tuneBridge(state, i, dir, handleEvent);
}

function start(i, again = false) {
  if(!arcade && limited() && !sample.includes(i))return offer();
  if (attemptOpen) chain = [];
  if (!attemptOpen || i !== level) retries = 0;
  attemptOpen = !arcade;
  feats = {};

  guideMove = -1;

  level = i;
  if (!arcade) {
    resume = i;
    mapChapter = chapterFor(i);
  }
  state = createState((arcade?catalogue:LEVELS)[i]);
  blockedAt = null;
  if (!again) hintStage = 0;
  clearWinTimers();
  winCue = null;
  combo = 0;
  shake = 0;
  hitstop = 0;
  runMs = 0;
  minStarDist = Infinity;
  fallText = tr('Nouvel essai !', 'Try again!');
  trail = [];
  specks = [];
  rings = [];
  floats = [];
  buildControls(state.L);
  mountHandles();
  $('#win').hidden = true;
  $('#skinUnlock').hidden = true;
  updateHud();
  switchScreen('game');
  save();
}

function renderUnlockCard(unlockedIdx) {
  const box = document.createElement('div');
  box.className = 'unlock-card';
  $('#skinUnlock').append(box);
  const s = SKINS[unlockedIdx];
  box.innerHTML = '<canvas width="88" height="88"></canvas>' +
    tr('<div class="info"><b>Bille ', '<div class="info"><b>Marble ') + s[0] + tr(' débloquée !</b><small>', ' unlocked!</b><small>') + s[6] + '</small></div>' +
    '<button class="equip" type="button">' + (skin === unlockedIdx ? tr('Équipée ✓', 'Equipped ✓') : tr('Équiper', 'Equip')) + '</button>';
  renderSkinIcon(box.querySelector('canvas'), unlockedIdx, 'happy');
  const eq = box.querySelector('.equip');
  if (skin === unlockedIdx) eq.classList.add('done');
  eq.onclick = () => {
    skin = unlockedIdx;
    selectSkin();
    save();
    tone(784, 0.14);
    tone(1046.5, 0.18, 0.06);
    for (const other of document.querySelectorAll('#skinUnlock .done')) {
      other.textContent = tr('Équiper', 'Equip');
      other.classList.remove('done');
    }
    eq.textContent = tr('Équipée ✓', 'Equipped ✓');
    eq.classList.add('done');
  };
}

function finish() {
  if (arcade) return arcadeWin();

  const L = state.L;
  const { H, exit } = layoutMetrics(L);
  const previous = trophies();
  const before = totalStars();
  attemptOpen = false;
  const fewer = best[level] != null && state.moves < best[level];

  const run = [true, state.got, state.moves <= L.par];
  const isPerfectRun = run.every(Boolean);

  best[level] = Math.min(best[level] ?? Infinity, state.moves);
  if (state.got) collected[level] = true;
  if (isPerfectRun || (L.split && starsFor(level).every(Boolean))) perfect[level] = true;

  let newTimeRecord = false;
  const elapsed = Math.max(100, Math.round(runMs));
  if (bestTime[level] == null || elapsed < bestTime[level]) {
    newTimeRecord = bestTime[level] != null;
    bestTime[level] = elapsed;
  }


    syncUnlocks();
    if(limited()){
      const following=positionOf(level)+1;
      resume=following<sample.length&&isChapterUnlocked(Math.floor(following/10))?sample[following]:sample.find(i=>best[i]==null&&isChapterUnlocked(chapterFor(i)))??level;
    }else{
    const canNext = level < TOTAL - 1 && best[level + 1] == null && isChapterUnlocked(Math.floor((level + 1) / 10));
    const remaining = LEVELS.findIndex((_, i) => best[i] == null && isChapterUnlocked(Math.floor(i / 10)));
    resume = canNext ? level + 1 : remaining >= 0 ? remaining : level;
    }

    chain = chain.slice(chain.indexOf(level) + 1);
    chain.push(level);
    if (fewer) stats.fewer = 1;
    if (newTimeRecord) stats.faster = 1;
    if (isPerfectRun && (level || before) && !stats.hints?.includes(level)) stats.blind = 1;
    if (stats.hints) stats.hints = stats.hints.filter(i => i !== level);
    for (const key of mechanics) if (feats[key]) stats[key] = 1;
    stats.chain = Math.max(stats.chain || 0, chain.length);
    stats.retries = Math.max(stats.retries || 0, retries);

  stats.daily = Math.max(stats.daily || 0, dailySave.streak);
  if (!DEMO && (level || before)) announce(previous);
  save();
  addHitstop(0.055);
  buzz([18, 40, 28]);
  updateHud();
  burst(exit.x, exit.top ? 28 : exit.y + 4, '#70ffe1', 45, 135);
  ring(exit.x, exit.top ? 28 : exit.y + 4, 54, '#70ffe1', 0.42);
  tone(659.25, 0.14);
  tone(987.77, 0.18, 0.05);

  const chapterEnd = ((positionOf(level) + 1) % 10 === 0);
  const grandFinale = !DEMO && level === TOTAL - 1;
  if (grandFinale || chapterEnd) fireworks(H);
  winCue = { earned: starsFor(level), fresh: run, big: grandFinale || chapterEnd || isPerfectRun };

  const nowStars = totalStars();
  const ch = arcade?CHAPTERS[Math.floor(level/10)]:chapterList()[chapterFor(level)];
  $('#message').textContent = DEMO && level === TOTAL - 1
    ? tr('Démo terminée !', 'Demo complete!')
    : grandFinale
    ? tr('PRISON 8888 VAINCUE !', 'PRISON 8888 CLEARED!')

      : chapterEnd
        ? tr('Chapitre ', 'Chapter ') + ch.id + tr(' terminé !', ' cleared!')
        : nowStars === starLimit()
          ? tr('Les ', 'All ') + starLimit() + tr(' étoiles !', ' stars!')
          : state.warped
            ? tr('Raccourci réussi !', 'Shortcut found!')
            : tr('Bille libérée !', 'Marble freed!');

  const timeStr = timerOn ? (' · ' + (elapsed / 1000).toFixed(1) + 's' + (newTimeRecord ? ' ⚡' : '')) : '';
  const streakStr = chain.length >= 2 ? (' · ↗ ' + chain.length) : '';
  $('#score').textContent = state.moves + (state.moves === 1 ? tr(' geste', ' move') : tr(' gestes', ' moves')) + tr(' · Record ', ' · Best ') + best[level] + timeStr + streakStr + ' · ★ ' + nowStars + '/' + starLimit();

  $('#prize').innerHTML = starsFor(level).map((earned, i) =>
    '<div class="' + (run[i] ? 'fresh' : earned ? 'saved' : 'missed') + '">' + (earned ? '★' : '☆') +
    '<small>' + [tr('Sortie', 'Exit'), tr('Cristal', 'Crystal'), '≤ ' + L.par + (L.par === 1 ? tr(' geste', ' move') : tr(' gestes', ' moves'))][i] + '</small></div>'
  ).join('');

  const rew = $('#reward');
  rew.classList.toggle('crown', isPerfectRun);
  rew.textContent = (isPerfectRun
    ? tr('♛ Coup parfait ! 3 étoiles en une fois !', '♛ Perfect! 3 stars in one run!')
    : starsFor(level).every(Boolean)
      ? tr('Trois étoiles cumulées !', 'All three stars collected!')
      : !starsFor(level)[2] && state.moves === L.par + 1
        ? tr('Presque ! À 1 geste de l’objectif.', 'Almost! Just one move over.')
        : tr('Les étoiles restent acquises entre les essais.', 'Keep your stars between attempts.'));

  if (!DEMO) SKINS.forEach((s, i) => {
    if (s[3] > before && s[3] <= nowStars) pendingSkins.add(i);
  });
  $('#skinUnlock').replaceChildren();
  $('#skinUnlock').hidden = !pendingSkins.size;
  pendingSkins.forEach(renderUnlockCard);
  pendingSkins.clear();
  $('#goal').hidden = true;
  if(!DEMO) showGoal();
  if (L.split && perfect[level]) rew.textContent = tr('♛ Les deux chemins sont maîtrisés !','♛ Both paths mastered!');
  $('#retry').hidden = level===0 && isPerfectRun;
  $('#retry').textContent = !state.got ? tr('Viser le cristal', 'Go for the crystal') :
    state.moves > L.par ? tr('Viser ≤ ', 'Aim for ≤ ') + L.par + (L.par === 1 ? tr(' geste', ' move') : tr(' gestes', ' moves')) : tr('Rejouer', 'Replay');
  $('#rate').hidden = DEMO || !window.Prison || reviewed || chapterWins(0) < 10;
  if (DEMO && level === TOTAL - 1) {
    $('#next').textContent = downloadText;
    return;
  }


    if(limited()){
     const next=positionOf(level)+1;
     $('#next').textContent=next===30?'Premium ✦':!isChapterUnlocked(Math.floor(next/10))?tr('Voir les parcours','View journey'):tr('Défi suivant →','Next level →');
     return;
    }
    const nextLocked = level < TOTAL - 1 && !isChapterUnlocked(Math.floor((level + 1) / 10));
    $('#next').textContent = level === TOTAL - 1 || nextLocked ? tr('Voir les parcours', 'View journey') : tr('Défi suivant →', 'Next level →');

}

function revealWin() {
  if (!$('#win').hidden) return;
  $('#win').hidden = false;
  $('#win').scrollTop = 0;
  const cue = winCue;
  winCue = null;
  if (!cue) return;
  clearWinTimers();
  const notes = [523.25, 659.25, 783.99];
  const delays = [80, 240, 400];
  delays.forEach((ms, i) => {
    winTimers.push(setTimeout(() => {
      if (view !== 'game' || $('#win').hidden) return;
      if (cue.earned[i]) {
        tone(notes[i], 0.22, 0, cue.fresh[i] ? 'triangle' : 'sine');
        if (cue.fresh[i]) tone(notes[i] * 2, 0.16, 0.03, 'sine');
        buzz(cue.fresh[i] ? 18 : 9);
      } else {
        tone(210, 0.07, 0, 'sine');
      }
    }, ms));
  });
  if (cue.big) {
    winTimers.push(setTimeout(() => {
      if (view !== 'game' || $('#win').hidden) return;
      tone(1046.5, 0.34, 0, 'triangle');
      tone(1318.5, 0.4, 0.07, 'sine');
      buzz([20, 45, 35]);
    }, 540));
  }
}


function switchScreen(to) {
  hand = null;
  acc = 0;
  if (to !== 'game') clearWinTimers();
  if (arcade && to === 'pause') arcade.tick = null;
  view = to;
  $('#panel').classList.toggle('scroll-panel', to === 'premium' || to === 'prefs' || to === 'pause' || to === 'trophies' || to === 'skins' || to === 'map');
  $('#panel').classList.toggle('map-panel', to === 'map');
  $('#codeHost').hidden = to !== 'code';
  $('#home').hidden = to !== 'home';
  $('#board').hidden = to !== 'game';
  $('#panel').hidden = to === 'home' || to === 'game' || to === 'code';
  if (to === 'game') {
    soundIcon();fitCanvas();
    if (arcade && arcade.tick == null) arcade.tick = performance.now();
  }
  if (to === 'home') {

    arcade = null;
    const n = totalStars();
    const crowns = totalCrowns();
    const next = SKINS.find(s => s[3] > n);
    const wonCount = best.filter(v => v != null).length;
    $('#tally').textContent = '★' + n + '/' + starLimit() + (crowns ? ' ♛' + crowns : '');

    $('#progress').innerHTML = chapterList().map((_, ch) => {
      const s = chapterStars(ch);
      const any = Array.from({ length: 10 }, (__, k) => best[levelAt(ch * 10 + k)] != null).some(Boolean);
      return '<i class="' + (s === 30 ? 'gold' : any ? 'yes' : '') + '"></i>';
    }).join('');
    $('#unlock').textContent = local
      ? (limited()?sample.filter(i=>best[i]!=null).length:wonCount) + '/' + routeLength() + tr(' terminés', ' cleared') + (next ? ' · ' + next[0] + tr(' à ', ' at ') + next[3] + ' ★' : tr(' · Toutes les billes ★ obtenues !', ' · All ★ marbles unlocked!'))
      : tr('Sauvegarde locale indisponible', 'Local saves unavailable');
    $('#trophies').textContent = tr('♛ Succès · ', '♛ Awards · ') + earnedCount() + '/' + trophies().length;
  renderModes();
    selectSkin();
    heroRenderer.hero(1.5, skin, reduced);
  }
}

function goHome() { switchScreen('home'); }

function panel(to) {
  if (view !== to) returnTo = view;
  switchScreen(to);
  const body = $('#content');
  const scroll = view === 'skins' && body.querySelector('#closet') ? body.scrollTop : 0;
  body.replaceChildren();
  const button = (title, fn, cl = 'row') => {
    const b = document.createElement('button');
    b.innerHTML = title;
    b.className = cl;
    b.onclick = fn;
    body.append(b);
    return b;
  };
  const text = msg => { const p = document.createElement('p'); p.textContent = msg; body.append(p); };

  if (to === 'arcade') {
    $('#heading').textContent = 'Arcade';
    text(tr('Enchaîne les niveaux sans pause entre deux sorties. Les records sont séparés du parcours.', 'Play back-to-back levels. Arcade records are separate from your journey.'));
    body.lastChild.id = 'result';
    button(tr('♥ Survie <b>★ ', '♥ Survival <b>★ ') + records.survival + '</b>', () => beginArcade('survival'));
    text(tr('3 vies · 20 s par niveau. Chute, délai ou redémarrage = −1 vie.', '3 lives · 20 s per level. Fall, timeout or restart = −1 life.'));
    button(tr('◷ Chrono <b>★ ', '◷ Sprint <b>★ ') + records.sprint + '</b>', () => beginArcade('sprint'));
    text(tr('60 secondes pour libérer un maximum de billes.', 'Free as many marbles as you can in 60 seconds.'));
    button(tr('Accueil', 'Home'), goHome);
  } else if (to === 'map') {
    $('#heading').textContent = tr('Parcours', 'Journey');
    const nStars = totalStars(), nCrowns = totalCrowns();
    const nextSkinIdx = SKINS.findIndex(s => s[3] > nStars);
    const nextSkin = nextSkinIdx >= 0 ? SKINS[nextSkinIdx] : null;

    const nav = document.createElement('div');
    nav.className = 'saga-nav';
    nav.innerHTML = '<div class="saga-meta"><span>★ ' + nStars + '/' + starLimit() + ' · ♛ ' + nCrowns + '/' + routeLength() + '</span>' +
      '<small>' + (nextSkin ? '<canvas class="saga-next-skin" width="48" height="48" aria-hidden="true"></canvas>' + nextSkin[0] + ' · ' + nextSkin[3] + ' ★' : tr('Toutes les billes ★ !', 'All ★ marbles!')) + '</small></div>';
    if (nextSkin) renderSkinIcon(nav.querySelector('.saga-next-skin'), nextSkinIdx, 'idle');
    const pills = document.createElement('div');
    pills.className = 'saga-pills';
    const zones = [];
    const pillEls = [];
    let focusNode = null;
    const scrollToEl = (el, smooth) => {
      if (!el) return;
      const br = body.getBoundingClientRect();
      const tr = el.getBoundingClientRect();
      const navH = nav.getBoundingClientRect().height;
      const top = Math.max(0, body.scrollTop + (tr.top + tr.height / 2) - (br.top + navH + (br.height - navH) / 2));
      if (smooth && !reduced && body.scrollTo) body.scrollTo({ top, behavior: 'smooth' });
      else body.scrollTop = top;
    };
    chapterList().forEach((ch, idx) => {
      const unlocked = isChapterUnlocked(idx);
      const st = chapterStars(idx);
      const p = document.createElement('button');
      p.className = 'saga-pill' + (idx === mapChapter ? ' current' : '') + (st === 30 ? ' gold' : '') + (!unlocked ? ' locked' : '');
      p.style.setProperty('--ch', ch.color);
      p.textContent = (unlocked ? '' : '◆') + String(ch.id).padStart(2, '0');
      p.setAttribute('aria-label', tr('Chapitre ', 'Chapter ') + ch.id + ' ' + ch.name + (unlocked ? ' ' + st + tr(' sur 30 étoiles', ' of 30 stars') : tr(' verrouillé', ' locked')));
      p.onclick = () => {
        mapChapter = idx;
        pillEls.forEach((el, j) => el.classList.toggle('current', j === idx));
        tone(500 + idx * 24, 0.055);
        scrollToEl(idx === chapterFor(resume) && focusNode ? focusNode : zones[idx], true);
      };
      pills.append(p);
      pillEls.push(p);
    });
    nav.append(pills);
    body.append(nav);

    const track = document.createElement('div');
    track.className = 'saga-track';
    body.append(track);

    const summit = document.createElement('div');
    summit.className = 'saga-summit' + (best[TOTAL - 1] != null ? ' gold' : '');
    summit.innerHTML = best[TOTAL - 1] != null
      ? tr('♛ PRISON 8888 VAINCUE !<small>Liberté absolue — ', '♛ PRISON 8888 CLEARED!<small>Freedom · ') + nStars + '/' + starLimit() + tr(' étoiles</small>', ' stars</small>')
      : tr('▲ SOMMET · PRISON 8888<small>Évade-toi étage par étage</small>', '▲ SUMMIT · PRISON 8888<small>Escape floor by floor</small>');
    if(limited()){
      const upgrade=document.createElement('button');upgrade.className='saga-summit';upgrade.textContent='✦ Premium · +70 '+tr('niveaux','levels');upgrade.onclick=offer;track.append(upgrade);
    }else track.append(summit);

    const STAGE_H = 700, Y_BOT = 650, Y_TOP = 82, STEP = (Y_BOT - Y_TOP) / 9;

    for (let idx = chapterList().length - 1; idx >= 0; idx--) {
      const ch = chapterList()[idx];
      const pal = CHAPTER_THEMES[idx] || CHAPTER_THEMES[0];
      const unlocked = isChapterUnlocked(idx);
      const st = chapterStars(idx);
      const prevWins = idx > 0 ? chapterWins(idx - 1) : CHAPTER_UNLOCK_REQ;
      const from = idx * 10;
      const hardIdx = hardIndexInChapter(idx);

      const zone = document.createElement('section');
      zone.className = 'saga-zone' + (!unlocked ? ' locked' : '');
      zone.style.setProperty('--ch', ch.color);
      zone.style.setProperty('--z1', pal[1]);
      zone.style.setProperty('--z2', pal[2]);
      zone.style.setProperty('--z3', pal[4]);
      zones[idx] = zone;

      const stage = document.createElement('div');
      stage.className = 'saga-stage';

      const pts = [];
      for (let k = 0; k < 10; k++) {
        const x = 180 + Math.sin(k * (Math.PI / 4.5) + (idx % 2 ? Math.PI : 0)) * 92;
        const y = Y_BOT - k * STEP;
        pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
      }

      const segPath = ([x0, y0], [x1, y1]) => {
        const my = ((y0 + y1) / 2).toFixed(1);
        return 'M' + x0 + ' ' + y0 + 'C' + x0 + ' ' + my + ' ' + x1 + ' ' + my + ' ' + x1 + ' ' + y1;
      };
      const baseSegs = [];
      const litSegs = [];
      if (idx > 0) {
        const d = segPath([180, STAGE_H], pts[0]);
        baseSegs.push(d);
        if (unlocked) litSegs.push(d);
      }
      for (let k = 0; k < 9; k++) {
        const d = segPath(pts[k], pts[k + 1]);
        baseSegs.push(d);
        if (unlocked && best[levelAt(from + k)] != null) litSegs.push(d);
      }
      if (idx < chapterList().length - 1) {
        const d = segPath(pts[9], [180, 0]);
        baseSegs.push(d);
        if (unlocked && best[levelAt(from + 9)] != null) litSegs.push(d);
      }

      const baseD = baseSegs.join('');
      const litD = litSegs.join('');
      stage.innerHTML = sagaZoneBackdrop(idx, ch, pal) +
        '<svg class="saga-svg" viewBox="0 0 360 ' + STAGE_H + '" aria-hidden="true">' +
        '<path d="' + baseD + '" stroke="#0c091db8" stroke-width="13"/>' +
        '<path d="' + baseD + '" stroke="#ffffff26" stroke-width="3" stroke-dasharray="6 9"/>' +
        (litD ? '<path d="' + litD + '" stroke="' + ch.color + '" stroke-opacity=".3" stroke-width="13"/>' +
          '<path d="' + litD + '" stroke="' + ch.color + '" stroke-width="4.2"/>' : '') +
        '</svg>';

      for (let k = 0; k < 10; k++) {
        const i = levelAt(from + k);
        const [x, y] = pts[k];
        const sArr = starsFor(i);
        const sCount = sArr.filter(Boolean).length;
        const isDone = best[i] != null;
        const isCur = i === resume;
        const isBoss = k === 9;
        const isHard = i === hardIdx && !isBoss;

        const b = document.createElement('button');
        b.className = 'saga-node' + (isDone ? ' done' : '') + (sCount === 3 ? ' gold' : '') +
          (isBoss ? ' boss' : '') + (isHard ? ' hard' : '') + (isCur ? ' current' : '') + (!unlocked ? ' locked' : '');
        b.style.left = (x / 3.6) + '%';
        b.style.top = (y / (STAGE_H / 100)) + '%';
        b.disabled = !unlocked;

        let inner = (unlocked ? String(from+k+1).padStart(2, '0') : '◆') +
          '<span class="st">' + sArr.map(v => v ? '<em>★</em>' : '☆').join('') + '</span>';
        if (perfect[i]) inner += '<i class="cr" aria-hidden="true">♛</i>';
        else if (isBoss && unlocked && !isCur) inner += '<span class="badge">' + (i === TOTAL - 1 ? '8888' : 'FINAL') + '</span>';
        else if (isHard && unlocked && !isCur && !isDone) inner += tr('<span class="badge">DÉFI</span>', '<span class="badge">HARD</span>');
        if (isCur && unlocked) {
          inner += '<span class="tag-cur ' + (x > 190 ? 'left' : 'right') + '">' + LEVELS[i].name + '</span>';
          inner += '<canvas class="saga-avatar" width="72" height="72" aria-hidden="true"></canvas>';
        }
        b.innerHTML = inner;
        if (isCur && unlocked) {
          renderSkinIcon(b.querySelector('.saga-avatar'), skin, 'happy');
          focusNode = b;
        }
        b.setAttribute('aria-label', (from+k+1) + ' ' + LEVELS[i].name +
          (unlocked ? ' ' + sCount + tr(' étoiles', ' stars') + (perfect[i] ? tr(' parfait', ' perfect') : '') : tr(' verrouillé', ' locked')));
        b.onclick = () => start(i);
        stage.append(b);
      }

      const gate = document.createElement('button');
      gate.type = 'button';
      gate.className = 'saga-gate' + (!unlocked ? ' locked' : '') + (st === 30 ? ' gold' : '');
      const pct = unlocked ? Math.round((st / 30) * 100) : Math.min(100, Math.round((prevWins / CHAPTER_UNLOCK_REQ) * 100));
      gate.innerHTML = '<span class="saga-gate-num">' + (unlocked ? String(ch.id).padStart(2, '0') : '◆') + '</span>' +
        '<div class="saga-gate-info"><b>' + ch.name.toUpperCase() + '</b>' +
        '<small>' + (unlocked ? ch.sub : tr('Termine ', 'Clear ') + prevWins + '/' + CHAPTER_UNLOCK_REQ + tr(' niveaux du Ch. ', ' levels in Ch. ') + idx + tr(' pour ouvrir', ' to unlock')) + '</small>' +
        '<div class="saga-gate-bar"><i style="width:' + pct + '%"></i></div></div>' +
        '<span class="saga-gate-stat">' + (unlocked ? st + '/30 ★' : prevWins + '/' + CHAPTER_UNLOCK_REQ) + '</span>';
      gate.onclick = () => {
        if (!unlocked) {
          tone(180, 0.08, 0, 'square');
          buzz(12);
          gate.classList.remove('bump');
          void gate.offsetWidth;
          gate.classList.add('bump');
        } else {
          start(levelAt(from));
        }
      };

      zone.append(stage, gate);
      track.append(zone);
    }

    const foot = document.createElement('div');
    foot.className = 'saga-foot';
    const homeBtn = document.createElement('button');
    homeBtn.className = 'row';
    homeBtn.textContent = tr('Accueil', 'Home');
    homeBtn.onclick = goHome;
    foot.append(homeBtn);
    track.append(foot);

    requestAnimationFrame(() => {
      scrollToEl(focusNode || zones[mapChapter] || zones[0], false);
      const activePill = pillEls[mapChapter];
      if (activePill) {
        pills.scrollLeft = Math.max(0, activePill.offsetLeft - (pills.clientWidth - activePill.offsetWidth) / 2);
      }
    });

  } else if (to === 'trophies') {
    const list = trophies(), count = earnedCount(list);
    $('#heading').textContent = tr('Succès · ', 'Awards · ') + count + '/' + list.length;
    const bonus = SKINS.find(s => s[7] > count);
    text(bonus ? tr('Prochaine bille · ', 'Next ball · ') + bonus[0] + tr(' à ', ' at ') + bonus[7] + tr(' succès', ' awards') : tr('Toutes les billes de succès sont disponibles !', 'All award marbles unlocked!'));
    for (const t of list) {
      const row = document.createElement('div');
      row.className = 'trophy' + (t.earned ? ' earned' : '');
      const hidden = t.secret && !t.earned;
      row.innerHTML = '<strong>' + (hidden ? tr('Succès secret', 'Secret award') : t.name) + '</strong><b>' +
        (t.earned ? '✓' : hidden ? '?' : t.value + '/' + t.target) + '</b><span>' +
        (hidden ? tr('À découvrir en jouant', 'Keep playing to reveal') : t.goal) + '</span>';
      if (!hidden && !t.earned && t.target > 1) {
        row.innerHTML += '<progress max="' + t.target + '" value="' + t.value + '"></progress>';
      }
      body.append(row);
    }
    body.scrollTop = 0;
  } else if (to === 'skins') {
    $('#heading').textContent = tr('Mes billes', 'Marbles');
    text('★ ' + totalStars() + '/' + starLimit() + ' · ✦ '+dailyDays()+' '+daysLabel);
    const nextMilestone=milestones.find(([n])=>dailyDays()<n);
    if(nextMilestone) text('✦ '+nextMilestone[1]+' · '+dailyDays()+'/'+nextMilestone[0]+' '+daysLabel);
    const g = document.createElement('div');
    g.id = 'closet';
    body.append(g);
    SKINS.forEach(([name, , , n, , , tagline], i) => {
      const locked = !canEquip(SKINS[i]);
      const el = document.createElement('button');
      el.className = 'avatar' + (skin === i ? ' current' : '');
      el.innerHTML = '<canvas width="88" height="88"></canvas>' + name +
        '<span class="tag">' + tagline + '</span>' +
        '<small>' + (locked ? (SKINS[i][9] ? 'Premium' : SKINS[i][8] ? SKINS[i][8]+' '+daysLabel : SKINS[i][7] ? SKINS[i][7] + tr(' succès', ' awards') : n + ' ★') : skin === i ? tr('Équipée', 'Equipped') : tr('Choisir', 'Select')) + '</small>';
      renderSkinIcon(el.querySelector('canvas'), i, skin === i ? 'happy' : 'idle');
      el.disabled = locked;
      el.onclick = () => { skin = i; selectSkin(); save(); tone(690); tone(880, 0.12, 0.05); panel(to); };
      g.append(el);
    });
    if(!DEMO){if(!premium)button('✦ Prisma · Premium',offer);dailyPrizes(text);}
    body.scrollTop = scroll;
  } else {
    const paused = to === 'pause';
    $('#heading').textContent = paused ? tr('Pause','Pause') : tr('Réglages', 'Settings');
    if (paused) {
      const ch = arcade?CHAPTERS[Math.floor(level/10)]:chapterList()[chapterFor(level)];
      const bt = bestTime[level] != null ? (' · ' + (bestTime[level] / 1000).toFixed(1) + 's') : '';
      text(('Ch.' + ch.id + ' · ') +
        tr('Niveau ', 'Level ') + (level + 1) + ' · ' + state.L.name + (best[level] != null ? tr(' · Record ', ' · Best ') + best[level] : '') + bt);
      button(tr('Reprendre', 'Resume'), () => switchScreen('game'), 'primary');
      button(tr('Recommencer', 'Restart'), restartAttempt);
    }
    button(tr('Son <b>', 'Sound <b>') + (on ? tr('Activé', 'On') : tr('Coupé', 'Off')) + '</b>', () => { $('#sound').click(); panel(to); });
    button(tr('Musique','Music')+' <b>'+(music?tr('Activée','On'):tr('Coupée','Off'))+'</b>',()=>{music=!music;save();panel(to)});
    button(tr('Chrono speedrun <b>', 'Speedrun timer <b>') + (timerOn ? tr('Activé', 'On') : tr('Coupé', 'Off')) + '</b>', () => { timerOn = !timerOn; save(); tone(587, 0.08); panel(to); });
    if (navigator.vibrate) {
      button(tr('Vibrations <b>','Vibrations <b>') + (haptic ? tr('Activées', 'On') : tr('Coupées', 'Off')) + '</b>', () => { haptic = !haptic; save(); buzz(28); panel(to); });
    }
    if (paused) {
      if (!arcade && !DEMO) button(tr('Parcours','Journey'), () => panel('map'));
      button(tr('Accueil', 'Home'), goHome);
    } else {
      if(!DEMO)button('✦ Premium'+(premium?' ✓':''),offer);
      languageButtons(button);
      dailyOptions(button,text);
      themeButtons(button);
      if (codeProgress.daily || codeProgress.path.length || records.sprint || records.survival || best.some(v => v != null) || collected.some(Boolean) || resume > 0 || skin > 0 || dailySave.streak > 0 ||
          perfect.some(Boolean) || bestTime.some(Boolean) || dailySave.done.some(Boolean) ||
          Object.values(stats).some(v => Array.isArray(v) ? v.length : v)) {
        let armed = false;
        const wipe = button(tr('Réinitialiser la progression', 'Reset progress'), () => {
          if (!armed) { armed = true; wipe.textContent = tr('Confirmer la réinitialisation ?', 'Confirm reset?'); return; }
          resetCodes();theme=0;applyTheme();
          records = { survival: 0, sprint: 0 };
          stats = {}; chain = []; retries = 0; attemptOpen = false;
          clearTimeout(toastTimer);
          announcements.length = 0;
          pendingSkins.clear();
          showAnnouncement();
          best = []; collected = []; perfect = []; bestTime = []; resume = 0; unlockedMax = 0; skin = 0;
          dailySave = { date: '', done: [false, false, false], streak: 0, lastCompleted: '' };
          if(window.Prison?.setReminder)setReminder(false);
          selectSkin(); save(); tone(280, 0.15); panel(to);
        }, 'row danger');
      }
      text(tr('Touche un chiffre pour lui ajouter 1. Glisse ou touche les plateformes orange. Sur clavier : 1-4, A/Z (ou Q/W), R et Échap.', 'Tap a digit to add 1. Drag or tap orange platforms. Keyboard: 1–4, A/Z (or Q/W), R and Esc.'));
    }
    if (!local) text(tr('Stockage local indisponible. Les étoiles restent disponibles pour cette session.', 'Local storage unavailable. Stars last for this session only.'));
  }
}

window.pauseGame = () => { if (view==='code') codeMode.pause(); else if (view === 'game' && state && !state.won) panel('pause'); };
window.backGame = () => {
  if (view === 'code') { codeMode.back(); return true; }
  if(view==='premium'){goHome();return true}
  if (view === 'home') return false;
  if (view === 'pause') { switchScreen('game'); return true; }

  if (view === 'game') { if (state?.won) goHome(); else panel('pause'); }
  else if (returnTo === 'pause') { panel('pause'); returnTo = 'game'; }
  else switchScreen(returnTo);
  return true;
};

$('#winHome').textContent=tr('Accueil','Home');
$('#winHome').onclick=goHome;
$('#arcade').onclick = () => panel('arcade');
$('#rate').onclick = () => { reviewed = true; save(); $('#rate').hidden=true; window.Prison?.review(); };
$('#secret').onclick = () => codeMode.open('path');
$('#pause').onclick = () => state?.won ? goHome() : panel('pause');
$('#play').onclick = () => { tone(523); tone(784, 0.18, 0.09); start(resume); };
$('#options').onclick = () => panel('prefs');
$('#trophies').onclick = () => panel('trophies');
$('#wardrobe').onclick = () => panel('skins');
$('#browse').onclick = () => { mapChapter = chapterFor(resume); panel('map'); };
$('#dailyBtn').onclick = () => codeMode.open('daily');
$('#level').onclick = () => {
  mapChapter = chapterFor(level); panel('map');
};
$('#dismiss').onclick = window.backGame;
$('#sound').onclick = () => { on = !on; save(); soundIcon(); tone(625); };
$('#reset').onclick = $('#retry').onclick = restartAttempt;
$('#hint').onclick = () => {
  if (arcade) return;
  stats.hints ??= [];
  if (!stats.hints.includes(level)) {
    stats.hints.push(level);
    saveStats();
  }
  hintStage = (hintStage + 1) % 3;
  updateHud();
};
$('#next').onclick = () => {
  if (DEMO && level === TOTAL - 1) return $('#download').click();
  if(limited()){
    const next=positionOf(level)+1;
    if(next===30)return offer();
    if(!isChapterUnlocked(Math.floor(next/10)))return panel('map');
    return start(sample[next]);
  }
  if (level === TOTAL - 1 || !isChapterUnlocked(Math.floor((level + 1) / 10))) {
    panel('map');
  } else {
    start(level + 1);
  }
};

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    window.pauseGame();
    if (chime?.state === 'running') chime.suspend();
  }
});

document.addEventListener('keydown', e => {
  unlockAudio();
  if (e.repeat) return;
  if (e.key === 'Escape') { e.preventDefault(); window.backGame(); return; }
  if (view === 'home' && e.key === 'Enter' && document.activeElement === document.body) $('#play').click();
  if (view !== 'game' || !state) return;
  const k = e.key.toLowerCase();
  if (e.code === 'KeyQ' || k === 'q' || k === 'a') triggerBridge(0);
  else if (e.code === 'KeyW' || k === 'w' || k === 'z') triggerBridge(1);
  const digitIdx = { '1': 0, '2': 1, '3': 2, '4': 3 }[e.key]
    ?? { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[e.code];
  if (digitIdx != null && digitIdx < state.digits.length) triggerDigit(digitIdx);
  if (k === 'r') restartAttempt();
});

window.addEventListener('resize', () => { if (view === 'game') fitCanvas(); });

let guideMove = -1;
let lastTimerTick = 0;
function frame(now) {
  if(view==='code') codeMode.frame(now);
  if (view === 'game' && state) {
    if (arcade?.mode === 'sprint') {
      arcade.remaining -= Math.max(0, now - arcade.tick);
      arcade.tick = now;
      if (arcade.remaining <= 0) {
        endArcade();
        last = now;
        requestAnimationFrame(frame);
        return;
      }
      $('#level').textContent = arcadeLabel();
    }
    const dtFrame = Math.min(0.06, (now - last) / 1000);
    if (hitstop > 0) {
      hitstop = Math.max(0, hitstop - dtFrame);
    } else {
      acc += dtFrame * (arcade?.mode==='sprint'?1.2:1);
    }
    while (acc >= 1 / 120) {
      for (const s of specks) { s.x += s.vx / 120; s.y += s.vy / 120; s.vy += 210 / 120; s.l -= 1 / 120; }
      specks = specks.filter(s => s.l > 0);
      for (const rg of rings) rg.l -= 1 / 120;
      rings = rings.filter(rg => rg.l > 0);
      for (const f of floats) { f.y -= 32 / 120; f.l -= 1 / 120; }
      floats = floats.filter(f => f.l > 0);
      if (shake > 0) shake = Math.max(0, shake - 28 / 120);
      if (state.won) {
        if (!specks.length && !rings.length) revealWin();
      } else if (guideMove !== state.moves && (arcade || level >= 3 || state.moves)) {
        runMs += 1000 / 120;
        const current=state;
        stepState(state, 1 / 120, hand, handleEvent);
        if(state!==current || view!=='game')break;
        checkBlocked();
        if (arcade?.mode==='survival' && runMs>=20000) { restartAttempt(); break; }
        if (!arcade && level === 0 && best[0] == null && !hintStage && !state.won && !state.fall) {
          const i = state.moves;
          if ((i === 1 && state.ball.x > 165 && state.ball.y > 180) || (i === 2 && state.ball.x > 250)) {
            guideMove = i;
            updateHud();
          }
        }
        if (!state.got && state.L.star) {
          const sd = Math.hypot(state.L.star[0] - state.ball.x, state.L.star[1] - state.ball.y);
          if (sd < minStarDist) minStarDist = sd;
        }
      }
      acc -= 1 / 120;
    }
    if (arcade?.mode==='survival') $('#level').textContent=arcadeLabel()+' '+Math.ceil((20000-runMs)/1000)+'s';
    if (timerOn && !state.won && now - lastTimerTick > 80) {
      lastTimerTick = now;
      $('#timer').textContent = (runMs / 1000).toFixed(1) + 's';
    }
    if (!state.won || $('#win').hidden) {
      renderer.draw({
        state, hand, specks, rings, floats, trail, skin, shake,
        nightMode: false,
        chapter: Math.floor(state.L.original / 10),
        streak: chain.length,
        fallText,
        playX, playY, viewW, viewH, t: now / 1000,
      });
    }
  } else if (view === 'home' && !reduced && now - heroTime > 33) {
    heroTime = now;
    heroRenderer.hero(now / 1000, skin, reduced);
  }
  last = now;
  requestAnimationFrame(frame);
}

soundIcon();
selectSkin();
if (DEMO) {
  for (const id of ['arcade','secret','selects','trophies','progress','unlock']) $('#' + id).hidden = true;
  $('#home').classList.add('demo');
  $('#download').hidden = false;
  $('#download').href = playUrl + '&referrer=utm_source%3Dweb_demo';
}
applyTheme();
syncDaily();
window.openDailyReminder=()=>{
 if(!window.Prison?.takeDailyTap?.())return false;
 arcade=null;codeMode.open('daily');return true;
};
if (!window.openDailyReminder() && !openChallenge()) {
  if (firstLaunch || DEMO) start(0);
  else goHome();
}
requestAnimationFrame(frame);
