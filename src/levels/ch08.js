// Chapitre 8 : Ascension (Niveaux 71–80) — Tour verticale 2×2 + gravité inversée & sorties hautes.
export const CHAPTER_LEVELS = [
  // 71
  {
    name: 'Ascension',
    layout: 'tower',
    n: [6, 6, 4, 3], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 54], ['rail', 332]], startDigit: 2, low: 0,
    openBottom: [1], openTop: [0, 3], exit: { x: 93, y: 6, top: true },
    links: [[2, 3, -1], [0, 1, -1]], caps: [5, 1, 1, 2],
    gravs: [[212, 322, -1]], turns: [[290, 73, -1]],
    star: [180, 73], par: 9,
    tip: 'Monte à l’étage au plafond, mais n’ouvre haut gauche qu’à la fin : son câble −1 referme haut droite !',
    help: 'Passe 3 à 5 (4 recule à 2), 2 à 7, puis 4 de 2 à 4 pour monter au plafond. Une fois la bille entrée dans le 6 en haut à gauche, passe-le à 1.',
    _sol: {
      par: [
        [0.05, ['d2', 'd1']],
        { when: s => s.ball.g < 0 && s.ball.x > 240, do: ['d3', 'd3'] },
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
  // 73 — Fusée directe câblée vers la sortie haute droite
  {
    name: 'Montée mécanique',
    layout: 'tower',
    n: [8, 0, 1, 3], m: [116, 116, 344, 332], h: [62, 62, 60, 62],
    p: [['rail', 54], ['spring', 404]], startDigit: 2, low: 1,
    openBottom: [1], openTop: [1, 3], exit: { x: 267, y: 6, top: true },
    links: [[2, 3, -1], [0, 3]], caps: [2, 1, 1, 0],
    gravs: [[212, 295, -1]],
    star: [290, 220], par: 4,
    tip: 'Bas droite est FIXE et recule quand tu ouvres bas gauche : utilise haut gauche pour le rouvrir !',
    help: 'Passe 3 (bas gauche) à 2 (4 recule à 2) et 2 (haut droite) à 1. Clique 1 (haut gauche) deux fois quand la bille est entrée en bas à droite pour faire passer 4 à 4.',
    _sol: {
      par: [
        [0.05, ['d2', 'd1']],
        { when: s => s.ball.g < 0 && s.ball.x > 240, do: ['d0', 'd0'] },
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
    links: [[0, 1, -1]], caps: [5, 0, 1, 1],
    gravs: [[212, 322, -1]], turns: [[290, 73, -1]],
    star: [180, 73], par: 7,
    tip: 'Attends le pont turquoise haut avant d’ouvrir bas droite, et touche haut gauche en dernier (son câble −1 ferme le 7) !',
    help: 'Passe 3 à 5. Quand le pont turquoise du haut revient, passe 4 de 3 à 4. Une fois en haut à gauche, passe le 6 à 1.',
    _sol: {
      par: [
        [0.05, 'd2'],
        { when: s => s.ball.g < 0 && s.ball.x > 240 && s.bridges[0].phase > 0.72, do: 'd3' },
        { when: s => s.ball.dir < 0 && s.ball.y < 100 && s.ball.x < 120, do: ['d0', 'd0', 'd0', 'd0', 'd0'] },
      ],
    },
  },
  // 75 — Grand circuit complet avec câblage et porte haute
  {
    name: 'Rampe d’envol',
    layout: 'tower',
    n: [3, 7, 4, 0], m: [116, 116, 344, 316], h: [62, 62, 60, 60],
    p: [['gate', 54], ['arm', 344, 1]], startDigit: 2, low: 0,
    openBottom: [1, 3], openTop: [3], exit: { x: 267, y: 449, top: false },
    links: [[2, 3, -1], [0, 3]], caps: [2, 0, 1, 0],
    extra: [[138, 116, 84]],
    gravs: [[212, 304, -1], [100, 73, 1]], turns: [[290, 73, -1], [66, 106, 1]],
    star: [180, 73], par: 4,
    tip: 'Bas droite est FIXE : ouvre-le via haut gauche, et lance la bille au bon cycle du pont turquoise haut !',
    help: 'Relève la rampe orange basse et passe 1 (haut gauche) de 3 à 5 (4 passe à 2). Pendant que le pont turquoise du haut est éteint (juste avant son retour), passe 3 à 5 (4 descend à 1) !',
    _sol: {
      par: [
        [0.05, ['b1:-1', 'd0', 'd0']],
        { when: s => s.bridges[0].phase > 0.72, do: 'd2' },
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
    n: [3, 0, 2, 8], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['gate', 54], ['rail', 394]], startDigit: 3, dir: -1, low: 1,
    openBottom: [0], openTop: [1], exit: { x: 267, y: 6, top: true },
    links: [[3, 0], [0, 1, -1]], caps: [1, 2, 0, 1],
    gravs: [[180, 384, -1]], warps: [[67, 210, 93, 86, 1]],
    star: [180, 73], par: 4,
    tip: 'Ferme le bas de haut gauche en 5 pour guider la bille dans le portail, et pars au bon cycle du pont turquoise haut !',
    help: 'Pendant que le pont turquoise du haut est éteint (juste avant son retour), passe 4 à 9 (1 passe à 4), 1 à 5 (2 recule à 9) et clique 2 deux fois (9→1) pour filer jusqu’au toit droit.',
    _sol: {
      par: [
        { when: s => s.bridges[0].phase > 0.65, do: ['d3', 'd0', 'd1', 'd1'] },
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
    p: [['gate', 54], ['flip', 330, 1]], startDigit: 2, low: 0,
    openBottom: [1], openTop: [0, 3], exit: { x: 93, y: 6, top: true },
    links: [[0, 1, -1]], caps: [5, 0, 1, 0],
    gravs: [[180, 304, -1]], turns: [[290, 73, -1]],
    star: [180, 73], par: 6,
    tip: 'Lance au bon cycle du pont turquoise haut, et garde tes coups sur haut gauche pour la fin !',
    help: 'Quand le pont turquoise du haut va revenir, passe 3 (bas gauche) à 5 (la bascule monte). Une fois en haut à gauche, passe le 6 à 1.',
    _sol: {
      par: [
        { when: s => s.bridges[0].phase > 0.72, do: 'd2' },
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
    links: [[1, 3, -1], [0, 1, -1]], caps: [5, 1, 1, 2],
    gravs: [[204, 322, -1]], turns: [[290, 73, -1]],
    star: [180, 73], par: 10,
    tip: 'Ouvrir haut droite recule bas droite, et toucher haut gauche trop tôt referme haut droite ! Guette aussi le pont turquoise.',
    help: 'Passe 2 à 7 (4 recule à 2) et 3 à 2, puis monte la nacelle. Attends le pont turquoise haut avant de cliquer 4 deux fois (2→4). Une fois dans le 6 en haut à gauche, passe-le à 1.',
    _sol: {
      par: [
        [0.05, ['d1', 'd2']],
        { when: s => s.ball.ride === 1 && s.ball.x > 165, do: 'b1:-1' },
        { when: s => s.ball.g < 0 && s.ball.x > 240 && s.bridges[0].phase > 0.72, do: ['d3', 'd3'] },
        { when: s => s.ball.dir < 0 && s.ball.y < 100 && s.ball.x < 120, do: ['d0', 'd0', 'd0', 'd0', 'd0'] },
      ],
    },
  },
];
