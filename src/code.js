// The campaign, daily run and incoming challenges have separate personal records.
const codeProgress = { edition: 41, legacy: [], path: [], daily: null, opened: 0, gold: 0, resume: 0 };
function resetCodes() {
  Object.assign(codeProgress, {
    edition: 41,
    legacy: [],
    path: [],
    daily: null,
    opened: 0,
    gold: 0,
    resume: 0,
  });
  storeCodes();
}
function storeCodes() {
  codeProgress.opened = codeProgress.path.filter((b, i) => b?.best || codeProgress.legacy[i]?.best).length;
  codeProgress.gold = codeProgress.path.filter(
    (b, i) => b?.best?.gold || codeProgress.legacy[i]?.best?.gold,
  ).length;
  try {
    localStorage.setItem(savePrefix + 'codes', JSON.stringify(codeProgress));
  } catch {}
}
function newBook() {
  return { attempts: 0, best: null, history: [] };
}
try {
  const old = JSON.parse(localStorage.getItem(savePrefix + 'codes'));
  if (old && Array.isArray(old.path)) {
    const valid = (b) => b && Number.isSafeInteger(b.attempts) && Array.isArray(b.history);
    codeProgress.path = old.path.slice(0, 30).map((b) => (valid(b) ? b : null));
    // Retain earned medals and archive attempts, never compare different boards.
    if (old.edition !== 41) {
      codeProgress.legacy = codeProgress.path;
      codeProgress.path = Array(codeProgress.legacy.length).fill(null);
    } else if (Array.isArray(old.legacy)) codeProgress.legacy = old.legacy;
    if (old.edition === 41 && valid(old.daily)) codeProgress.daily = old.daily;
    if (Number.isInteger(old.resume) && old.resume >= 0 && old.resume < 30) codeProgress.resume = old.resume;
    storeCodes();
  }
} catch {}
function codeOfDay(key) {
  return 30 + ((Date.parse(key + 'T00:00:00Z') / 86400000) % (CELLS.length - 30));
}

