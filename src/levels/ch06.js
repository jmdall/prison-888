// Chapitre 6 : Câblage (Niveaux 51–60) — Conflits d’ordre, effets de bord et circuits câblés.
export const CHAPTER_LEVELS = [
  // 51 — Piège d’ordre : préparer la droite trop tôt referme le centre !
  {
    name: 'Faux départ',
    n: [4, 2, 8], m: [126, 126, 142], h: [72, 72, 72],
    p: [['rail', 126], ['rail', 126]], links: [[2, 1]], caps: [1, 0, 3],
    star: [180, 116], low: 0, par: 4,
    tip: 'Le centre est FIXE : la droite le fait tourner. Attention, le préparer trop tôt bloque l’entrée !',
    help: 'Ouvre d’abord le 4 gauche (→ 5) pour entrer dans le 2 central. Seulement une fois la bille au centre, fais 3 coups à droite (8→1 et centre 2→5).',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165, do: ['d2', 'd2', 'd2'] },
      ],
    },
  },
  // 52 — Contre-poids : compenser un câble +1 par un câble -1 AVANT de partir !
  {
    name: 'Contre-poids',
    n: [3, 3, 9], m: [126, 126, 142], h: [72, 72, 72],
    p: [['rail', 126], ['rail', 126]], links: [[0, 1], [2, 1, -1]], caps: [null, 0, 2],
    star: [180, 116], low: 0, par: 6,
    tip: 'Gauche ajoute 1 au centre (FIXE), droite retire 1 : dans quel ordre cliquer pour ne pas bloquer le centre ?',
    help: 'Clique d’abord 2 fois à droite (9→1 et centre recule 3→1). Puis 2 fois à gauche (3→5 et centre revient à 3, ouvert !). Une fois au centre, encore 2 fois à gauche (centre 3→5).',
    _sol: {
      par: [
        [0.05, ['d2', 'd2', 'd0', 'd0']],
        { when: s => s.ball.x > 165, do: ['d0', 'd0'] },
      ],
    },
  },
  // 53 — Double route câblée : par rapide en bas vs ordre inversé en haut pour le cristal !
  {
    name: 'Double circuit',
    n: [4, 0, 0], m: [158, 126, 136], h: [74, 64, 72],
    p: [['arm', 158, 1], ['rail', 126]], extra: [1, 190],
    links: [[0, 1], [1, 2]],
    star: [180, 116], low: 0, par: 2,
    tip: 'En bas : 2 gestes suffisent. En haut pour le cristal, prépare le centre AVANT d’ouvrir la gauche !',
    help: 'Record : laisse le pont bas, touche gauche (centre→1), puis centre en bas (1→2 et droite→1). Cristal : relève le pont, touche centre (0→1) AVANT gauche (centre→2), puis centre ×3 et droite ×3 (4→7).',
    _sol: {
      par: [
        [0.05, 'd0'],
        { when: s => s.ball.x > 165 && s.ball.y > 176, do: 'd1' },
      ],
      star: [
        [0.05, ['b0:-1', 'd1', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y < 124, do: ['d1', 'd1', 'd1', 'd2', 'd2', 'd2'] },
      ],
    },
  },
  // 54 — Emprunt de coups : gauche n’a qu’un clic, il doit emprunter +1 à droite !
  {
    name: 'Prise de tête',
    n: [3, 3, 8], m: [126, 126, 142], h: [72, 72, 72],
    p: [['rail', 126], ['rail', 126]], links: [[2, 0], [1, 2]], caps: [1, 2, 1],
    star: [180, 116], low: 0, par: 4,
    tip: 'Gauche (×1) ne peut pas atteindre 5 seul : emprunte d’abord un +1 à droite sans bloquer le centre !',
    help: 'Touche droite (8→9, gauche 3→4) puis gauche (4→5). Une fois la bille entrée dans le 3 central, fais 2 coups au centre (3→5 et droite 9→1).',
    _sol: {
      par: [
        [0.05, ['d2', 'd0']],
        { when: s => s.ball.x > 165, do: ['d1', 'd1'] },
      ],
    },
  },
  // 55 — Sacrifice : fermer volontairement la sortie ouverte pour ouvrir la chute centrale !
  {
    name: 'Sacrifice',
    n: [4, 2, 1], m: [126, 126, 142], h: [72, 72, 72],
    p: [['rail', 126], ['rail', 198]], links: [[2, 1, -1], [0, 2, -1]], caps: [1, 1, 1],
    star: [180, 186], low: 0, par: 3,
    tip: 'Le 2 central empêche de tomber vers le pont bas : ose fermer la sortie (1→2) pour le reculer en 1 !',
    help: 'Touche droite (1→2, mais le câble bleu recule le centre 2→1 !). Touche gauche (4→5 et droite revient à 1 !). Une fois la bille au fond du 1 central, passe-le à 2.',
    _sol: {
      par: [
        [0.05, ['d2', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y > 180, do: 'd1' },
      ],
    },
  },
  // 56 — Surcharge orange : emprunt dans les deux sens + ordre strict !
  {
    name: 'Surcharge',
    n: [3, 2, 9], m: [158, 126, 126], h: [74, 66, 72],
    p: [['arm', 158, 1], ['rail', 126]], links: [[1, 0], [2, 1]], caps: [1, 1, 2],
    star: [118, 128], low: 0, par: 5,
    tip: 'Chaque chiffre dépend du voisin : ne clique pas à droite avant que la bille soit au centre !',
    help: 'Relève le pont orange, touche le centre (2→3, gauche 3→4), puis gauche (4→5). Une fois la bille au centre, clique 2 fois à droite (9→1 et centre 3→5).',
    _sol: {
      par: [
        [0.05, ['b0:-1', 'd1', 'd0']],
        { when: s => s.ball.x > 165, do: ['d2', 'd2'] },
      ],
    },
  },
  // 57 — Anneau 3 voies : 0→1→2→0, un seul ordre évite de bloquer la chute !
  {
    name: 'Anneau logique',
    n: [3, 0, 9], m: [122, 122, 136], h: [68, 68, 72],
    p: [['gate', 122], ['rail', 190]], links: [[2, 0], [0, 1], [1, 2]], caps: [1, 1, 1],
    star: [180, 178], low: 0, par: 3,
    tip: 'Les trois chiffres forment une boucle : trouve le bon ordre pour chuter au fond du centre.',
    help: 'Touche droite (9→0, gauche 3→4) puis gauche (4→5, centre 0→1) tant que le pont turquoise est actif. Une fois la bille au fond du 1 central, touche le centre (1→2 et droite 0→1).',
    _sol: {
      par: [
        [0.05, ['d2', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y > 176, do: 'd1' },
      ],
    },
  },
  // 58 — Câble bidirectionnel 0 ↔ 1 + aller-retour !
  {
    name: 'Boucle fermée',
    n: [3, 1, 3], m: [128, 128, 128], h: [72, 72, 72],
    p: [['rail', 128], ['rail', 128]], turns: [[322, 118, -1], [164, 118, 1]], exit: { x: 180, y: 299, top: false },
    links: [[0, 1], [1, 0]], caps: [null, 2, 0],
    star: [298, 118], low: 0, par: 6,
    tip: 'Gauche et centre tournent ensemble ! Garde la gauche pour ouvrir la sortie au retour.',
    help: 'Clique 2 fois à gauche (3→5, centre 1→3). Une fois la bille au centre, clique 2 fois au centre (3→5). Après le rebond à droite, clique 2 fois à gauche quand la bille revient (centre 5→7).',
    _sol: {
      par: [
        [0.05, ['d0', 'd0']],
        { when: s => s.ball.x > 165, do: ['d1', 'd1'] },
        { when: s => s.ball.dir < 0 && s.ball.x < 195, do: ['d0', 'd0'] },
      ],
    },
  },
  // 59 — Gravité + double câble (+1 à gauche, -1 au centre) !
  {
    name: 'Gravité câblée',
    n: [3, 4, 0], m: [152, 132, 132], h: [72, 72, 72],
    p: [['rail', 152], ['rail', 60]], gravs: [[114, 142, -1]], exit: { x: 312, y: 6, top: true },
    links: [[2, 0], [2, 1, -1]], caps: [1, 2, 1],
    star: [180, 74], low: 0, par: 4,
    tip: 'Droite (×1) aide la gauche (+1) ET débloque le centre (-1) en un seul coup !',
    help: 'Touche d’abord droite (0→1, gauche 3→4, centre 4→3 !), puis gauche (4→5). Au plafond du 3 central, fais 2 coups au centre (3→5).',
    _sol: {
      par: [
        [0.05, ['d2', 'd0']],
        { when: s => s.ball.g < 0 && s.ball.x > 165, do: ['d1', 'd1'] },
      ],
    },
  },
  // 60 (Boss Ch.6) — Un seul chiffre actif + ressort + pont turquoise + piège de timing !
  {
    name: 'Court-circuit',
    n: [0, 0, 6], m: [152, 132, 132], h: [72, 84, 72],
    p: [['spring', 224], ['gate', 132]], links: [[0, 1], [0, 2]], caps: [null, 0, 0],
    star: [180, 122], low: 1, par: 5,
    tip: 'Un seul bouton commande les 3 chiffres : 2 coups pour sauter, puis 3 coups pile au bon moment !',
    help: 'Fais 2 coups à gauche (0→2, centre→2, droite→8). Après le saut dans le 2 central, attends le pont turquoise puis fais 3 coups à gauche (centre→5, droite→1) !',
    _sol: {
      par: [
        [0.05, ['d0', 'd0']],
        { when: s => s.ball.x > 165 && s.ball.y < 128 && s.bridges[1].active && s.bridges[1].phase < 0.3, do: ['d0', 'd0', 'd0'] },
      ],
    },
  },
];
