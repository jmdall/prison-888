// Chapitre 4 : Demi-tour (Niveaux 31–40) — Pare-chocs inverseurs de sens et allers-retours.
export const CHAPTER_LEVELS = [
  // 31
  {
    name: 'Demi-tour',
    n: [4, 2, 3], m: [128, 128, 128], h: [72, 72, 72],
    p: [['rail', 128], ['rail', 128]], turns: [[322, 118, -1], [164, 118, 1]], exit: { x: 180, y: 299, top: false },
    star: [298, 118], low: 0, par: 6,
    tip: 'Le losange doré renvoie la bille vers la gauche ! La sortie est sous le chiffre central.',
    help: 'Passe le 4 gauche à 5. Entre dans le 2 central puis passe-le à 5. Après le rebond dans le 3 de droite, laisse la bille revenir au centre puis passe le 5 à 7.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.dir < 0 && s.ball.x < 195, do: ['d1', 'd1'] },
      ],
    },
  },
  // 32
  {
    name: 'Aller-retour',
    n: [4, 3, 1], m: [130, 130, 130], h: [72, 72, 72],
    p: [['rail', 130], ['rail', 130]], turns: [[196, 120, -1]], exit: { x: 48, y: 299, top: false },
    star: [176, 120], low: 0, par: 3,
    tip: 'Va toucher le losange au centre pour rebondir vers la sortie de gauche.',
    help: 'Passe le 4 gauche à 5 pour traverser. Dès que la bille revient dans le 5 gauche, passe-le à 7 (2 coups) pour ouvrir la sortie.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.dir < 0 && s.ball.x < 70, do: ['d0', 'd0'] },
      ],
    },
  },
  // 33
  {
    name: 'Rebond haut',
    n: [1, 2, 3], m: [152, 130, 130], h: [72, 86, 72],
    p: [['spring', 224], ['rail', 130]], walls: [[134, 140, 10, 84]],
    turns: [[322, 120, -1], [164, 120, 1]], exit: { x: 180, y: 299, top: false },
    star: [298, 120], low: 1, par: 6,
    tip: 'Saute au centre, file rebondir tout à droite puis reviens ouvrir la sortie centrale.',
    help: 'Passe le 1 gauche à 2 pour sauter dans le 2 central. Passe-le à 5 pour rebondir à droite, puis à 7 dès que la bille revient au centre.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y < 128, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.dir < 0 && s.ball.x < 195, do: ['d1', 'd1'] },
      ],
    },
  },
  // 34
  {
    name: 'À contresens',
    n: [2, 2, 8], m: [132, 132, 132], h: [70, 70, 70],
    p: [['rail', 202], ['rail', 202]], startDigit: 2, dir: -1,
    turns: [[32, 192, 1]], exit: { x: 180, y: 299, top: false },
    star: [48, 192], low: 1, par: 3,
    tip: 'Départ à droite vers la gauche ! Le 9 ouvre le bas gauche, et le 4 ouvre le fond.',
    help: 'Passe le 8 de droite à 9. Au centre, passe le 2 à 3 pour filer vers le rebond gauche. Au retour vers la droite, passe le 3 central à 4.',
    _sol: {
      par: [
        [0.05, 'd2'],
        { when: s => s.ball.x < 200, do: 'd1' },
        { when: s => s.ball.dir > 0 && s.ball.x > 110, do: 'd1' },
      ],
    },
  },
  // 35
  {
    name: 'Écho orange',
    n: [4, 2, 3], m: [158, 126, 126], h: [74, 66, 66],
    p: [['arm', 158, 1], ['rail', 126]], walls: [[134, 136, 10, 74]],
    turns: [[322, 116, -1], [164, 116, 1]], exit: { x: 180, y: 299, top: false },
    star: [118, 130], low: 0, par: 7,
    tip: 'Monte par la rampe orange, rebondis à droite et ouvre la sortie au centre.',
    help: 'Relève le pont orange, passe le 4 à 5 et le 2 central à 5. Après le rebond à droite, laisse la bille revenir au centre puis passe le 5 à 7.',
    _sol: {
      par: [
        [0.05, ['b0:-1', 'd0']],
        { when: s => s.ball.x > 165, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.dir < 0 && s.ball.x < 195, do: ['d1', 'd1'] },
      ],
    },
  },
  // 36
  {
    name: 'Pendule',
    n: [4, 2, 3], m: [126, 126, 126], h: [70, 70, 70],
    p: [['rail', 126], ['gate', 126]], turns: [[322, 116, -1], [164, 116, 1]], exit: { x: 180, y: 299, top: false },
    star: [298, 116], low: 0, par: 6,
    tip: 'Attends le tout début du pont turquoise pour faire l’aller ET le retour avant qu’il ne s’éteigne !',
    help: 'Passe le 4 à 5. Dans le 2 central, attends que le pont turquoise se rallume puis passe 2→5 pour rebondir à droite et revenir. De retour au centre, passe 5→7.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.bridges[1].active && s.bridges[1].phase < 0.12, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.dir < 0 && s.ball.x < 195, do: ['d1', 'd1'] },
      ],
    },
  },
  // 37
  {
    name: 'Ping-pong',
    n: [2, 8, 0], m: [130, 130, 130], h: [72, 72, 72],
    p: [['rail', 202], ['rail', 202]], startDigit: 1, dir: -1,
    turns: [[32, 192, 1]],
    star: [48, 192], low: 1, par: 5,
    tip: 'Pars du centre vers la gauche pour prendre le cristal, puis repars tout à droite !',
    help: 'Passe le 8 central à 9 pour aller toucher le losange gauche. De retour au centre, passe le 9 à 2 (3 coups) et ouvre le 0 de droite en 1.',
    _sol: {
      par: [
        [0.05, 'd1'],
        { when: s => s.ball.dir > 0 && s.ball.x > 160, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.dir > 0 && s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 38
  {
    name: 'Treuil retour',
    n: [1, 2, 3], m: [148, 128, 128], h: [72, 86, 68],
    p: [['pull', 220, 128], ['rail', 128]], walls: [[134, 138, 10, 82]],
    turns: [[322, 118, -1], [164, 118, 1]], exit: { x: 180, y: 299, top: false },
    star: [300, 118], low: 1, par: 7,
    tip: 'Hisse la nacelle orange, file rebondir tout à droite puis ouvre le centre en 7.',
    help: 'Passe à 2 à gauche, hisse la nacelle, passe le 2 central à 5. Après le rebond dans le 3, laisse la bille revenir au centre puis passe le 5 à 7.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 110, do: 'b0:-1' },
        { when: s => s.ball.x > 165 && s.ball.y < 126, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.dir < 0 && s.ball.x < 195, do: ['d1', 'd1'] },
      ],
    },
  },
  // 39
  {
    name: 'Bascule miroir',
    n: [4, 2, 3], m: [160, 128, 128], h: [74, 66, 66],
    p: [['flip', 144, 1], ['rail', 128]], turns: [[322, 118, -1], [164, 118, 1]], exit: { x: 180, y: 299, top: false },
    star: [118, 124], low: 0, par: 6,
    tip: 'Monte par la bascule bleue, rebondis à droite et transforme le centre pour descendre.',
    help: 'Passe le 4 à 5 (bascule haute), puis le 2 central à 5. Après le rebond à droite, laisse la bille rentrer au centre puis passe le 5 à 7.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y < 126, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.dir < 0 && s.ball.x < 195, do: ['d1', 'd1'] },
      ],
    },
  },
  // 40 (Boss Ch.4) — Boomerang impossible à contourner : départ centre vers la gauche, deux ponts turquoise !
  {
    name: 'Boomerang',
    n: [2, 8, 0], m: [130, 130, 130], h: [70, 70, 70],
    p: [['gate', 200], ['gate', 200]], startDigit: 1, dir: -1,
    turns: [[32, 190, 1]], exit: { x: 312, y: 299, top: false },
    star: [48, 190], low: 1, par: 5,
    tip: 'Pars vers la gauche dès le début du pont turquoise, rebondis puis retraverse tout vers la droite !',
    help: 'Attends que le pont turquoise s’allume, passe le 8 central à 9 pour rebondir dans le 2 gauche et revenir au centre. Au cycle suivant, passe le 9 central à 2 (3 coups) et ouvre le 0 de droite en 1.',
    _sol: {
      par: [
        { when: s => s.bridges[0].active && s.bridges[0].phase < 0.08, do: 'd1' },
        { when: s => s.ball.dir > 0 && s.ball.x > 160 && s.bridges[1].active && s.bridges[1].phase < 0.25, do: ['d1', 'd1', 'd1', 'd2'] },
      ],
    },
  },
];
