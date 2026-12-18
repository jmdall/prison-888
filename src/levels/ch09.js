// Chapitre 9 : Double circuit (Niveaux 81–90) — Tour 2×2 + portails inter-étages & câblage.
export const CHAPTER_LEVELS = [
  // 81
  {
    name: 'Téléporteur',
    layout: 'tower',
    n: [4, 1, 2, 1], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['gate', 116], ['rail', 394]],
    warps: [[180, 160, 267, 360, -1]],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [252, 130], low: 0, par: 3,
    tip: 'Tombe dans l’anneau violet pour sauter directement au rez-de-chaussée, ou traverse le pont pour le cristal !',
    help: 'Raccourci : attends que le pont turquoise s’éteigne pour plonger dans l’anneau, puis passe 3 (bas gauche) de 2 à 4. Pour le cristal, traverse le pont tant qu’il est actif.',
    _sol: {
      par: [
        { when: s => !s.bridges[0].active && s.bridges[0].phase > 0.62, do: 'd0' },
        { when: s => s.ball.dir < 0 && s.ball.y > 300 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
      star: [
        [0.05, 'd0'],
        { when: s => s.ball.dir < 0 && s.ball.y > 300 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 82
  {
    name: 'Câblage vertical',
    layout: 'tower',
    n: [4, 0, 2, 0], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 116], ['rail', 394]],
    links: [[0, 1], [0, 3]], caps: [1, 0, 2, 0],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 384], low: 0, par: 3,
    tip: 'Un seul clic en haut à gauche ouvre toute la colonne de droite (FIXE) !',
    help: 'Touche 1 (haut gauche) : il passe à 5 et ouvre aussi 2 et 4 en 1 ! En bas à gauche, passe 3 de 2 à 4.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 83
  {
    name: 'Croisement',
    layout: 'tower',
    n: [4, 0, 1, 0], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 116], ['rail', 394]],
    links: [[0, 2], [1, 3]], caps: [1, 1, 2, 0],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [290, 250], low: 0, par: 4,
    tip: 'Les câbles relient chaque chiffre du haut à celui du bas !',
    help: 'Touche 1 (1→5, 3 passe à 2) puis 2 (2→1, 4 passe à 1). En bas à gauche, passe 3 de 2 à 4.',
    _sol: {
      par: [
        [0.05, ['d0', 'd1']],
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 84
  {
    name: 'Diagonale',
    layout: 'tower',
    n: [4, 1, 0, 1], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['arm', 116, 1], ['rail', 394]],
    warps: [[180, 126, 267, 360, -1]],
    links: [[0, 2]], caps: [null, 0, 0, 0],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [252, 116], low: 0, par: 4,
    tip: 'Seul le chiffre 1 est actif : il pilote 3 (bas gauche) à distance ! Rampe basse = portail, rampe haute = cristal.',
    help: 'Record : laisse la rampe basse, clique 1 deux fois (4→6, 3 passe à 2) pour prendre le portail, puis 2 fois quand la bille entre en bas à gauche (3 passe à 4). Pour le cristal, relève la rampe d’abord.',
    _sol: {
      par: [
        [0.05, ['d0', 'd0']],
        { when: s => s.ball.dir < 0 && s.ball.y > 300 && s.ball.x < 120, do: ['d0', 'd0'] },
      ],
      star: [
        [0.05, ['b0:-1', 'd0']],
        { when: s => s.ball.x > 160, do: 'd0' },
        { when: s => s.ball.dir < 0 && s.ball.y > 300 && s.ball.x < 120, do: ['d0', 'd0'] },
      ],
    },
  },
  // 85 — Vrai Double Portail câblé
  {
    name: 'Double portail',
    layout: 'tower',
    n: [3, 9, 4, 3], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['gate', 116], ['rail', 332]], startDigit: 2, low: 0,
    openBottom: [1, 3], exit: { x: 267, y: 449, top: false },
    links: [[2, 0], [0, 1, -1], [3, 1, -1]], caps: [1, 3, 1, 1],
    warps: [[180, 322, 93, 106, 1], [288, 176, 267, 360, 1]],
    star: [180, 106], par: 6,
    tip: 'Deux portails en chaîne + double câble −1 : 1 et 4 reculent tous les deux haut droite !',
    help: 'Passe 3 à 5 (1 passe à 4) pour prendre le premier portail. En haut à gauche, guette le pont turquoise puis passe 1 à 5 (2 recule à 8) et clique 2 trois fois (8→1). Une fois dans le second portail, ouvre 4 (3→4) !',
    _sol: {
      par: [
        [0.05, 'd2'],
        { when: s => s.ball.y < 150 && s.ball.x < 130 && s.bridges[0].active && s.bridges[0].phase < 0.3, do: ['d0', 'd1', 'd1', 'd1'] },
        { when: s => s.ball.y > 340 && s.ball.x > 240, do: 'd3' },
      ],
    },
  },
  // 86 — Chaîne 2×2 inversée (départ haut droite, cascade 2→1→3→4, le 4 est FIXE !)
  {
    name: 'Chaîne 2×2',
    layout: 'tower',
    n: [1, 8, 9, 0], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 178], ['rail', 394]], startDigit: 1, dir: -1, low: 1,
    openBottom: [0, 3], exit: { x: 267, y: 449, top: false },
    links: [[1, 0], [0, 2], [2, 3]], caps: [2, 1, 1, 0],
    turns: [[64, 384, 1]],
    star: [180, 384], par: 4,
    tip: 'Cascade 2→1→3→4 : chaque chiffre débloque le suivant, jusqu’au 4 qui est FIXE !',
    help: 'Touche 2 (haut droite : 8→9, 1 passe à 2). Une fois la bille dans 1, clique 1 deux fois (2→4, 3 passe de 9 à 1 et s’ouvre !). En bas, clique 3 une fois (1→2, 4 passe à 1) !',
    _sol: {
      par: [
        [0.05, 'd1'],
        { when: s => s.ball.x < 75 && s.ball.vx === 0 && s.ball.y < 200, do: ['d0', 'd0'] },
        { when: s => s.ball.y > 370 && s.ball.x < 130 && s.ball.dir > 0, do: 'd2' },
      ],
    },
  },
  // 87 — Portail céleste câblé
  {
    name: 'Portail céleste',
    layout: 'tower',
    n: [8, 0, 4, 3], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 54], ['gate', 332]], startDigit: 2, low: 0,
    openBottom: [1], openTop: [1, 3], exit: { x: 267, y: 6, top: true },
    links: [[2, 3, -1], [0, 3]], caps: [2, 1, 1, 0],
    gravs: [[212, 322, -1], [267, 290, -1]], warps: [[180, 380, 267, 290, 1]],
    star: [204, 322], par: 4,
    tip: 'Bas droite est FIXE et recule quand tu ouvres bas gauche : utilise haut gauche (×2) pour ouvrir la cheminée !',
    help: 'Ouvre haut droite (0→1), passe bas gauche (4→5, pont éteint pour le portail ou actif pour le cristal : 4 recule à 2), puis clique haut gauche 2 fois (4 passe à 4).',
    _sol: {
      par: [
        [0.05, 'd1'],
        { when: s => !s.bridges[1].active && s.bridges[1].phase > 0.62, do: 'd2' },
        { when: s => s.ball.g < 0 && s.ball.x > 240, do: ['d0', 'd0'] },
      ],
      star: [
        [0.05, ['d1', 'd2']],
        { when: s => s.ball.g < 0 && s.ball.x > 240, do: ['d0', 'd0'] },
      ],
    },
  },
  // 88 — Soustraction (vrai conflit : ouvrir 1 referme 4 en 0, il faut utiliser 3 pour rouvrir 4 !)
  {
    name: 'Soustraction',
    layout: 'tower',
    n: [4, 1, 1, 1], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 116], ['rail', 394]],
    links: [[0, 3, -1], [2, 3]], caps: [1, 0, 3, 0],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 384], low: 0, par: 4,
    tip: 'Haut gauche retire 1 à bas droite (FIXE), bas gauche lui ajoute 1 : compense la soustraction sans fermer l’entrée !',
    help: 'Touche haut gauche (4→5, bas droite perd 1) et bas gauche une fois (1→2, bas droite revient à 1 — l’ordre est libre). Une fois la bille entrée en bas gauche, clique bas gauche deux fois (2→4).',
    _sol: {
      par: [
        [0.05, ['d0', 'd2']],
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 89
  {
    name: 'Ressort câblé',
    layout: 'tower',
    n: [1, 0, 2, 0], m: [116, 106, 332, 332], h: [62, 62, 62, 62],
    p: [['spring', 178], ['gate', 394]],
    links: [[0, 1]], caps: [1, 0, 2, 1],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 384], low: 1, par: 4,
    tip: 'Le ressort lance la bille à droite ; attends le pont turquoise du bas sur le toit du 0 !',
    help: 'Passe 1 à 2 (ça ouvre aussi 2 en 1 !). Attends le pont turquoise bas avant de passer 4 à 1, puis passe 3 de 2 à 4.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.y > 240 && s.bridges[1].active && s.bridges[1].phase < 0.3, do: 'd3' },
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 90 (Boss Ch.9) — Mur en L central : le treuil orange est 100% obligatoire !
  {
    name: 'Tableau électrique',
    layout: 'tower',
    n: [1, 0, 2, 0], m: [128, 110, 332, 332], h: [60, 62, 62, 62],
    p: [['pull', 188, 110], ['rail', 394]],
    walls: [[138, 226, 84, 10], [212, 118, 10, 108]],
    links: [[0, 1], [0, 3]], caps: [1, 0, 2, 0],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 146], low: 1, par: 4,
    tip: 'La marche centrale bloque le passage bas : hisse le treuil pour franchir le mur vers la colonne droite !',
    help: 'Passe haut gauche (1→2 : haut droite et bas droite passent à 1), hisse la nacelle orange dès que la bille embarque, puis passe bas gauche (2→4).',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 165, do: 'b0:-1' },
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
];
