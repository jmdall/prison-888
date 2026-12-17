export const mechanics = ['spring', 'turn', 'grav', 'warp', 'launch'];

export function readStats(raw, total) {
  let input;
  try { input = JSON.parse(raw); } catch { return {}; }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const result = {};
  for (const key of ['moves', 'chain', 'retries', 'daily', 'blind', 'faster', 'fewer', ...mechanics]) {
    if (Number.isSafeInteger(input[key]) && input[key] > 0) result[key] = input[key];
  }
  if (Array.isArray(input.hints)) {
    result.hints = [...new Set(input.hints.filter(i => Number.isInteger(i) && i >= 0 && i < total))];
  }
  return result;
}

// Permanent records only. Current attempts and streaks belong to the play session.
export function achievementList({ wins, chapters, stars, crowns, crystals, daily, stats }) {
  const list = [];
  function add(name, goal, value, target = 1, secret = false) {
    list.push({ name, goal, value: Math.min(value || 0, target), target, secret, earned: value >= target });
  }
  add('Première évasion', 'Terminer un niveau', wins);
  add('Sans filet', 'Réussir un coup parfait sans consulter d’indice', stats.blind);
  add('Intouchable', 'Enchaîner 5 niveaux différents sans chute ni redémarrage', stats.chain, 5);
  add('Obstiné', 'Gagner après 20 chutes sur le même niveau', stats.retries, 20, true);
  add('Seconde chance', 'Améliorer son temps sur un niveau', stats.faster);
  add('Économe', 'Battre son record de gestes', stats.fewer);
  add('Sur ressorts', 'Finir un niveau après un saut sur ressort', stats.spring);
  add('Détour gagnant', 'Finir après un demi-tour', stats.turn);
  add('À l’envers', 'Finir après une inversion de gravité', stats.grav);
  add('Passe-muraille', 'Finir après avoir traversé un portail', stats.warp);
  add('En orbite', 'Finir après un tir de catapulte', stats.launch);
  add('Prisonnier 888', 'Effectuer 888 gestes', stats.moves, 888, true);
  add('Évasion parfaite', 'Obtenir 30 étoiles dans un chapitre', Math.max(0, ...chapters), 30);
  add('Collection royale', 'Réussir 10 niveaux avec 3 étoiles en un essai chacun', crowns, 10);
  add('Rendez-vous', 'Valider les 3 étapes du défi du jour', daily);
  add('Fidèle au poste', 'Réussir le défi du jour 3 jours de suite', daily, 3);
  add('Mi-parcours', 'Terminer 50 niveaux', wins, 50);
  add('Liberté', 'Terminer les 100 niveaux', wins, 100);
  add('Collectionneur', 'Ramasser tous les cristaux', crystals, 100);
  add('Légende', 'Obtenir toutes les étoiles', stars, 300);
  add('La couronne absolue', 'Réussir un coup parfait dans chaque niveau', crowns, 100, true);
  return list;
}
