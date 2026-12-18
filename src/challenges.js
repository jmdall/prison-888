// Arcade runs never write campaign scores or alter the saved level.
let arcade = null;
let records = { survival: 0, sprint: 0 };
let reviewed = false;
let firstLaunch = true;

const playUrl = 'https://play.google.com/store/apps/details?id=games.prison888.detours';
const modes = { survival: tr('Survie', 'Survival'), sprint: tr('Chrono', 'Sprint') };

function arcadeOrder(seed, max, free) {
  const rand = createRng(seed);
  const levels = Array.from({ length: max }, (_, i) => free?sample[i]:i);
  const order = [];
  // Mix increasingly difficult pools, including on the first chapter.
  levels.sort((a, b) => (free?Math.floor(sample.indexOf(a)/10)-Math.floor(sample.indexOf(b)/10):Math.floor(a / 10) - Math.floor(b / 10)) || catalogue[a].par - catalogue[b].par);
  while (levels.length) {
    const pool = levels.splice(0, 5);
    while (pool.length) order.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  }
  return order;
}
function beginArcade(
  mode,
  seed = Number(dateKey().replaceAll('-', '')),
  max = Math.min(routeLength(), (unlockedMax + 1) * 10),
  free=limited(),
) {
  arcade = {
    mode,
    seed,
    free,order: arcadeOrder(seed, max,free),
    lives: 3,
    score: 0,
    remaining: 60000,
    previous: records[mode],
  };
  start(arcade.order[0]);
}

function endArcade() {
  const { mode, score, previous, seed, order,free } = arcade;
  arcade = null;
  attemptOpen = false;
  save();
  panel('arcade');
  returnTo = 'home';
  $('#heading').textContent = score > previous ? tr('Nouveau record !', 'New record!') : modes[mode];
  const share = document.createElement('button');
  share.className = 'row';
  share.textContent = tr('Partager ↗', 'Share ↗');
  share.onclick = () =>
    shareCard(
      modes[mode],
      '★ ' + score,
      'arcade=' + mode+(free?'&pool=free':'') + '&seed=' + seed + '&n=' + order.length + '&score=' + score,
    );
  $('#content').append(share);
  $('#result').textContent =
    '★ ' +
    score +
    ' · ' +
    (mode === 'sprint' ? tr('Temps écoulé', 'Time’s up') : tr('Fin de partie', 'Game over'));
}

function arcadeWin() {
  const before = trophies();
  const score = ++arcade.score;
  records[arcade.mode] = Math.max(records[arcade.mode], score);
  tone(880, 0.18);
  buzz(18);
  announce(before);
  pendingSkins.clear();
  start(arcade.order[score % arcade.order.length]);
}

function restartAttempt() {
  if (arcade?.mode === 'survival' && --arcade.lives <= 0) return endArcade();
  start(level);
}

function arcadeLabel() {
  return (
    '★ ' +
    arcade.score +
    ' · ' +
    (arcade.mode === 'survival' ? '♥'.repeat(arcade.lives) : Math.ceil(arcade.remaining / 1000) + 's')
  );
}

function showGoal() {
  const next = SKINS.findIndex((s) => !s[8]&&!s[9]&&!canEquip(s));
  const goal = $('#goal');
  goal.hidden = next < 0;
  if (next < 0) return;
  const s = SKINS[next];
  const left = s[7] ? s[7] - earnedCount() + tr(' succès', ' awards') : s[3] - totalStars() + ' ★';
  goal.querySelector('span').textContent = s[0] + ' · ' + left + tr(' à gagner', ' to go');
  renderSkinIcon(goal.querySelector('canvas'), next, 'idle');
}
