// Chapitre 5 : Gravité (Niveaux 41–50) — Anneaux anti-gravité, plafonds et sorties hautes.
export const CHAPTER_LEVELS = [
  // 41
  {
    name: 'Tête en bas',
    n: [4, 3, 0], m: [152, 132, 132], h: [72, 72, 72],
    p: [['rail', 152], ['rail', 60]], gravs: [[114, 142, -1]], exit: { x: 312, y: 6, top: true },
    star: [180, 74], low: 0, par: 4,
    tip: 'L’anneau cyan-rose inverse la gravité ! La bille roule au plafond vers la sortie haute.',
    help: 'Passe le 4 gauche à 5. Après l’anneau, la bille colle au plafond du 3 central : passe-le à 5 puis ouvre le 0 de droite en 1.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.g < 0 && s.ball.x > 165, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 42
  {
    name: 'Plafond néon',
    n: [3, 2, 0], m: [152, 152, 152], h: [76, 76, 76],
    p: [['rail', 76], ['rail', 76]], g: -1, exit: { x: 312, y: 6, top: true },
    star: [180, 96], low: 0, par: 6,
    tip: 'Départ la tête en bas ! Les chiffres 5 et 6 ouvrent le haut à droite.',
    help: 'Passe le 3 à 5 (le haut droit s’ouvre), le 2 central à 5, puis le 0 de droite à 1 pour monter dans la sortie.',
    _sol: {
      par: [
        [0.05, ['d0', 'd0']],
        { when: s => s.ball.x > 165, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 43
  {
    name: 'Double inversion',
    n: [4, 3, 0], m: [148, 148, 148], h: [72, 72, 72],
    p: [['rail', 148], ['rail', 76]], gravs: [[114, 138, -1], [246, 94, 1]],
    star: [180, 92], low: 0, par: 4,
    tip: 'Monte au plafond grâce au premier anneau, puis retombe vers la sortie basse grâce au second.',
    help: 'Passe le 4 à 5, puis le 3 central à 5 pour traverser le plafond. Le second anneau rétablit la gravité : ouvre le 0 de droite en 1.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.g < 0 && s.ball.x > 165, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 44
  {
    name: 'Rampe inversée',
    n: [4, 3, 0], m: [164, 132, 132], h: [72, 72, 72],
    p: [['arm', 164, 1], ['rail', 60]], gravs: [[118, 128, -1]], exit: { x: 312, y: 6, top: true },
    star: [180, 76], low: 0, par: 5,
    tip: 'Relève le pont orange pour atteindre l’anneau de gravité en hauteur.',
    help: 'Relève le pont orange puis passe le 4 à 5. Après l’inversion dans le 3 central, passe-le à 5 puis le 0 à 1.',
    _sol: {
      par: [
        [0.05, ['b0:-1', 'd0']],
        { when: s => s.ball.g < 0 && s.ball.x > 165, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 45
  {
    name: 'Propulsion',
    n: [1, 3, 0], m: [154, 140, 140], h: [74, 78, 74],
    p: [['spring', 228], ['rail', 62]], gravs: [[124, 122, -1]], exit: { x: 312, y: 6, top: true },
    star: [180, 78], low: 1, par: 4,
    tip: 'Le ressort jaune t’envoie droit dans l’anneau de gravité.',
    help: 'Passe le 1 gauche à 2. Le ressort te lance dans l’anneau : passe le 3 central à 5 puis le 0 de droite à 1.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.g < 0 && s.ball.x > 165, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 46
  {
    name: 'Porte céleste',
    n: [4, 3, 0], m: [148, 136, 136], h: [72, 72, 72],
    p: [['rail', 148], ['gate', 64]], gravs: [[114, 138, -1]], exit: { x: 312, y: 6, top: true },
    star: [246, 86], low: 0, par: 4,
    tip: 'En gravité inversée, tu roules SOUS le pont turquoise : passe quand il est actif.',
    help: 'Passe le 4 à 5. Une fois au plafond du 3 central, attends le pont turquoise puis passe le 3 à 5 et le 0 à 1.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.g < 0 && s.ball.x > 165 && s.bridges[1].active && s.bridges[1].phase < 0.35, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 47
  {
    name: 'Rebond céleste',
    n: [4, 3, 3], m: [136, 136, 136], h: [72, 72, 72],
    p: [['rail', 136], ['rail', 64]], gravs: [[114, 126, -1]], turns: [[196, 80, -1]],
    extra: [0, 64], exit: { x: 48, y: 6, top: true },
    star: [176, 80], low: 0, par: 7,
    tip: 'Inverse la gravité, rebondis vers la gauche au plafond et ouvre le toit du premier chiffre !',
    help: 'Passe le 4 à 5. La bille flotte au plafond et rebondit au centre vers la gauche : une fois revenue à gauche, passe le 5 à 1 (6 coups) pour la laisser monter dans la sortie.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.dir < 0 && s.ball.x < 65, do: ['d0', 'd0', 'd0', 'd0', 'd0', 'd0'] },
      ],
    },
  },
  // 48
  {
    name: 'Apesanteur',
    n: [4, 3, 0], m: [148, 138, 138], h: [72, 72, 72],
    p: [['arm', 148, 1], ['rail', 66]], gravs: [[116, 114, -1], [246, 128, -1]], warp: [128, 174, 246, 128],
    exit: { x: 312, y: 6, top: true },
    star: [180, 82], low: 0, par: 2,
    tip: 'Rampe baissée = portail direct vers le second anneau ! Rampe relevée = plafond central pour le cristal.',
    help: 'Raccourci : laisse le pont orange baissé, passe gauche (4→5) et droite (0→1). Pour le cristal, relève le pont orange avant de partir, traverse le centre (3→5) et ouvre aussi droite (0→1).',
    _sol: {
      par: [
        [0.05, ['d0', 'd2']],
      ],
      star: [
        [0.05, ['b0:-1', 'd0']],
        { when: s => s.ball.g < 0 && s.ball.x > 165, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 49
  {
    name: 'Bascule inversée',
    n: [4, 3, 0], m: [158, 134, 134], h: [72, 72, 72],
    p: [['flip', 144, 1], ['rail', 62]], gravs: [[114, 122, -1], [246, 82, 1]],
    star: [180, 78], low: 0, par: 4,
    tip: 'La bascule monte vers l’anneau de gravité, puis le second anneau te ramène vers le bas.',
    help: 'Passe le 4 à 5 pour relever la bascule et prendre l’anneau. Au centre, passe le 3 à 5 puis ouvre le 0 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.g < 0 && s.ball.x > 165, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 50 (Boss Ch.5)
  {
    name: 'Zéro-G',
    n: [4, 3, 3], m: [154, 136, 136], h: [72, 72, 72],
    p: [['rail', 154], ['rail', 64]], gravs: [[114, 144, -1], [246, 84, 1]], turns: [[322, 124, -1], [164, 124, 1]],
    extra: [1, 136], exit: { x: 180, y: 299, top: false },
    star: [298, 124], low: 0, par: 5,
    tip: 'Monte au plafond, traverse au-dessus, retombe à droite, rebondis vers le centre et sors en bas !',
    help: 'Passe le 4 à 5, puis le 3 central à 5. Après le second anneau et le rebond à droite, laisse la bille revenir au centre puis passe le 5 à 7.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.g < 0 && s.ball.x > 165, do: ['d1', 'd1'] },
        { when: s => s.ball.g > 0 && s.ball.dir > 0 && s.ball.x > 175 && s.ball.x < 205 && s.got, do: ['d1', 'd1'] },
      ],
    },
  },
];
