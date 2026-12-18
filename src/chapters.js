export const CHAPTERS = [
  { id: 1, name: 'Les toits', sub: 'Chiffres, rampes et ressorts', color: '#ff6687' },
  { id: 2, name: 'Les machines', sub: 'Ponts temporisés, ascenseurs et treuils', color: '#74f6d2' },
  { id: 3, name: 'Les passages', sub: 'Bascules, catapultes et portails', color: '#c58bff' },
  { id: 4, name: 'Demi-tour', sub: 'Rebonds et allers-retours', color: '#ffbe55' },
  { id: 5, name: 'Gravité', sub: 'Plafonds, inversions et sorties hautes', color: '#5be7ff' },
  { id: 6, name: 'Câblage', sub: 'Chiffres liés et coups limités', color: '#ff82c4' },
  { id: 7, name: 'La Tour 88/88', sub: 'Deux étages en serpentin', color: '#ffe168' },
  { id: 8, name: 'Ascension', sub: 'Tour verticale et gravité inversée', color: '#68f7a6' },
  { id: 9, name: 'Double circuit', sub: 'Portails inter-étages et câblage 2×2', color: '#9c9bff' },
  { id: 10, name: 'Prison 8888', sub: 'Le grand final multi-mécaniques', color: '#ff527b' },
];

export const CHAPTER_THEMES = [
  ['#100f29', '#141130', '#262052', '#563172', '#221839', '#0d0a20'], // 1 Les toits
  ['#0a1722', '#0d1d2b', '#163647', '#235c68', '#132a36', '#08111a'], // 2 Les machines
  ['#120e2b', '#171136', '#2b1e5c', '#542f87', '#231645', '#0e0a21'], // 3 Les passages
  ['#1c1121', '#231529', '#422238', '#733848', '#2e1828', '#130b17'], // 4 Demi-tour
  ['#0a1529', '#0d1b33', '#142d57', '#1f4f82', '#102442', '#070f1e'], // 5 Gravité
  ['#1c0d25', '#23102f', '#42174a', '#70246b', '#2e1138', '#13081a'], // 6 Câblage
  ['#1a1423', '#21192c', '#382a3e', '#614346', '#291e2e', '#120d19'], // 7 La Tour 88/88
  ['#09191c', '#0c2024', '#12383b', '#1d5e58', '#0f2c2f', '#071214'], // 8 Ascension
  ['#0c102e', '#10153a', '#1d2461', '#323c8f', '#171c4a', '#080b21'], // 9 Double circuit
  ['#200b1b', '#280d22', '#4a1430', '#7a1f42', '#330e24', '#150712'], // 10 Prison 8888
];

// [name, fill, shade, starsRequired, faceType, trailType, tagline, optionalAchievementsRequired]
export const SKINS = [
  ['Soleil', '#ffe367', '#ffad2e', 0, 'classic', 'spark', 'Sourire classique'],
  ['Ninja', '#84ffcf', '#13bea0', 10, 'ninja', 'mint', 'Bandeau & discrétion'],
  ['Cool', '#ffa4c3', '#fb5185', 18, 'cool', 'pixel', 'Lunettes néon'],
  ['Cyclope', '#86eaff', '#4184ff', 26, 'cyclops', 'bubble', 'Œil géant & antenne'],
  ['Chaton', '#d4afff', '#955cfa', 34, 'cat', 'star', 'Oreilles & moustaches'],
  ['Pirate', '#ffc078', '#ff6b2e', 42, 'pirate', 'fire', 'Cache-œil intrépide'],
  ['Robot', '#9eff9e', '#1fa866', 50, 'robot', 'matrix', 'Visière LED'],
  ['Diablotin', '#ff9e8e', '#e83e5e', 58, 'devil', 'flame', 'Cornes espiègles'],
  ['Mage', '#9ec5ff', '#2e5bff', 66, 'wizard', 'magic', 'Chapeau étoilé'],
  ['Aurore', '#fff29e', '#ff70c8', 74, 'aurora', 'rainbow', 'Traînée arc-en-ciel'],
  ['Fantôme', '#c6f8ff', '#8e5aff', 82, 'ghost', 'ghost', 'Aura spectrale'],
  ['Roi 888', '#fffaf6', '#f2b84b', 90, 'king', 'royal', 'Couronne royale'],
  ['Comète', '#ffbc87', '#e03274', null, 'cat', 'fire', 'Chat de feu', 6],
  ['Éclipse', '#a8fff6', '#5541db', null, 'ninja', 'magic', 'Ninja astral', 15],
  ['Nova', '#ffed91', '#ff4e83', null, 'king', 'nova', 'Légendaire · Duo solaire', 18],
  ['Pulsar', '#99fffb', '#884dff', null, 'wizard', 'pulsar', 'Légendaire · Orbite', 21],
  ['Étincelle','#fff1a1','#fc6722',null,'cat','fire','✦ 3',null,3],
  ['Galaxie','#ecabff','#5761ff',null,'wizard','pulsar','✦ 30',null,30],
  ['Prison 888','#76ffdb','#ff3273',null,'king','nova','✦ 90',null,90],
  ['Prisma','#fff5a9','#0be8ff',null,'ninja','rainbow','Premium',null,null,true],
];