const codeMode = (() => {
  const root = document.getElementById('codeHost').attachShadow({ mode: 'open' });
  root.append(document.getElementById('codeTemplate').content.cloneNode(true));
  const $ = (id) => root.getElementById(id);
  const ctx = $('board').getContext('2d');
  ctx.scale(3, 3);
  const artist = createRenderer(ctx, createRng(888));
  let index,
    cell,
    book,
    run,
    mode,
    challenge,
    phase,
    day,
    ghost = [],
    trace = [],
    focus = -1,
    assisted = false,
    winAt = 0,
    trail = [],
    speed = 1,
    last = 0,
    acc = 0;
  const reels = [];
  const tics = (n) => n + tr(n === 1 ? ' tic' : ' tics', n === 1 ? ' tick' : ' ticks');
  const pad = (n) => String(n + 1).padStart(2, '0');
  const names = [tr('gauche', 'left'), tr('centre', 'middle'), tr('droite', 'right')];
  const copy = (fr, en, es, de, pt) => ({ fr, en, es, de, pt })[locale];
  const lessons = [
    copy(
      'Tourne la molette gauche. Observe le mur avant de lancer.',
      'Turn the left dial. Watch the wall before launching.',
      'Gira la rueda izquierda. Observa el muro.',
      'Dreh links und beobachte die Wand.',
      'Gire à esquerda e observe a parede.',
    ),
    copy(
      'Un arrêt de 0,6 s ajoute 1 au chiffre et coûte un tic.',
      'Each 0.6 s stop adds 1 to a digit and costs a tick.',
      'Cada pausa de 0,6 s suma 1 y cuesta un tic.',
      'Nach 0,6 s Stillstand steigt die Ziffer um 1. Das kostet einen Tick.',
      'Cada parada de 0,6 s soma 1 e custa um tique.',
    ),
    copy(
      'Suis la trace bleue du dernier essai. Change un seul chiffre.',
      'Follow the blue trail from your last run. Change one digit.',
      'Sigue el rastro azul anterior. Cambia una cifra.',
      'Folge der letzten blauen Spur. Ändere eine Ziffer.',
      'Siga o rastro azul anterior. Mude um número.',
    ),
    copy(
      'Cherche un chemin qui passe par le cristal ◆.',
      'Find a route through the crystal ◆.',
      'Busca una ruta por el cristal ◆.',
      'Finde einen Weg durch den Kristall ◆.',
      'Busque um caminho pelo cristal ◆.',
    ),
    copy(
      'Pour l’or ★, vise le cristal et le minimum de tics sans indice.',
      'For gold ★, get the crystal in the fewest ticks without hints.',
      'Para el oro ★, cristal y mínimo de tics sin pistas.',
      'Gold ★ braucht Kristall und minimale Ticks ohne Tipp.',
      'Ouro ★ exige cristal e mínimo de tiques sem dicas.',
    ),
  ];
  const aided = copy(
    'Indice utilisé · Rejoue sans aide pour l’or.',
    'Hint used · Retry unaided for gold.',
    'Con pista · Repite sin ayuda para el oro.',
    'Mit Tipp · Versuche es für Gold ohne Hilfe.',
    'Com dica · Tente sem ajuda pelo ouro.',
  );
  const sound = (f, len) => tone(f, len);
  const modal = $('modal');
  $('exit').setAttribute('aria-label', tr('Accueil', 'Home'));
  $('help').setAttribute('aria-label', tr('Indice', 'Hint'));
  $('cells').setAttribute('aria-label', tr('Cellule', 'Cell'));
  $('sound').setAttribute('aria-label', tr('Son', 'Sound'));
  const say = (text, gold = false) => {
    $('message').textContent = text;
    $('message').className = gold ? 'gold' : '';
  };
  const dayLabel = () =>
    new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short' }).format(new Date(day + 'T12:00:00'));
  const title = () =>
    mode === 'daily'
      ? tr('Code du jour', 'Daily code')
      : mode === 'friend'
        ? tr('Défi', 'Challenge')
        : tr('Code secret', 'Secret code');
  function open(kind, id, target) {
    if (modal.open) modal.close();
    if (kind === 'daily') maintainStreak();
    switchScreen('code');
    mode = kind;
    challenge = target;
    day = dateKey();
    $('modeTitle').textContent = title();
    $('download').hidden = !DEMO;
    $('download').onclick = () => document.getElementById('download').click();
    $('cells').replaceChildren();
    if (kind === 'path')
      for (let i = 0; i < codeLimit(); i++)
        $('cells').add(
          new Option(
            tr('Cellule ', 'Cell ') +
              pad(i) +
              (codeProgress.path[i]?.best?.gold || codeProgress.legacy[i]?.best?.gold ? ' ★' : ''),
            i,
          ),
        );
    else
      $('cells').add(
        new Option(
          kind === 'daily' ? dayLabel() + ' · ↗ ' + dailySave.streak : '№ ' + pad(id) + ' · ' + tics(target),
          kind === 'daily' ? codeOfDay(day) : id,
        ),
      );
    if(kind==='path'&&limited())$('cells').add(new Option('✦ Premium · +20',10));
    select(kind === 'daily' ? codeOfDay(day) : kind === 'path' ? Math.min(codeProgress.resume,codeLimit()-1) : id);
  }
  function select(i) {
    if(mode==='path'&&i>=codeLimit())return offer();
    index = i;
    cell = mode === 'friend' && !incoming.has('v') && LEGACY_CELLS[i] ? LEGACY_CELLS[i] : CELLS[i];
    ghost = [];
    focus = -1;
    winAt = 0;
    if (mode === 'daily') {
      if (codeProgress.daily?.date !== day) codeProgress.daily = { ...newBook(), date: day };
      book = codeProgress.daily;
    } else if (mode === 'friend') book = newBook();
    else {
      codeProgress.resume = i;
      book = codeProgress.path[i] ??= newBook();
    }
    assisted = !!book.aided;
    $('cells').value = i;
    edit(book.code && /^\d{3}$/.test(book.code) ? book.code : cell.start);
  }
  for (let i = 0; i < 3; i++) {
    const reel = document.createElement('div');
    reel.className = 'dial';
    reel.innerHTML = '<button class="digit"></button><button>−</button><button>+</button>';
    const [value, minus, plus] = reel.children;
    for (const [button, label] of [
      [value, '↕'],
      [minus, '−'],
      [plus, '+'],
    ])
      button.setAttribute('aria-label', label + ' ' + names[i]);
    let y,
      dragged = false;
    value.onpointerdown = (e) => {
      dragged = false;
      y = e.clientY;
      value.setPointerCapture(e.pointerId);
    };
    value.onpointermove = (e) => {
      if (!value.hasPointerCapture(e.pointerId)) return;
      const steps = Math.trunc((y - e.clientY) / 23);
      if (steps) {
        dragged = true;
        y -= steps * 23;
        turn(i, steps);
      }
    };
    value.onclick = (e) => {
      if (!dragged || !e.detail) turn(i, 1);
    };
    minus.onclick = () => turn(i, -1);
    plus.onclick = () => turn(i, 1);
    $('reels').append(reel);
    reels.push(reel);
  }
  function turn(i, delta) {
    if (phase === 'play') return;
    const digits = [...book.code];
    digits[i] = (Number(digits[i]) + (delta % 10) + 10) % 10;
    edit(digits.join(''));
    sound(310 + i * 85, 0.045);
  }
  function edit(code) {
    phase = 'edit';
    focus = -1;
    winAt = 0;
    book.code = code;
    trail = [];
    run = prepareCode(cell.level, code);
    speed = 1;
    update();
  }
  function counters() {
    $('ticks').textContent = tics(run.ticks);
    $('record').textContent = tr('Record ', 'Best ') + (book.best?.ticks ?? '–');
    $('history').textContent = tr('Essais', 'Attempts') + ' · ' + book.attempts;
  }
  function update() {
    const live = phase === 'play',
      result = phase === 'result',
      won = run.s.won;
    const gold = won && run.ticks === cell.gold && run.s.got && !run.aided;
    $('target').textContent = '★ ' + tics(cell.gold) + ' + ◆';
    $('sound').textContent = on ? '♪' : '×';
    $('cells').disabled = live || mode !== 'path';
    $('count').textContent =
      mode === 'path'
        ? '★ ' + pathCount(true) + '/' + codeLimit()
        : mode === 'daily'
          ? '✦ ' + dailyDays() + ' ' + daysLabel
          : '№ ' + pad(index);
    $('progress').hidden = mode !== 'path';
    $('progress').innerHTML = CELLS.slice(0, codeLimit())
      .map(
        (_, i) =>
          '<i class="' +
          (codeProgress.path[i]?.best?.gold || codeProgress.legacy[i]?.best?.gold
            ? 'won'
            : codeProgress.path[i]?.best || codeProgress.legacy[i]?.best
              ? 'done'
              : '') +
          (i === index ? ' here' : '') +
          '"></i>',
      )
      .join('');
    $('hint').hidden = live || mode !== 'path' || gold || (book.hintUsed && !assisted);
    $('hint').disabled = assisted || book.hintUsed;
    $('hint').textContent = tr('Indice', 'Hint') + (assisted ? ' ✓' : ' ✧');
    $('hint').title = copy(
      'Un indice par cellule · Pas d’or sur cet essai',
      'One hint per cell · No gold on this attempt',
      'Una pista por celda · Sin oro en este intento',
      'Ein Tipp pro Zelle · Kein Gold bei diesem Versuch',
      'Uma dica por cela · Sem ouro nesta tentativa',
    );
    $('history').disabled = live;
    $('share').hidden = !book.best || live || (result && won && mode !== 'path');
    $('share').textContent = tr('Partager ↗', 'Share ↗');
    $('extra').hidden = !live && !result;
    $('extra').textContent = live ? tr('Arrêter', 'Stop') : tr('Modifier', 'Edit');
    $('launch').classList.toggle('next', result && won);
    $('launch').textContent = live
      ? speed === 1
        ? '▶▶ ×3'
        : '▶ ×1'
      : result && won
        ? mode !== 'path'
          ? tr('Partager ↗', 'Share ↗')
          : limited() && index===9 ? 'Premium ✦' : index === 29
            ? tr('Bilan', 'Summary')
            : tr('Suivante →', 'Next →')
        : result
          ? tr('Réessayer', 'Retry')
          : tr('▶ Libérer la bille', '▶ Release');
    reels.forEach((r, i) => {
      r.querySelector('.digit').textContent = book.code[i];
      r.classList.remove('lit');
      r.querySelectorAll('button').forEach((b) => (b.disabled = live));
    });
    counters();
    if (
      mode === 'path' &&
      index === 0 &&
      !book.attempts &&
      !assisted &&
      phase === 'edit' &&
      book.code === cell.start
    )
      reels[0].classList.add('lit');
    if (live) say(book.code + ' · ' + tr('Observe les chiffres.', 'Watch the digits.'));
    else if (result) {
      if (gold) say('★ ' + tr('Code d’or !', 'Golden code!') + ' · ' + tics(run.ticks), true);
      else if (won && run.aided) say('✓ ' + aided);
      else if (won)
        say(
          tr('Sortie', 'Exit') +
            ' · ' +
            tics(run.ticks) +
            (run.s.got ? ' ◆' : '') +
            (mode === 'friend' && run.ticks < challenge ? ' · ' + tr('Défi réussi !', 'Challenge won!') : ''),
        );
      else if (run.end === 'fall') say(tr('Chute !', 'Fall!') + ' · ' + tics(run.ticks));
      else say(tr('Passage bloqué. Modifie le code.', 'Blocked. Change the code.'));
    } else if (assisted) say(aided);
    else if (mode === 'path' && index < 5) say(lessons[index]);
    else if (mode === 'friend') say(tr('Score à battre', 'Score to beat') + ' · ' + tics(challenge));
    else
      say(
        tr(
          'Règle les chiffres. Chaque blocage ajoute 1 au chiffre et coûte un tic.',
          'Set the digits. Each stop adds 1 to a digit and costs one tick.',
        ),
      );
  }
  function launch() {
    unlockAudio();
    if (phase === 'play') {
      speed = speed === 1 ? 3 : 1;
      $('launch').textContent = speed === 1 ? '▶▶ ×3' : '▶ ×1';
      return;
    }
    if (mode === 'daily' && day !== dateKey()) return open('daily');
    if (phase === 'result' && run.s.won) {
      if (mode !== 'path') return share();
      if (index === 29)
        return show(tr('Bilan', 'Summary'), codeProgress.opened + '/30 · ★ ' + codeProgress.gold);
      return select(index + 1);
    }
    book.attempts++;
    storeCodes();
    run = prepareCode(cell.level, book.code);
    trail = [];
    trace = [];
    focus = -1;
    run.aided = assisted;
    phase = 'play';
    last = performance.now();
    acc = 0;
    speed = 1;
    update();
    sound(440);
  }
  function complete() {
    phase = 'result';
    ghost = trace;
    assisted = book.aided = false;
    if (run.s.won) winAt = performance.now();
    const before = trophies();
    const entry = {
      code: book.code,
      ticks: run.ticks,
      got: run.s.got,
      won: run.s.won,
      aided: run.aided,
      gold: !run.aided && run.s.won && run.s.got && run.ticks === cell.gold,
      attempt: book.attempts,
    };
    book.history.unshift(entry);
    book.history.length = Math.min(12, book.history.length);
    if (
      entry.won &&
      (!book.best ||
        (entry.gold && !book.best.gold) ||
        entry.ticks < book.best.ticks ||
        (entry.ticks === book.best.ticks && entry.got && !book.best.got))
    )
      book.best = entry;
    if (entry.won && mode === 'daily' && day === dateKey() && dailySave.lastCompleted !== day) {
      dailyWin();
      stats.daily = Math.max(stats.daily || 0, dailySave.streak);
      $('cells').options[0].textContent = dayLabel() + ' · ↗ ' + dailySave.streak;
    }
    if (mode === 'path' && entry.gold)
      $('cells').options[index].textContent = tr('Cellule ', 'Cell ') + pad(index) + ' ★';
    if (mode !== 'friend') {
      storeCodes();
      announce(before);
      pendingSkins.clear();
      save();
    }
    sound(entry.won ? 660 : 145, 0.25);
    if (entry.won) {
      tone(entry.gold ? 1320 : 880, 0.29, 0.13);
      buzz(24);
    }
    update();
    if (entry.won && mode === 'daily' && day === dateKey()) reminderOffer(show, modal, $('body'));
  }
  function frame(now) {
    const elapsed = Math.max(0, Math.min(80, now - last));
    last = now;
    if (!document.hidden && !$('modal').open && phase === 'play') {
      acc += elapsed * speed;
      while (acc >= 1000 / 120 && phase === 'play') {
        acc -= 1000 / 120;
        const ticks = run.ticks;
        advanceCode(run);
        if (!trace.length || run.s.time - trace.at(-1).time >= 1 / 30)
          trace.push({ x: run.s.ball.x, y: run.s.ball.y, time: run.s.time });
        if (run.ticks !== ticks) {
          const { i, before, after } = run.changes.at(-1);
          reels.forEach((r, k) => r.classList.toggle('lit', k === i));
          sound(490 + 90 * i);
          counters();
          say(' +1 · ' + names[i] + ' · ' + before + ' → ' + after);
        }
        if (run.end) complete();
      }
    }
    const s = run.s;
    artist.draw({
      state: s,
      hand: null,
      specks: [],
      trail,
      skin,
      shake: 0,
      chapter: Math.floor((cell.id - 1) / 10),
      t: now / 1000,
      fallText: tr('Chute !', 'Fall!'),
    });
    if (phase === 'edit' && ghost.length) {
      ctx.save();
      ctx.beginPath();
      for (const [j, p] of ghost.entries()) {
        const prev = ghost[j - 1];
        if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 24) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = '#75ecffbb';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 5]);
      ctx.stroke();
      ctx.restore();
    }
    if (focus >= 0) {
      const { xs, W } = layoutMetrics(s.L);
      ctx.save();
      ctx.strokeStyle = '#ffdc70';
      ctx.lineWidth = 2;
      ctx.strokeRect(xs[focus] - 5, s.L.m[focus] - s.L.h[focus] - 5, W + 10, 2 * s.L.h[focus] + 20);
      ctx.restore();
    }
    if (!reduced && winAt && now - winAt < 850) {
      const t = (now - winAt) / 850;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      for (let j = 0; j < 24; j++) {
        ctx.fillStyle = ['#ffe279', '#75ffe1', '#ff71a7'][j % 3];
        ctx.fillRect(180 + Math.cos(j * 2.4) * 160 * t, 160 + Math.sin(j * 2.4) * 150 * t + 80 * t * t, 4, 7);
      }
      ctx.restore();
    }
    if (phase === 'play' && s.time - run.since > 0.07) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(
        s.ball.x,
        s.ball.y,
        15,
        -Math.PI / 2,
        Math.PI * 2 * Math.min(1, (s.time - run.since) / 0.6) - Math.PI / 2,
      );
      ctx.strokeStyle = '#ffda69';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }
  function show(title, text) {
    $('title').textContent = title;
    $('body').textContent = text;
    modal.showModal();
  }
  function pause() {
    if (phase === 'play' && !modal.open)
      show(tr('Pause', 'Pause'), tr('Ferme pour reprendre.', 'Close to resume.'));
  }
  function back() {
    if (modal.open) modal.close();
    else goHome();
  }
  function share() {
    const b = book.best;
    shareCard(
      title(),
      (mode === 'daily' ? dayLabel() : '№ ' + pad(index)) +
        ' · ' +
        tics(b.ticks) +
        (b.gold ? ' ★' : '') +
        ' · ' +
        tr('Essais', 'Attempts') +
        ' ' +
        b.attempt,
      (cell.level.legacyCode ? 'code=' : 'v=41&code=') + index + '&score=' + b.ticks,
    );
  }
  $('exit').onclick = back;
  $('sound').onclick = () => {
    on = !on;
    save();
    $('sound').textContent = on ? '♪' : '×';
    sound(600);
  };
  $('share').onclick = share;
  $('launch').onclick = launch;
  $('extra').onclick = () => edit(book.code);
  $('cells').onchange = (e) => select(+e.target.value);
  $('help').onclick = () =>
    show(
      title(),
      tr(
        'Change les chiffres avant le départ. Après 0,6 s de blocage, un chiffre avance de 1. Pour l’or, atteins le minimum de tics avec le cristal.',
        'Set the digits before launch. After 0.6 s at a wall, a digit advances by 1. Get the crystal with the fewest ticks for gold.',
      ) + (mode === 'path' ? ' ' + $('hint').title : ''),
    );
  modal.querySelector('.close').onclick = () => modal.close();
  $('history').onclick = () => {
    show(tr('Essais', 'Attempts'), book.attempts + ' · ' + tr('Record ', 'Best ') + (book.best?.code ?? '–'));
    const archived = mode === 'path' && codeProgress.legacy[index]?.best;
    if (archived)
      $('body').append(
        document.createElement('br'),
        'v4.0 · ' + tics(archived.ticks) + (archived.gold ? ' ★' : ' ✓'),
      );
    for (const entry of book.history) {
      const b = document.createElement('button');
      b.style.width = '100%';
      b.textContent = entry.code + ' · ' + tics(entry.ticks) + (entry.gold ? ' ★' : entry.won ? ' ✓' : ' ×');
      b.onclick = () => {
        modal.close();
        edit(entry.code);
      };
      $('body').append(b);
    }
  };
  $('hint').onclick = () => {
    if (book.hintUsed || assisted || mode !== 'path' || phase === 'play') return;
    if (phase === 'result') edit(book.code);
    const preview = prepareCode(cell.level, book.code);
    while (!preview.end && !preview.changes.length) advanceCode(preview);
    focus = preview.changes[0]?.i ?? Math.min(2, Math.max(0, Math.floor(preview.s.ball.x / 126)));
    reels[focus].classList.add('lit');
    book.hintUsed = book.aided = assisted = true;
    storeCodes();
    $('hint').disabled = true;
    const hint = preview.changes.length
      ? copy('Premier arrêt', 'First stop', 'Primera pausa', 'Erster Halt', 'Primeira parada')
      : copy('Observe le passage', 'Check the path', 'Mira el paso', 'Prüfe den Weg', 'Observe o caminho');
    say(hint + ' · ' + names[focus] + '. ' + aided);
  };
  return { open, frame, back, pause,refreshAccess(){if(mode==='path')open('path')} };
})();
