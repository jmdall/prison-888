const savePrefix = DEMO ? 'prison888.demo.' : 'prison888.';
const languages = { fr: 'Français', en: 'English', es: 'Español', de: 'Deutsch', pt: 'Português (Brasil)' };
let locale = navigator.language.toLowerCase().split('-')[0];
try {
  locale = localStorage.getItem(savePrefix + 'language') || locale;
} catch {}
if (!Object.prototype.hasOwnProperty.call(languages, locale)) locale = 'en';
const english = locale !== 'fr';
const column = ['es', 'de', 'pt'].indexOf(locale);
function translate(text) {
  if (column < 0) return text;
  const key = text.trim();
  const translated =
    lexicon.get(key)?.[column] || lexicon.get(key[0]?.toUpperCase() + key.slice(1))?.[column];
  return translated ? text.replace(key, translated) : text;
}
function tr(fr, en) {
  return english ? translate(en) : fr;
}
function languageButtons(button) {
  const select = document.createElement('select');
  select.className = 'row';
  select.setAttribute('aria-label', 'Language');
  for (const [key, name] of Object.entries(languages))
    select.add(new Option(name, key, false, key === locale));
  select.onchange = () => {
    try {
      localStorage.setItem(savePrefix + 'language', select.value);
      location.reload();
    } catch {
      alert(tr('Stockage local indisponible', 'Local storage unavailable'));
    }
  };
  document.getElementById('content').append(select);
}
function localizeGame() {
  if (!english) return;
  document.documentElement.lang = locale;
  const labels = {
    options: 'Settings',
    dismiss: 'Close',
    game: 'Guide the ball through the digits to the green exit.',
    sound: 'Mute',
    level: 'Select level',
  };
  for (const [id, label] of Object.entries(labels))
    document.getElementById(id).setAttribute('aria-label', translate(label));
  const buttons = {
    browse: 'Journey',
    wardrobe: 'Marbles',
    reset: 'Restart',
    hint: 'Hint',
    rate: 'Review on Google Play ↗',
    download: '94 more levels on Google Play ↗',
  };
  for (const [id, label] of Object.entries(buttons))
    document.getElementById(id).lastChild.textContent = translate(label);
  document.getElementById('moves').previousSibling.textContent = translate('moves ').toUpperCase();
  const chapters = [
    ['Rooftops', 'Digits, ramps and springs'],
    ['Machines', 'Timed bridges, lifts and winches'],
    ['Passages', 'Seesaws, catapults and portals'],
    ['U-turn', 'Bounces and round trips'],
    ['Gravity', 'Ceilings, flips and high exits'],
    ['Wiring', 'Linked digits and limited moves'],
    ['Tower 88/88', 'Two winding floors'],
    ['Ascent', 'Vertical tower and reversed gravity'],
    ['Double circuit', 'Portals between floors and 2×2 wiring'],
    ['Prison 8888', 'All mechanics combined'],
  ];
  CHAPTERS.forEach((c, i) => {
    [c.name, c.sub] = chapters[i].map(translate);
  });
  const skins = [
    ['Sun', 'Classic smile'],
    ['Ninja', 'Stealth headband'],
    ['Cool', 'Neon shades'],
    ['Cyclops', 'Giant eye'],
    ['Kitten', 'Ears and whiskers'],
    ['Pirate', 'Bold eye patch'],
    ['Robot', 'LED visor'],
    ['Imp', 'Playful horns'],
    ['Wizard', 'Starry hat'],
    ['Aurora', 'Rainbow trail'],
    ['Ghost', 'Spectral aura'],
    ['King 888', 'Royal crown'],
    ['Comet', 'Fire cat'],
    ['Eclipse', 'Astral ninja'],
    ['Nova', 'Legendary · Twin suns'],
    ['Pulsar', 'Legendary · Orbit'],
  ];
  SKINS.forEach((s, i) => {
    if(s[8])s[0]=milestones.find(([d])=>d===s[8])[1];
    else [s[0], s[6]] = skins[i].map(translate);
  });
  catalogue.forEach((l) => {
    l.name = column < 0 ? l.en[0] : levelNames[column][l.original];
    l.tip = translate(l.en[1]);
    l.help = l.en[2].replace('Crystal', translate('Crystal'));
  });
}

const awardLabels = [
  ['First escape', 'Clear a level'],
  ['No safety net', 'Perfect a level without hints'],
  ['Untouchable', 'Clear 5 different levels without falling or restarting'],
  ['Persistent', 'Win after 20 falls in one level'],
  ['Second chance', 'Beat a level time'],
  ['Efficient', 'Beat your move record'],
  ['Spring loaded', 'Win after a spring jump'],
  ['Scenic route', 'Win after a U-turn'],
  ['Upside down', 'Win after flipping gravity'],
  ['Through walls', 'Win after a portal'],
  ['In orbit', 'Win after a catapult launch'],
  ['Prisoner 888', 'Make 888 moves'],
  ['Perfect escape', 'Earn 30 stars in a chapter'],
  ['Royal collection', 'Earn 10 crowns'],
  ['Rendezvous', 'Solve the daily code'],
  ['Regular', 'Clear the daily challenge 3 days in a row'],
  ['Halfway', 'Clear 50 levels'],
  ['Freedom', 'Clear 100 levels'],
  ['Collector', 'Collect every crystal'],
  ['Legend', 'Earn every star'],
  ['Ultimate crown', 'Earn all 100 crowns'],
];
