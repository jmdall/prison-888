// Chapitre 3 : Les passages (Niveaux 21–30) — Portails, catapultes et combinaisons avancées.
export const CHAPTER_LEVELS = [
  // 21 (Original #10)
  {
    name: 'Le passage',
    n: [4, 2, 1], m: [128, 128, 122], h: [70, 76, 80],
    p: [['gate', 128], ['rail', 128]], star: [186, 119], low: 0, warp: [133, 159, 244, 99], par: 1,
    tip: 'Laisse-toi tomber dans l’anneau violet pour prendre le raccourci.',
    help: 'Pont déployé, passe à 5 à gauche, puis à 5 au centre. Pont absent, tombe dans l’anneau pour éviter le détour.',
    _sol: {
      par: [
        { when: s => !s.bridges[0].active && s.bridges[0].phase > 0.62, do: 'd0' },
      ],
      star: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165, do: ['d1', 'd1', 'd1'] },
      ],
    },
  },
  // 22 (Original #11)
  {
    name: 'Le détour',
    n: [4, 1, 2], m: [154, 122, 122], h: [82, 64, 64],
    p: [['arm', 154, 1], ['pull', 186, 122]], walls: [[266, 132, 10, 62]],
    star: [182, 177], low: 0, warp: [127, 169, 244, 162], par: 7,
    tip: 'Choisis ta route à gauche, puis remonte la nacelle à droite pour franchir la marche.',
    help: 'Laisse le pont en bas pour prendre l’anneau (ou relève-le puis passe le 1 central à 2 pour le cristal). Monte la nacelle et passe le 2 de droite à 7.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 1, do: 'b1:-1' },
        { when: s => s.ball.x > 260, do: ['d2', 'd2', 'd2', 'd2', 'd2'] },
      ],
      star: [
        [0.05, ['b0:-1', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y > 175, do: 'd1' },
        { when: s => s.ball.ride === 1, do: 'b1:-1' },
        { when: s => s.ball.x > 260, do: ['d2', 'd2', 'd2', 'd2', 'd2'] },
      ],
    },
  },
  // 23 (Original #12)
  {
    name: 'Catapulte',
    n: [1, 2, 0], m: [156, 135, 133], h: [73, 94, 83],
    p: [['launch', 229], ['rail', 135]], star: [124, 130], low: 1, par: 6,
    tip: 'Tire la plaque orange vers le bas et relâche quand la bille est dessus.',
    help: 'Passe à 2. Quand la bille est sur la plaque, tire-la vers le bas puis relâche. Au centre, passe à 5 et ouvre le 0 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 108, do: 'b0' },
        { when: s => s.ball.x > 165 && s.ball.y < 132, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 24 (Original #13)
  {
    name: 'Deux ascenseurs',
    n: [1, 2, 2], m: [166, 154, 108], h: [86, 98, 89],
    p: [['lift', 252, 154], ['lift', 197, 108]], star: [265, 120], low: 1, par: 6,
    tip: 'Prends le deuxième ascenseur pendant sa descente.',
    help: 'Passe le 1 gauche à 2 pour monter dans le 2 central. Attends que le second ascenseur redescende, puis passe à 5. Entre dans le 2 de droite et passe-le à 4 (viser 7 coûte 3 gestes de plus).',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y < 152 && s.bridges[1].y > 160 && Math.sin(s.time * 2.35 + 2.4) < 0, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 276 && s.ball.y < 110, do: ['d2', 'd2'] },
      ],
    },
  },
  // 25 (Original #14)
  {
    name: 'Ricochet',
    n: [1, 2, 1], m: [151, 140, 108], h: [81, 92, 64],
    p: [['launch', 232], ['arm', 140, -1]], star: [258, 158], low: 1, par: 5,
    tip: 'Vise le cristal avec la rampe de droite avant de déclencher la catapulte.',
    help: 'Lance la bille dans le 2 central. Pour le cristal, abaisse le pont de droite avant de passer à 5 au milieu.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 108, do: 'b0' },
        { when: s => s.ball.x > 165 && s.ball.y < 138, do: ['d1', 'd1', 'd1'] },
      ],
      star: [
        [0.05, ['b1:1', 'd0']],
        { when: s => s.ball.ride === 0 && s.ball.x > 108, do: 'b0' },
        { when: s => s.ball.x > 165 && s.ball.y < 138, do: ['d1', 'd1', 'd1'] },
      ],
    },
  },
  // 26 (Original #15)
  {
    name: 'La grande fuite',
    n: [4, 2, 8], m: [160, 128, 110], h: [78, 64, 76],
    p: [['arm', 160, 1], ['gate', 128]], star: [181, 119], low: 0, warp: [128, 176, 240, 98], par: 4,
    tip: 'Les anneaux sont reliés. Pour le cristal, traverse le chiffre central.',
    help: 'Le bas mène à l’anneau. Pour le cristal, relève la rampe et traverse le 2. Passe le centre à 5 dès le retour du pont. Termine avec 1 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 250, do: ['d2', 'd2', 'd2'] },
      ],
      star: [
        [0.05, ['b0:-1', 'd0']],
        { when: s => s.ball.x > 165 && s.bridges[1].active && s.bridges[1].phase < 0.35, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: ['d2', 'd2', 'd2'] },
      ],
    },
  },
  // 27 (New — Catapulte + Gate)
  {
    name: 'Tir synchro',
    n: [1, 2, 6], m: [152, 132, 132], h: [76, 88, 68],
    p: [['launch', 228], ['gate', 132]], star: [122, 124], low: 1, par: 6,
    tip: 'Catapulte la bille au centre, puis passe le pont turquoise au bon rythme.',
    help: 'Passe à 2 à gauche, catapulte la bille dans le 2 central. Attends le pont turquoise, passe à 5 au centre puis à 7 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 108, do: 'b0' },
        { when: s => s.ball.x > 165 && s.ball.y < 130 && s.bridges[1].active && s.bridges[1].phase < 0.35, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 28 (New — Double catapulte)
  {
    name: 'Artillerie',
    n: [1, 1, 0], m: [158, 146, 120], h: [74, 84, 70],
    p: [['launch', 232], ['launch', 230]], star: [258, 156], low: 1, par: 5,
    tip: 'Enchaîne deux tirs de catapulte pour bondir jusqu’au chiffre de droite.',
    help: 'Passe à 2 à gauche et déclenche la première catapulte. Laisse tomber la bille au bas du 1 central, passe à 2, ouvre le 0 à droite puis catapulte-la.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 108, do: 'b0' },
        { when: s => s.ball.x > 168 && s.ball.y > 218, do: 'd1' },
        { when: s => s.ball.ride === 1 && s.ball.x > 240, do: ['d2', 'b1'] },
      ],
    },
  },
  // 29 (New — Portail + Bascule)
  {
    name: 'Saut quantique',
    n: [3, 3, 0], m: [148, 134, 118], h: [72, 70, 74],
    p: [['flip', 148, 1], ['arm', 134, 1]], caps: [2, 2, 1],
    star: [180, 124], low: 0, warp: [128, 184, 244, 108], par: 3,
    tip: 'Choisis ton ordre de gestes : ouvrir gauche d’abord envoie dans l’anneau, ouvrir droite d’abord relève la bascule !',
    help: 'Record : passe le 3 gauche à 5 (2 gestes : bascule basse vers l’anneau), puis ouvre le 0 de droite. Cristal : ouvre d’abord le 0 de droite, puis le 3 à 5, relève la rampe orange et passe le 3 central à 5.',
    _sol: {
      par: [
        [0.05, ['d0', 'd0']],
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
      star: [
        [0.05, ['d2', 'd0', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y < 130, do: ['b1:-1', 'd1', 'd1'] },
      ],
    },
  },
  // 30 (New — Boss Ch.3)
  {
    name: 'Évasion éclair',
    n: [1, 2, 5], m: [154, 136, 112], h: [76, 86, 66],
    p: [['launch', 230], ['gate', 136]], caps: [1, 3, 2],
    star: [182, 124], low: 1, par: 7,
    tip: 'Boss du chapitre : catapulte dans le centre, guette le pont turquoise et règle tes 7 gestes sans en gaspiller !',
    help: 'Passe à 2 à gauche et catapulte la bille dans le 2 central. Attends le retour du pont turquoise, passe le centre à 5 puis vise 7 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 104, do: 'b0' },
        { when: s => s.ball.x > 165 && s.ball.y < 134 && s.bridges[1].active && s.bridges[1].phase < 0.35, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 255, do: ['d2', 'd2'] },
      ],
    },
  },
];
