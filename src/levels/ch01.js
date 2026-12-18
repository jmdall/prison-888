// Chapitre 1 : Les toits (Niveaux 1–10) — Chiffres 7 segments, rampes orange et ressorts.
export const CHAPTER_LEVELS = [
  // 01 (Original #1)
  {
    name: 'Premier saut',
    n: [4, 1, 0], m: [124, 124, 145], h: [78, 70, 72],
    p: [['rail', 124], ['rail', 194]], star: [182, 184], low: 0, par: 3,
    tip: 'Touche un chiffre pour ajouter 1. La bille roule à droite vers la sortie verte.',
    help: 'Passe le 4 à 5. Quand la bille est dans le 1, change-le en 2. Termine avec 1 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y > 180, do: 'd1' },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 02 (Original #2)
  {
    name: 'L’aiguillage',
    n: [4, 2, 0], m: [152, 120, 128], h: [76, 64, 78],
    p: [['arm', 152, 1], ['rail', 120]], star: [119, 124], low: 0, par: 6,
    tip: 'Fais glisser le bout orange vers le haut ou touche le pont pour le relever.',
    help: 'Relève le pont orange. Passe à 5 à gauche puis au centre, et à 1 à droite.',
    _sol: {
      par: [
        [0.05, ['b0:-1', 'd0']],
        { when: s => s.ball.x > 165, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 03 (Original #3)
  {
    name: 'Tremplin',
    n: [1, 2, 0], m: [145, 128, 116], h: [70, 87, 68],
    p: [['spring', 215], ['rail', 128]], star: [106, 142], low: 1, par: 5,
    tip: 'Le ressort jaune te propulse. Prépare le chiffre d’arrivée avant de sauter.',
    help: 'Passe à 2 à gauche. Le ressort envoie la bille en haut du 2 central. Passe ensuite à 5 au centre et à 1 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y < 125, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 04 (Original #4)
  {
    name: 'Deux étages',
    n: [4, 1, 0], m: [164, 132, 142], h: [78, 64, 81],
    p: [['arm', 164, 1], ['rail', 132]], star: [182, 123], low: 0, extra: [1, 196], par: 3,
    tip: 'Deux chemins. Passe par le haut pour le cristal ou par le bas pour économiser tes gestes.',
    help: 'Par le bas, laisse tomber la bille dans le 1 avant de passer à 2. Pour le cristal, relève la rampe et prépare le 2 avant de partir.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y > 180, do: 'd1' },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
      star: [
        [0.05, ['b0:-1', 'd1', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y < 130, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 05 (New)
  {
    name: 'Escalier néon',
    n: [4, 3, 9], m: [112, 144, 174], h: [64, 68, 66],
    p: [['rail', 112], ['rail', 144]], star: [180, 134], low: 0, par: 5,
    tip: 'La bille descend d’étage en étage : ouvre chaque chiffre juste après son arrivée.',
    help: 'Passe le 4 gauche à 5. Au centre, passe le 3 à 5. À droite, passe le 9 à 1.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y > 125, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: ['d2', 'd2'] },
      ],
    },
  },
  // 06 (New)
  {
    name: 'Double aiguillage',
    n: [4, 3, 5], m: [162, 130, 108], h: [74, 64, 64],
    p: [['arm', 162, 1], ['arm', 130, 1]], star: [252, 98], low: 0, par: 7,
    tip: 'Deux ponts orange à relever pour grimper jusqu’au toit de droite.',
    help: 'Relève les deux ponts orange, passe à 5 à gauche puis au centre (3 → 5), et vise 7 à droite.',
    _sol: {
      par: [
        [0.05, ['b0:-1', 'b1:-1', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y < 126, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 260, do: ['d2', 'd2'] },
      ],
    },
  },
  // 07 (New)
  {
    name: 'Bond en chaîne',
    n: [1, 1, 0], m: [152, 136, 120], h: [72, 82, 68],
    p: [['spring', 224], ['spring', 218]], star: [248, 128], low: 1, par: 3,
    tip: 'Deux ressorts successifs : laisse la bille retomber au fond du 1 central.',
    help: 'Passe à 2 à gauche. Quand la bille touche le bas du 1 central, passe-le à 2. Termine avec 1 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 168 && s.ball.y > 205, do: 'd1' },
        { when: s => s.ball.x > 265, do: 'd2' },
      ],
    },
  },
  // 08 (New)
  {
    name: 'Saut périlleux',
    n: [0, 3, 6], m: [158, 132, 132], h: [74, 86, 68],
    p: [['spring', 232], ['rail', 132]], star: [182, 122], low: 1, par: 5,
    tip: 'Un 0 fermé en bas doit passer à 2 pour laisser filer la bille vers le ressort.',
    help: 'Passe le 0 gauche à 2. Après le saut dans le 3 central, passe-le à 5 puis ouvre le 6 de droite en 7.',
    _sol: {
      par: [
        [0.05, ['d0', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y < 128, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 09 (New)
  {
    name: 'Pente douce',
    n: [4, 3, 6], m: [152, 120, 152], h: [64, 62, 64],
    p: [['arm', 152, 1], ['arm', 120, -1]], star: [252, 142], low: 0, par: 6,
    tip: 'Relève le premier pont orange pour monter au centre, puis abaisse le second pour descendre à droite.',
    help: 'Relève le pont gauche, abaisse le pont droit, passe 4→5, 3→5 au centre et 6→7 à droite.',
    _sol: {
      par: [
        [0.05, ['b0:-1', 'b1:1', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y < 120, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 10 (New — Boss Ch.1)
  {
    name: 'Grand toit',
    n: [1, 3, 5], m: [152, 132, 108], h: [72, 82, 64],
    p: [['spring', 224], ['arm', 132, 1]], walls: [[266, 128, 10, 56]],
    caps: [1, 2, 2], star: [252, 98], low: 1, par: 6,
    tip: 'Relève impérativement la rampe orange avant le saut : un muret bloque le passage bas et tes coups sont comptés !',
    help: 'Relève le pont orange de droite. Passe à 2 à gauche, puis le 3 central à 5 après le saut. Termine par 7 à droite.',
    _sol: {
      par: [
        [0.05, ['b1:-1', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y < 128, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 260, do: ['d2', 'd2'] },
      ],
    },
  },
];
