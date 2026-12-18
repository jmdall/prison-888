function renderModes() {
  const mode = (id, icon, label, detail) => {
    const b = document.getElementById(id);
    b.dataset.icon = icon;
    b.innerHTML = '<strong>' + label + '</strong><small>' + detail + '</small>';
  };
  maintainStreak();
  mode('play', '▶  +1', tr('Évasion', 'Escape'), padLevel(positionOf(resume) + 1) + ' · ' + LEVELS[resume].name);
  mode(
    'secret',
    '[ ? ? ? ]',
    tr('Code secret', 'Secret code'),
    pathCount(false) + '/'+codeLimit()+' · ★ ' + pathCount(true),
  );
  mode(
    'dailyBtn',
    '✦  ' + new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(new Date()),
    tr('Code du jour', 'Daily code'),
    '↗ ' + dailySave.streak + ' · ' + tr('Record ', 'Best ') + (stats.daily || 0),
  );
  mode('arcade', '♥  ×3', 'Arcade', tr('Survie · Chrono', 'Survival · Sprint'));
}
function padLevel(n) {
  return String(n).padStart(2, '0');
}
function extraAwards() {
  return [
    [tr('Serrurier', 'Locksmith'), tr('Ouvrir 5 cellules', 'Open 5 cells'), codeProgress.opened, 5],
    [tr('Or pur', 'Pure gold'), tr('Trouver 10 codes d’or', 'Find 10 golden codes'), codeProgress.gold, 10],
    [tr('Marathon', 'Marathon'), tr('Survie · 8 sorties', 'Survival · 8 exits'), records.survival, 8],
    [tr('Éclair', 'Lightning'), tr('Chrono · 5 sorties', 'Sprint · 5 exits'), records.sprint, 5],
  ].map(([name, goal, value, target]) => ({
    name,
    goal,
    value: Math.min(value, target),
    target,
    earned: value >= target,
  }));
}
const palettes = [
  ['Néon', 'none', 0],
  ['LCD', 'sepia(.75) hue-rotate(70deg) saturate(1.7)', 3],
  ['Ambre', 'sepia(1) saturate(3)', 8],
  ['Glacier', 'hue-rotate(210deg) saturate(1.4)', 15],
  ['Cyberpunk', 'hue-rotate(285deg) saturate(1.8)', 0, 14],
  ['Supernova', 'hue-rotate(50deg) saturate(1.6) brightness(1.1)', 0, 60],
];
function applyTheme() {
  if (earnedCount() < palettes[theme][2] || dailyDays() < palettes[theme][3]) theme = 0;
  document.documentElement.style.setProperty('--palette', palettes[theme][1]);
}
function themeButtons(button) {
  const count = earnedCount();
  palettes.forEach(([name, , at, days], i) => {
    if (DEMO && days) return;
    const b = button(
      (theme === i ? '✓ ' : '') +
        tr('Thème', 'Theme') +
        ' · ' +
        (days ? name : [tr('Néon', 'Neon'), 'LCD', tr('Ambre', 'Amber'), tr('Glacier', 'Glacier')][i]) +
        (dailyDays() < days ? ' · 🔒 ' + days + ' ' + daysLabel : '') +
        (count < at ? ' · 🔒 ' + count + '/' + at + ' ♛' : ''),
      () => {
        theme = i;
        applyTheme();
        save();
        panel('prefs');
      },
    );
    b.disabled = count < at || dailyDays() < days;
  });
}
let blockedAt = null;
function checkBlocked() {
  const { ball, L } = state;
  if (state.fall || state.won || arcade || hintStage || guideMove === state.moves) return;
  if (
    !blockedAt ||
    blockedAt.moves !== state.moves ||
    Math.hypot(ball.x - blockedAt.x, ball.y - blockedAt.y) > 3
  ) {
    blockedAt = { x: ball.x, y: ball.y, time: state.time, moves: state.moves };
    return;
  }
  if (blockedAt.shown || state.time - blockedAt.time < 2.8) return;
  blockedAt.shown = true;
  const { xs, W } = layoutMetrics(L);
  const i = xs.findIndex(
    (x, k) => ball.x >= x - 10 && ball.x < x + W + 10 && Math.abs(L.m[k] - ball.y) <= L.h[k] + 12,
  );
  const btn = $('.keys').children[i];
  if (!btn || btn.disabled) {
    $('#clue').textContent = L.tip;
    return;
  }
  btn.classList.add('guide');
  $('#clue').textContent =
    level === 1 && i === 1 && state.digits[1] < 5
      ? tr('Touche le centre jusqu’au 5.', 'Tap the middle digit up to 5.')
      : tr('Bille bloquée. Essaie le chiffre encadré.', 'Stuck? Try the highlighted digit.');
}

// One quiet arpeggio over a four-bar synth bass. Browser audio starts on touch.
let beat = 0;
setInterval(() => {
  if (!music || !on || !chime || document.hidden || !['game', 'code', 'home'].includes(view)) return;
  const root = [110, 87.307, 130.81, 98][Math.floor(beat / 8) % 4];
  if (beat % 4 === 0) tone(root, 0.56, 0, 'triangle', 0.023);
  tone(root * [2, 3, 4, 6, 4, 3, 4, 3][beat % 8], 0.26, 0, 'sine', 0.013);
  beat++;
}, 185);
