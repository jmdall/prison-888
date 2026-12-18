const words = (fr, en, es, de, pt) => ({ fr, en, es, de, pt })[locale];
const daysLabel = words('jours', 'days', 'días', 'Tage', 'dias');
const reminderLabel = words(
  'Rappel du jour',
  'Daily reminder',
  'Aviso diario',
  'Tägliche Erinnerung',
  'Lembrete diário',
);
const lightning = words(
  'Traînée électrique',
  'Lightning trail',
  'Estela eléctrica',
  'Blitzspur',
  'Rastro elétrico',
);
const milestones = [
  [3, words('Étincelle', 'Spark', 'Chispa', 'Funke', 'Faísca')],
  [7, lightning],
  [14, 'Cyberpunk'],
  [30, words('Galaxie', 'Galaxy', 'Galaxia', 'Galaxie', 'Galáxia')],
  [60, 'Supernova'],
  [90, 'Prison 888'],
];
function dailyDays() {
  return dailySave.total || 0;
}
function weekOf(key) {
  const day = Date.parse(key + 'T00:00:00Z') / 86400000;
  return Math.floor((day + 3) / 7); // Weeks start on Monday.
}
function maintainStreak() {
  const last = dailySave.lastCompleted;
  if (last === dateKey() || last === dateKey(-1)) return;
  if (last === dateKey(-2) && dailySave.grace !== weekOf(dateKey(-1))) return;
  dailySave.streak = 0;
}
function dailyWin() {
  if (dailySave.lastCompleted === dateKey()) return;
  maintainStreak();
  if (dailySave.streak && dailySave.lastCompleted === dateKey(-2)) dailySave.grace = weekOf(dateKey(-1));
  dailySave.streak++;
  dailySave.lastCompleted = dateKey();
  dailySave.total = dailyDays() + 1;
  syncDaily();
  const prize = milestones.find(([n]) => dailyDays() === n);
  if (prize && !DEMO) {
    announcements.push('✦ ' + dailyDays() + ' ' + daysLabel + ' · ' + prize[1]);
    if (!toastTimer) showAnnouncement();
  }
}
function clockLabel() {
  const m = dailySave.minute ?? 1110;
  return [Math.floor(m / 60), m % 60].map((n) => String(n).padStart(2, '0')).join(':');
}
function syncDaily() {
  if (!DEMO)
    window.Prison?.syncDaily?.(
      dailySave.minute ?? 1110,
      dailySave.lastCompleted,
      tr('Code du jour', 'Daily code'),
      words(
        'Une nouvelle cellule à ouvrir.',
        'A new cell to open.',
        'Una nueva celda por abrir.',
        'Eine neue Zelle wartet.',
        'Uma nova cela para abrir.',
      ),
      words(
        'Quel code ouvrira la cage aujourd’hui ?',
        'Which code opens the cage today?',
        '¿Qué código abre la celda hoy?',
        'Welcher Code öffnet heute die Zelle?',
        'Qual código abre a cela hoje?',
      ),
    );
}
function setReminder(on) {
  dailySave.asked = true;
  save();
  syncDaily();
  window.Prison.setReminder(on);
}
function reminderOffer(show, modal, body) {
  if (DEMO || !window.Prison?.setReminder || dailySave.asked || window.Prison.reminderEnabled()) return;
  dailySave.asked = true;
  save();
  show(
    '✓ ' + tr('Code du jour', 'Daily code'),
    words(
      'Un rappel vers',
      'A reminder around',
      '¿Un aviso sobre las',
      'Erinnerung gegen',
      'Um lembrete por volta das',
    ) +
      ' ' +
      clockLabel() +
      ' ?',
  );
  for (const [label, on] of [
    [words('Activer', 'Enable', 'Activar', 'Aktivieren', 'Ativar'), true],
    [words('Plus tard', 'Later', 'Más tarde', 'Später', 'Mais tarde'), false],
  ]) {
    const b = document.createElement('button');
    b.textContent = label;
    b.style.cssText = 'display:block;width:100%;margin-top:12px';
    b.onclick = () => {
      modal.close();
      if (on) setReminder(true);
    };
    body.append(b);
  }
}
function dailyOptions(button, text) {
  if (DEMO) return;
  if (window.Prison?.setReminder) {
    const b = button('', () => setReminder(!window.Prison.reminderEnabled()));
    window.refreshReminder = () => {
      b.textContent =
        reminderLabel + ' · ' + (window.Prison.reminderEnabled() ? tr('Activé', 'On') : tr('Coupé', 'Off'));
    };
    window.refreshReminder();
    text(
      words(
        'Heure approximative · Aucun rappel si le défi est fait.',
        'Approximate time · No reminder after a win.',
        'Hora aproximada · Sin aviso tras ganar.',
        'Ungefähre Uhrzeit · Keine Erinnerung nach dem Sieg.',
        'Horário aproximado · Sem aviso após vencer.',
      ),
    );
    const field = document.createElement('input');
    field.type = 'time';
    field.value = clockLabel();
    field.className = 'row';
    field.setAttribute('aria-label', reminderLabel);
    field.onchange = () => {
      if (!field.value) return;
      dailySave.minute = field.valueAsNumber / 60000;
      save();
      syncDaily();
    };
    document.querySelector('#content').append(field);
  }
  if (dailyDays() >= 7)
    button(lightning + ' · ' + (dailySave.electric ? tr('Activé', 'On') : tr('Coupé', 'Off')), () => {
      dailySave.electric = !dailySave.electric;
      save();
      panel('prefs');
    });
}
function dailyPrizes(text) {
  text('✦ ' + tr('Code du jour', 'Daily code') + ' · ' + dailyDays() + ' ' + daysLabel);
  text(
    words(
      'Un oubli par semaine est permis. Tes récompenses restent acquises.',
      'One missed day per week is fine. Keep all rewards.',
      'Puedes faltar un día a la semana. Conservas tus premios.',
      'Ein Fehltag pro Woche ist erlaubt. Belohnungen bleiben.',
      'Você pode pular um dia por semana. Os prêmios ficam.',
    ),
  );
  const list = document.createElement('div');
  list.className = 'milestones';
  for (const [n, name] of milestones) {
    const item = document.createElement('span');
    item.classList.toggle('earned', dailyDays() >= n);
    item.textContent = (dailyDays() >= n ? '✓ ' : n + ' · ') + name;
    list.append(item);
  }
  document.querySelector('#content').append(list);
}
