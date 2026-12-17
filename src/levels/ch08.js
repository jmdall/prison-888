// Chapitre 8 : Ascension (Niveaux 71–80) — Tour verticale 2×2 + gravité inversée & sorties hautes.
export const CHAPTER_LEVELS = [
  // 71
  {
    name: 'Ascension',
    layout: 'tower',
    n: [6, 6, 4, 3], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 54], ['rail', 332]], startDigit: 2, low: 0,
    openBottom: [1], openTop: [0, 3], exit: { x: 93, y: 6, top: true },
    gravs: [[212, 322, -1]], turns: [[290, 73, -1]],
    star: [180, 73], par: 8,
    tip: 'Pars du rez-de-chaussée, inverse la gravité, monte à l’étage et sors par le toit !',
    help: 'Passe 3 à 5, 4 de 3 à 4 et 2 à 7 pour rebondir au plafond. Une fois la bille entrée dans le 6 en haut à gauche, passe-le à 1.',
    _sol: {
      par: [
        [0.05, ['d2', 'd1']],
        { when: s => s.ball.g < 0 && s.ball.x > 240, do: 'd3' },
        { when: s => s.ball.dir < 0 && s.ball.y < 100 && s.ball.x < 120, do: ['d0', 'd0', 'd0', 'd0', 'd0'] },
      ],
    },
  },
  // 72
  {
    name: 'Tour inversée',
    layout: 'tower',
    n: [3, 6, 2, 1], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 54], ['rail', 394]], startDigit: 0, g: -1, dir: 1, low: 0,
    openBottom: [1, 2], exit: { x: 93, y: 449, top: false },
    gravs: [[267, 76, 1]], turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 73], par: 5,
    tip: 'Départ au plafond en haut ! L’anneau à droite rétablit la gravité pour descendre vers la sortie.',
    help: 'Passe 1 (haut gauche) à 5 et 2 (haut droite) à 7. L’anneau te fait retomber jusqu’au rez-de-chaussée : passe 3 de 2 à 4.',
    _sol: {
      par: [
        [0.05, ['d0', 'd0', 'd1']],
        { when: s => s.ball.dir < 0 && s.ball.y > 300 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 73 — Fusée directe vers la sortie haute droite (finit sans les 5 clics!)
  {
    name: 'Montée mécanique',
    layout: 'tower',
    n: [8, 0, 1, 3], m: [116, 116, 344, 332], h: [62, 62, 60, 62],
    p: [['rail', 54], ['spring', 404]], startDigit: 2, low: 1,
    openBottom: [1], openTop: [1, 3], exit: { x: 267, y: 6, top: true },
    gravs: [[212, 295, -1]],
    star: [290, 220], par: 3,
    tip: 'Le ressort du bas te propulse dans l’anneau de gravité : ouvre toute la colonne droite vers le toit !',
    help: 'Passe 3 (bas gauche) à 2, 4 (bas droite) de 3 à 4 quand la bille entre, et 2 (haut droite) de 0 à 1 pour filer droit dans la sortie haute.',
    _sol: {
      par: [
        [0.05, ['d2', 'd1']],
        { when: s => s.ball.g < 0 && s.ball.x > 240, do: 'd3' },
      ],
    },
  },
  // 74
  {
    name: 'Plafond turquoise',
    layout: 'tower',
    n: [6, 7, 4, 3], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['gate', 54], ['rail', 332]], startDigit: 2, low: 0,
    openBottom: [1], openTop: [0, 3], exit: { x: 93, y: 6, top: true },
    gravs: [[212, 322, -1]], turns: [[290, 73, -1]],
    star: [180, 73], par: 7,
    tip: 'Attends que le pont turquoise du haut soit actif avant d’ouvrir le 3 en bas à droite.',
    help: 'Passe 3 à 5. La bille attend sous le 3 en bas à droite : quand le pont turquoise du haut revient, passe 4 de 3 à 4. En haut à gauche, passe le 6 à 1.',
    _sol: {
      par: [
        [0.05, 'd2'],
        { when: s => s.ball.g < 0 && s.ball.x > 240 && s.bridges[0].phase > 0.72, do: 'd3' },
        { when: s => s.ball.dir < 0 && s.ball.y < 100 && s.ball.x < 120, do: ['d0', 'd0', 'd0', 'd0', 'd0'] },
      ],
    },
  },
  // 75 — Grand circuit complet : monte à droite, plafond vers gauche, retombe et retraverse vers la sortie bas-droite !
  {
    name: 'Rampe d’envol',
    layout: 'tower',
    n: [5, 7, 4, 0], m: [116, 116, 344, 316], h: [62, 62, 60, 60],
    p: [['rail', 54], ['arm', 344, 1]], startDigit: 2, low: 0,
    openBottom: [1, 3], openTop: [3], exit: { x: 267, y: 449, top: false },
    extra: [[138, 116, 84]],
    gravs: [[212, 304, -1], [100, 73, 1]], turns: [[290, 73, -1], [66, 106, 1]],
    star: [180, 73], par: 3,
    tip: 'Monte à droite, traverse le plafond, retombe dans le 5 puis fonce vers la sortie bas-droite !',
    help: 'Relève la rampe orange basse, passe 3 (bas gauche) à 5 et 4 (bas droite) à 1 : la bille fait tout le tour de la tour !',
    _sol: {
      par: [
        [0.05, ['b1:-1', 'd2', 'd3']],
      ],
    },
  },
  // 76
  {
    name: 'Double gravité',
    layout: 'tower',
    n: [4, 6, 2, 1], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 54], ['rail', 394]], startDigit: 0, low: 0,
    openBottom: [1, 2], exit: { x: 93, y: 449, top: false },
    gravs: [[118, 106, -1], [272, 76, 1]], turns: [[290, 384, -1], [72, 384, 1]],
    extra: [[138, 116, 84]],
    star: [180, 73], par: 4,
    tip: 'Passe par le plafond en haut pour le cristal, puis retrouve la gravité dans le 7 à droite !',
    help: 'Passe 1 (haut gauche) à 5 et 2 (haut droite) à 7. L’anneau te ramène au sol : passe 3 de 2 à 4.',
    _sol: {
      par: [
        [0.05, ['d0', 'd1']],
        { when: s => s.ball.dir < 0 && s.ball.y > 300 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 77
  {
    name: 'Tour miroir',
    layout: 'tower',
    n: [4, 0, 2, 8], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 54], ['rail', 394]], startDigit: 3, dir: -1, low: 1,
    openBottom: [0], openTop: [1], exit: { x: 267, y: 6, top: true },
    gravs: [[180, 384, -1]], warps: [[67, 210, 93, 86, 1]],
    star: [180, 73], par: 3,
    tip: 'Départ en bas à droite vers la gauche ! Envole-toi dans l’anneau de gauche vers le toit droit.',
    help: 'Passe 4 à 9, 1 (haut gauche) à 5 et 2 (haut droite) à 1 : la bille monte dans le portail gauche puis traverse tout le plafond.',
    _sol: {
      par: [
        [0.05, ['d3', 'd0', 'd1']],
      ],
    },
  },
  // 78 — Catapulte + choix de hauteur vers la sortie haute droite !
  {
    name: 'Catapulte céleste',
    layout: 'tower',
    n: [8, 0, 1, 3], m: [116, 116, 344, 332], h: [62, 62, 60, 62],
    p: [['rail', 54], ['launch', 404]], startDigit: 2, low: 1,
    openBottom: [1], openTop: [1, 3], exit: { x: 267, y: 6, top: true },
    gravs: [[204, 300, -1]],
    star: [290, 180], par: 4,
    tip: 'Déclenche la catapulte pour atteindre l’anneau anti-gravité, puis ouvre la colonne droite vers le toit !',
    help: 'Passe 3 à 2 et 2 (haut droite) à 1. Tire la catapulte quand la bille est dessus, puis passe 4 (bas droite) de 3 à 4.',
    _sol: {
      par: [
        [0.05, ['d2', 'd1']],
        { when: s => s.ball.ride === 1 && s.ball.x > 165, do: 'b1' },
        { when: s => s.ball.g < 0 && s.ball.x > 240, do: 'd3' },
      ],
    },
  },
  // 79
  {
    name: 'Bascule céleste',
    layout: 'tower',
    n: [6, 7, 4, 1], m: [116, 116, 344, 322], h: [62, 62, 60, 60],
    p: [['rail', 54], ['flip', 330, 1]], startDigit: 2, low: 0,
    openBottom: [1], openTop: [0, 3], exit: { x: 93, y: 6, top: true },
    gravs: [[180, 304, -1]], turns: [[290, 73, -1]],
    star: [180, 73], par: 6,
    tip: 'Un seul geste en bas relève la bascule vers l’anneau de gravité !',
    help: 'Passe 3 (bas gauche) à 5 (geste 1 : bascule haute vers l’anneau !). Une fois au plafond à gauche, passe le 6 à 1.',
    _sol: {
      par: [
        [0.05, 'd2'],
        { when: s => s.ball.dir < 0 && s.ball.y < 100 && s.ball.x < 120, do: ['d0', 'd0', 'd0', 'd0', 'd0'] },
      ],
    },
  },
  // 80 (Boss Ch.8)
  {
    name: 'Stratosphère',
    layout: 'tower',
    n: [6, 6, 1, 3], m: [116, 116, 344, 332], h: [62, 62, 60, 62],
    p: [['gate', 54], ['pull', 404, 332]], startDigit: 2, low: 1,
    openBottom: [1], openTop: [0, 3], exit: { x: 93, y: 6, top: true },
    gravs: [[204, 322, -1]], turns: [[290, 73, -1]],
    star: [180, 73], par: 9,
    tip: 'Hisse le treuil du bas vers l’anneau, ouvre le 3 de droite au bon moment et file sous le pont turquoise !',
    help: 'Passe 2 à 7, 3 à 2 et monte la nacelle. Attends le pont turquoise haut avant de passer 4 de 3 à 4. En haut à gauche, passe le 6 à 1.',
    _sol: {
      par: [
        [0.05, ['d1', 'd2']],
        { when: s => s.ball.ride === 1 && s.ball.x > 165, do: 'b1:-1' },
        { when: s => s.ball.g < 0 && s.ball.x > 240 && s.bridges[0].phase > 0.72, do: 'd3' },
        { when: s => s.ball.dir < 0 && s.ball.y < 100 && s.ball.x < 120, do: ['d0', 'd0', 'd0', 'd0', 'd0'] },
      ],
    },
  },
];
