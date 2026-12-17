// Chapitre 2 : Les machines (Niveaux 11–20) — Ponts temporisés, ascenseurs, treuils et bascules.
export const CHAPTER_LEVELS = [
  // 11 (Original #5)
  {
    name: 'À temps',
    n: [4, 3, 0], m: [107, 107, 132], h: [66, 67, 84],
    p: [['gate', 107], ['rail', 107]], star: [111, 97], low: 0, par: 4,
    tip: 'Le pont turquoise clignote avant de disparaître. Surveille la jauge sous le pont.',
    help: 'Dès que le pont turquoise se déploie, passe à 5 à gauche. Une fois au centre, passe le 3 à 5. Puis ouvre le 0 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 12 (Original #6)
  {
    name: 'Monte-charge',
    n: [1, 2, 8], m: [152, 142, 148], h: [80, 90, 78],
    p: [['lift', 232, 142], ['rail', 142]], star: [184, 132], low: 1, par: 7,
    tip: 'La nacelle violette monte toute seule. Attends qu’elle dépose la bille.',
    help: 'Libère la bille avec le 2. Laisse la plateforme violette la monter dans le 2 central avant de passer à 5. Termine par 1 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y < 140, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: ['d2', 'd2', 'd2'] },
      ],
    },
  },
  // 13 (Original #7)
  {
    name: 'Le treuil',
    n: [1, 2, 1], m: [146, 128, 136], h: [70, 88, 84],
    p: [['pull', 216, 128], ['rail', 128]], star: [135, 157], low: 1, par: 5,
    tip: 'Fais glisser la nacelle orange vers le haut une fois la bille à bord.',
    help: 'Passe à 2 à gauche. Lorsque la bille est sur la nacelle, glisse-la vers le haut. Passe ensuite à 5 au centre.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 125, do: 'b0:-1' },
        { when: s => s.ball.x > 165 && s.ball.y < 126, do: ['d1', 'd1', 'd1'] },
      ],
    },
  },
  // 14 (Original #8)
  {
    name: 'Haute voltige',
    n: [1, 2, 3], m: [152, 146, 114], h: [78, 84, 64],
    p: [['spring', 230], ['arm', 146, 1]], star: [309, 105], low: 1, par: 5,
    tip: 'Change la pente à droite. En haut, un cristal. En bas, une sortie plus rapide.',
    help: 'Passe à 2 à gauche. Pour le cristal, relève la rampe avant de faire passer le 2 central à 5. À droite, vise 7.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y < 144, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
      star: [
        [0.05, ['b1:-1', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y < 144, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: ['d2', 'd2', 'd2', 'd2'] },
      ],
    },
  },
  // 15 (Original #9)
  {
    name: 'La bascule',
    n: [4, 2, 1], m: [166, 134, 148], h: [76, 68, 78],
    p: [['flip', 150, 1], ['rail', 134]], star: [119, 128], low: 0, par: 4,
    tip: 'Chaque +1 inverse la pente de la bascule bleue.',
    help: 'Passe à 5 à gauche pour relever le bout droit du pont. Attends que la bille entre dans le 2 avant de le faire passer à 5.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y < 132, do: ['d1', 'd1', 'd1'] },
      ],
    },
  },
  // 16 (New — Double gate synchro)
  {
    name: 'Métronome',
    n: [4, 3, 0], m: [122, 122, 134], h: [68, 68, 72],
    p: [['gate', 122], ['gate', 122]], star: [246, 112], low: 0, par: 4,
    tip: 'Deux ponts turquoise synchronisés : traverse vite ou attends le cycle suivant.',
    help: 'Ouvre le 4 gauche (→ 5) dès le début. Une fois au centre, attends le retour des ponts puis passe le 3 à 5 et le 0 à 1.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.bridges[1].active && s.bridges[1].phase < 0.35, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 17 (New — Treuil + Gate)
  {
    name: 'Hissage minuté',
    n: [1, 2, 6], m: [148, 130, 130], h: [72, 86, 68],
    p: [['pull', 220, 130], ['gate', 130]], star: [246, 120], low: 1, par: 6,
    tip: 'Monte la nacelle orange puis franchis le pont turquoise quand il est plein.',
    help: 'Passe à 2 à gauche, monte la nacelle dès que la bille embarque, puis attends le pont turquoise avant de passer le 2 central à 5 et le 6 à 7.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 110, do: 'b0:-1' },
        { when: s => s.ball.x > 165 && s.ball.y < 128 && s.bridges[1].active && s.bridges[1].phase < 0.35, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 250, do: 'd2' },
      ],
    },
  },
  // 18 (New — Lift + Arm)
  {
    name: 'Grue portuaire',
    n: [1, 2, 5], m: [152, 144, 112], h: [76, 84, 64],
    p: [['lift', 228, 144], ['arm', 144, 1]], star: [254, 110], low: 1, par: 7,
    tip: 'La nacelle violette te hisse au centre, puis la rampe orange t’envoie tout en haut.',
    help: 'Relève la rampe orange. Passe à 2 à gauche, laisse l’ascenseur déposer la bille dans le 2, passe-le à 5, puis vise 7 à droite.',
    _sol: {
      par: [
        [0.05, ['b1:-1', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y < 142, do: ['d1', 'd1', 'd1'] },
        { when: s => s.ball.x > 260, do: ['d2', 'd2'] },
      ],
    },
  },
  // 19 (New — Double bascule)
  {
    name: 'Balancier',
    n: [4, 3, 0], m: [164, 132, 108], h: [74, 64, 64],
    p: [['flip', 148, 1], ['flip', 116, 1]], star: [250, 96], low: 0, par: 4,
    tip: 'Observe la parité de tes gestes : chaque +1 retourne les deux bascules bleues.',
    help: 'Passe le 4 à 5 (geste 1 : bascules relevées). Une fois au centre, passe le 3 à 5 (gestes 2 et 3 : bascules de nouveau relevées !). Ouvre le 0 à droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y < 130, do: ['d1', 'd1'] },
        { when: s => s.ball.x > 260, do: 'd2' },
      ],
    },
  },
  // 20 (New — Boss Ch.2)
  {
    name: 'Double treuil',
    n: [1, 1, 0], m: [162, 144, 116], h: [76, 82, 68],
    p: [['pull', 238, 144], ['pull', 226, 116]], star: [250, 144], low: 1, par: 5,
    tip: 'Deux nacelles manuelles à hisser l’une après l’autre.',
    help: 'Passe à 2 à gauche, monte la première nacelle. Laisse la bille descendre au fond du 1 central, passe-le à 2, puis hisse la seconde nacelle vers le 1 de droite.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 125, do: 'b0:-1' },
        { when: s => s.ball.x > 168 && s.ball.y > 215, do: 'd1' },
        { when: s => s.ball.ride === 1, do: 'b1:-1' },
        { when: s => s.ball.x > 260, do: 'd2' },
      ],
    },
  },
];
