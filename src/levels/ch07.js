// Chapitre 7 : La Tour 88/88 (Niveaux 61–70) — Verticalité 2×2 en serpentin.
export const CHAPTER_LEVELS = [
  // 61
  {
    name: 'La Tour',
    layout: 'tower',
    n: [4, 0, 2, 0], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 116], ['rail', 394]],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 384], low: 0, par: 5,
    tip: 'Bienvenue dans la Tour 2×2 ! Traverse en haut, tombe à droite, puis reviens à gauche en bas.',
    help: 'Passe 1 (haut gauche) à 5 et 2 (haut droite) à 1 pour descendre. Ouvre 4 (bas droite) en 1 pour chuter sur le rebond, puis passe 3 (bas gauche) de 2 à 4.',
    _sol: {
      par: [
        [0.05, ['d0', 'd1']],
        { when: s => s.ball.y > 235, do: 'd3' },
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 62
  {
    name: 'Rampe de tour',
    layout: 'tower',
    n: [4, 0, 2, 1], m: [134, 102, 332, 332], h: [60, 58, 62, 62],
    p: [['arm', 134, 1], ['rail', 394]],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 104], low: 0, par: 5,
    tip: 'Relève le pont orange du haut pour rejoindre la chute de droite.',
    help: 'Relève le pont orange du haut, passe 1 à 5, puis 2 (haut droite) à 1. En bas, laisse la bille entrer dans 3 (bas gauche) et passe-le de 2 à 4.',
    _sol: {
      par: [
        [0.05, ['b0:-1', 'd0', 'd1']],
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 63
  {
    name: 'Ressort d’étage',
    layout: 'tower',
    n: [1, 0, 2, 1], m: [116, 106, 332, 332], h: [62, 62, 62, 62],
    p: [['spring', 178], ['rail', 394]],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 118], low: 1, par: 4,
    tip: 'Le ressort du premier étage propulse la bille dans la cheminée de droite.',
    help: 'Passe 1 (haut gauche) à 2 et 2 (haut droite) à 1. En bas, dès que la bille entre dans 3 (bas gauche), passe-le de 2 à 4.',
    _sol: {
      par: [
        [0.05, ['d0', 'd1']],
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 64
  {
    name: 'Double porte',
    layout: 'tower',
    n: [4, 1, 2, 0], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['gate', 116], ['gate', 394]],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 106], low: 0, par: 4,
    tip: 'Un pont turquoise en haut, un autre en bas : synchronise ta descente !',
    help: 'Passe 1 à 5 dès le début pour prendre le cristal sur le pont haut. Sur le toit du 0 en bas à droite, attends le pont turquoise bas avant de passer 4 à 1. Termine avec 3 (2→4).',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.y > 240 && s.bridges[1].active && s.bridges[1].phase < 0.3, do: 'd3' },
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 65
  {
    name: 'Serpentin inversé',
    layout: 'tower',
    n: [2, 8, 1, 3], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['rail', 178], ['rail', 394]], startDigit: 1, dir: -1, low: 1,
    openBottom: [0, 3], exit: { x: 267, y: 449, top: false },
    turns: [[70, 384, 1]],
    star: [180, 384], par: 5,
    tip: 'Sens inverse ! Départ en haut à droite, descente à gauche et sortie en bas à droite.',
    help: 'Passe 2 (haut droite) à 9 pour filer à gauche dans 1 (haut gauche), puis passe 1 de 2 à 4 pour chuter. En bas, passe 3 à 2 puis 4 (bas droite) de 3 à 4.',
    _sol: {
      par: [
        [0.05, 'd1'],
        { when: s => s.ball.x < 70 && s.ball.vx === 0 && s.ball.y < 200, do: ['d0', 'd0'] },
        { when: s => s.ball.y > 370 && s.ball.dir > 0, do: 'd2' },
        { when: s => s.ball.y > 350 && s.ball.x > 250, do: 'd3' },
      ],
    },
  },
  // 66
  {
    name: 'Treuil de tour',
    layout: 'tower',
    n: [1, 0, 2, 1], m: [128, 112, 332, 332], h: [60, 62, 62, 62],
    p: [['pull', 188, 112], ['rail', 394]],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 146], low: 1, par: 5,
    tip: 'Hisse la nacelle en haut pour atteindre la chute vers l’étage inférieur.',
    help: 'Passe 1 à 2, hisse la nacelle orange quand la bille est dessus, ouvre 2 (haut droite) en 1, puis passe 3 (bas gauche) de 2 à 4.',
    _sol: {
      par: [
        [0.05, ['d0', 'd1']],
        { when: s => s.ball.ride === 0 && s.ball.x > 165, do: 'b0:-1' },
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 67
  {
    name: 'Deux rampes',
    layout: 'tower',
    n: [4, 0, 2, 1], m: [134, 102, 316, 316], h: [60, 58, 60, 60],
    p: [['arm', 134, 1], ['arm', 344, -1]],
    turns: [[290, 366, -1], [72, 366, 1]],
    star: [180, 106], low: 0, par: 5,
    tip: 'En bas, abaisse la rampe orange. En haut, relève la première rampe si tu vises le cristal !',
    help: 'Record : abaisse la rampe basse, passe 1→5 et 2→1 (la bille file par le bas de la tour), puis 3 de 2→4. Pour le cristal, relève aussi la rampe haute avant de partir.',
    _sol: {
      par: [
        [0.05, ['b1:1', 'd0', 'd1']],
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
      star: [
        [0.05, ['b0:-1', 'b1:1', 'd0', 'd1']],
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 68
  {
    name: 'Bascule de tour',
    layout: 'tower',
    n: [4, 0, 2, 1], m: [132, 106, 332, 332], h: [60, 60, 62, 62],
    p: [['flip', 118, 1], ['rail', 394]],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 108], low: 0, par: 4,
    tip: 'Surveille la bascule bleue du haut : 1 geste la relève, 2 gestes la rabaissent !',
    help: 'Passe 1 à 5 (geste 1 : bascule relevée !). Quand la bille arrive au bout de la bascule, passe 2 à 1 pour chuter. En bas, passe 3 de 2 à 4.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 195, do: 'd1' },
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 69
  {
    name: 'Catapulte d’étage',
    layout: 'tower',
    n: [1, 0, 2, 1], m: [128, 110, 332, 332], h: [60, 62, 62, 62],
    p: [['launch', 188], ['rail', 394]],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 120], low: 1, par: 5,
    tip: 'Catapulte la bille vers le chiffre haut droite, puis descends en serpentin.',
    help: 'Ouvre 2 (haut droite) en 1 et passe 1 à 2. Déclenche la catapulte quand la bille est dessus. En bas, passe 3 de 2 à 4.',
    _sol: {
      par: [
        [0.05, ['d1', 'd0']],
        { when: s => s.ball.ride === 0 && s.ball.x > 165, do: 'b0' },
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 70 (Boss Ch.7)
  {
    name: 'Grande tour',
    layout: 'tower',
    n: [1, 0, 2, 0], m: [128, 110, 332, 332], h: [60, 62, 62, 62],
    p: [['lift', 188, 110], ['gate', 394]],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 384], low: 1, par: 5,
    tip: 'Ascenseur violet en haut, toit d’attente en bas droite et pont turquoise au rez-de-chaussée !',
    help: 'Passe 1 à 2 et 2 à 1. Une fois la bille posée sur le 0 en bas à droite, attends le pont turquoise avant de passer 4 à 1. Termine par 3 (2→4).',
    _sol: {
      par: [
        [0.05, ['d0', 'd1']],
        { when: s => s.ball.y > 240 && s.bridges[1].active && s.bridges[1].phase < 0.3, do: 'd3' },
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
];
