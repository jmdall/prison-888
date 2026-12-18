// Chapitre 10 : Prison 8888 (Niveaux 91–100) — Le grand final multi-mécaniques.
export const CHAPTER_LEVELS = [
  // 91 — Double ressort vertical câblé
  {
    name: 'Quadruple saut',
    layout: 'tower',
    n: [3, 5, 1, 1], m: [116, 116, 344, 316], h: [62, 62, 60, 60],
    p: [['spring', 178], ['spring', 404]], extra: [[138, 54, 84]], startDigit: 2, low: 1,
    openBottom: [1, 3], openTop: [3], exit: { x: 267, y: 449, top: false },
    links: [[2, 3, -1], [0, 1], [3, 0, -1], [3, 1, -1]], caps: [3, 0, 1, 1],
    gravs: [[212, 295, -1], [93, 73, 1]], turns: [[290, 73, -1], [68, 106, 1]],
    star: [226, 104], par: 5,
    tip: 'Haut droite est FIXE et piloté par haut gauche, mais ouvrir bas droite recule haut gauche de 1 !',
    help: 'Passe 3 à 2 (4 recule à 0), clique 1 deux fois (3→5, 2 passe à 7) pour monter en haut à gauche. Une fois la bille en vol, ouvre 4 (0→1, 1 recule à 4) puis clique 1 une 3e fois (4→5) !',
    _sol: {
      par: [
        [0.05, ['d0', 'd0', 'd2']],
        { when: s => s.ball.g > 0 && s.ball.y < 140 && s.ball.x < 120, do: ['d3', 'd0'] },
      ],
    },
  },
  // 92 — Orbite (pont turquoise décalé pour forcer un vrai timing!)
  {
    name: 'Orbite',
    n: [4, 2, 3], m: [152, 134, 134], h: [72, 72, 72],
    p: [['rail', 152], ['gate', 62]], gravs: [[114, 142, -1], [246, 82, 1]],
    turns: [[322, 124, -1], [164, 124, 1]], extra: [1, 134],
    links: [[0, 1]], caps: [1, 4, 0], exit: { x: 180, y: 299, top: false },
    star: [298, 124], low: 0, par: 5,
    tip: 'Gravité inversée, pont turquoise au plafond, rebond et câble : guette le bon cycle au centre !',
    help: 'Passe 4 à 5 (centre 2→3). Au plafond du 3 central, attends le pont turquoise puis fais 2 coups (3→5). Après le rebond à droite et le retour au centre, fais 2 coups (5→7).',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.g < 0 && s.ball.x > 165 && s.bridges[1].active && s.bridges[1].phase < 0.25, do: ['d1', 'd1'] },
        { when: s => s.ball.g > 0 && s.ball.dir > 0 && s.ball.x > 175 && s.ball.x < 205 && s.got, do: ['d1', 'd1'] },
      ],
    },
  },
  // 93 — Catapulte câblée : mur en L (catapulte obligatoire) + câble inverse bas droite → haut droite !
  {
    name: 'Catapulte câblée',
    layout: 'tower',
    n: [1, 0, 8, 0], m: [128, 110, 332, 332], h: [60, 62, 62, 62],
    p: [['launch', 188], ['rail', 394]],
    walls: [[138, 226, 84, 10], [212, 118, 10, 108]],
    openBottom: [1, 3], exit: { x: 267, y: 449, top: false },
    links: [[0, 1], [3, 1, -1]], caps: [1, 0, 0, 1],
    star: [188, 104], low: 1, par: 3,
    tip: 'Franchis le mur central à la catapulte, mais n’ouvre bas droite qu’après avoir passé haut droite : son câble −1 referme le haut !',
    help: 'Passe haut gauche (1→2 : haut droite passe à 1), puis déclenche la catapulte vers le milieu de la plaque. Une fois la bille posée sur le toit de bas droite, clique bas droite (0→1).',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 165, do: 'b0' },
        { when: s => s.ball.y > 240 && s.ball.x > 240, do: 'd3' },
      ],
    },
  },
  // 94 — Gratte-ciel : catapulte + porte turquoise HORIZONTALE dans la cheminée verticale !
  {
    name: 'Gratte-ciel',
    layout: 'tower',
    n: [8, 0, 1, 3], m: [116, 116, 344, 332], h: [62, 62, 60, 62],
    p: [['gate', 226, null, 222, 90], ['launch', 404]], startDigit: 2, low: 1,
    openBottom: [1], openTop: [1, 3], exit: { x: 267, y: 6, top: true },
    gravs: [[204, 300, -1]],
    star: [290, 226], par: 4,
    tip: 'La porte turquoise coupe la cheminée droite : la bille monte jusqu’au toit dès qu’elle s’éteint !',
    help: 'Passe haut droite (0→1) et bas gauche (1→2), puis tire la catapulte. Passe bas droite (3→4) : même si la porte turquoise est encore active, la bille attend dessous puis file au toit dès l’extinction !',
    _sol: {
      par: [
        [0.05, ['d1', 'd2']],
        { when: s => s.ball.ride === 1 && s.ball.x > 165, do: 'b1' },
        { when: s => s.ball.g < 0 && s.ball.x > 240 && !s.bridges[0].active && s.bridges[0].phase < 0.8, do: 'd3' },
      ],
    },
  },
  // 95
  {
    name: 'Bascule électrique',
    layout: 'tower',
    n: [4, 0, 2, 2], m: [132, 106, 332, 332], h: [60, 60, 62, 62],
    p: [['flip', 118, 1], ['gate', 394]],
    links: [[1, 3, -1]], caps: [1, 1, 2, 0],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [180, 108], low: 0, par: 4,
    tip: 'La bascule monte au premier geste ; ouvrir 2 abaisse aussi le chiffre 4 (FIXE) de 2 à 1 !',
    help: 'Passe 1 à 5 (geste 1 : bascule relevée). Quand la bille arrive au bout et que le pont bas va revenir, passe 2 à 1 (4 passe à 1 !), puis 3 de 2 à 4.',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 195 && s.bridges[1].phase > 0.72, do: 'd1' },
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 96
  {
    name: 'Paradoxe',
    n: [1, 1, 7], m: [152, 132, 132], h: [72, 84, 72],
    p: [['launch', 224], ['gate', 132]],
    links: [[0, 1], [0, 2]], caps: [null, 0, 0],
    star: [246, 122], low: 1, par: 5,
    tip: 'Catapulte + pont turquoise + un seul chiffre actif pour piloter les trois !',
    help: 'Touche gauche 1 fois (1→2, centre→2, droite→8), catapulte dans le centre. Attends le pont turquoise puis touche gauche 3 fois (centre→5, droite→1).',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.ride === 0 && s.ball.x > 108, do: 'b0' },
        { when: s => s.ball.x > 165 && s.ball.y < 130 && s.bridges[1].active && s.bridges[1].phase < 0.3, do: ['d0', 'd0', 'd0'] },
      ],
    },
  },
  // 97
  {
    name: 'Double ascenseur 2×2',
    layout: 'tower',
    n: [1, 0, 5, 1], m: [128, 110, 332, 332], h: [60, 62, 62, 62],
    p: [['lift', 188, 110], ['pull', 394, 332]],
    walls: [[138, 226, 84, 10]],
    turns: [[290, 384, -1], [72, 322, 1]],
    star: [180, 344], low: 1, par: 5,
    tip: 'Ascenseur violet en haut, puis treuil orange en bas pour entrer à mi-hauteur du 5 !',
    help: 'Passe 1 à 2 et 2 à 1. En bas, embarque sur la nacelle orange et hisse-la vers le 5 (bas gauche), puis passe le 5 à 7.',
    _sol: {
      par: [
        [0.05, ['d0', 'd1']],
        { when: s => s.ball.ride === 1 && s.ball.x < 195, do: 'b1:-1' },
        { when: s => s.ball.y > 260 && s.ball.y < 330 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 98 — Figure-8 : portail diagonal + gravité inversée + câble croisé + tir vertical vers le toit !
  {
    name: 'Vortex 2×2',
    layout: 'tower',
    n: [3, 0, 3, 0], m: [134, 116, 332, 332], h: [60, 62, 62, 62],
    p: [['arm', 134, 1], ['rail', 394]],
    openBottom: [1], openTop: [1, 3], exit: { x: 267, y: 6, top: true },
    warps: [[288, 176, 93, 360, 1]],
    gravs: [[210, 384, -1]],
    links: [[3, 0], [1, 2, -1]], caps: [1, 1, 0, 1],
    star: [180, 384], low: 0, par: 4,
    tip: 'Boucle en 8 : emprunte un coup en bas à droite, traverse le portail diagonal puis remonte en fusée vers le toit !',
    help: 'Relève la rampe orange, touche bas droite (0→1, haut gauche passe à 4), puis haut gauche (4→5) et haut droite (0→1 : dégage l’accès au portail et recule bas gauche FIXE de 3→2 !).',
    _sol: {
      par: [
        [0.05, ['b0:-1', 'd3', 'd0', 'd1']],
      ],
    },
  },
  // 99 — L’horloger : la même horloge ferme la cheminée quand elle ouvre le pont du bas !
  {
    name: 'L’horloger',
    layout: 'tower',
    n: [4, 0, 2, 0], m: [116, 116, 332, 332], h: [62, 62, 62, 62],
    p: [['gate', 226, null, 222, 90], ['gate', 394]],
    extra: [[138, 116, 84]],
    turns: [[290, 384, -1], [72, 384, 1]],
    star: [290, 226], low: 0, par: 5,
    tip: 'Même horloge pour la cheminée et le pont bas : descends quand le turquoise s’éteint, traverse quand il se rallume !',
    help: 'Passe 1 à 5 et 2 à 1 : la bille attend sur la porte de la cheminée, puis tombe dès qu’elle disparaît. Sur le 0 en bas à droite, attends le retour du pont bas avant de passer 4 à 1. Termine avec 3 (2→4).',
    _sol: {
      par: [
        [0.05, ['d0', 'd1']],
        { when: s => s.ball.y > 240 && s.bridges[1].active && s.bridges[1].phase < 0.3, do: 'd3' },
        { when: s => s.ball.dir < 0 && s.ball.x < 120, do: ['d2', 'd2'] },
      ],
    },
  },
  // 100 (Grand Boss Final — Prison 8888) : Tour 2×2 + Catapulte + Portail diagonal + Câbles en 2 phases + Porte turquoise + Gravité + Sortie haute !
  {
    name: 'Prison 8888',
    layout: 'tower',
    n: [0, 9, 4, 9], m: [128, 110, 332, 332], h: [60, 62, 62, 62],
    p: [['launch', 188], ['gate', 394]],
    walls: [[138, 226, 84, 10]],
    openBottom: [1], openTop: [1, 3], exit: { x: 267, y: 6, top: true },
    warps: [[288, 176, 93, 360, 1]],
    gravs: [[210, 384, -1]],
    links: [[0, 1], [3, 1, -1], [3, 2, -1]], caps: [4, 0, 0, 2],
    star: [180, 120], low: 1, par: 7,
    tip: 'L’ultime évasion en 2 temps : ouvrir le bas referme haut droite ! Garde 2 coups sur haut gauche pour rouvrir la sortie du toit.',
    help: 'Clique haut gauche 2 fois (0→2, haut droite passe 9→1) et tire la catapulte vers le portail. En bas à gauche, guette le pont turquoise puis clique bas droite 2 fois (9→1, bas gauche 4→2, haut droite 1→9). Une fois la bille sous le toit droit, clique haut gauche 2 dernières fois (haut droite 9→1) !',
    _sol: {
      par: [
        [0.05, ['d0', 'd0']],
        { when: s => s.ball.ride === 0 && s.ball.x > 165, do: 'b0' },
        { when: s => s.ball.y > 330 && s.ball.x < 130 && s.bridges[1].active && s.bridges[1].phase < 0.3, do: ['d3', 'd3'] },
        { when: s => s.ball.g < 0 && s.ball.x > 240 && s.ball.y < 200, do: ['d0', 'd0'] },
      ],
    },
  },
];
