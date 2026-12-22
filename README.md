# Prison 888 · Mobile

Jeu de puzzle hors ligne sur afficheurs 7 segments : **100 niveaux** répartis en **10 chapitres** (300 étoiles, 25 succès et 20 billes), incluant les modes **Demi-tour**, **Gravité inversée**, **Câblage** et la **Tour verticale 2×2 (88/88)**.

Le menu **Succès** affiche 25 objectifs dont 3 secrets. Comète devient disponible à 6 succès et Éclipse à 15, Nova à 18 et Pulsar à 21. Les anciennes sauvegardes donnent automatiquement les succès déductibles des records et de la série quotidienne enregistrée. Les nouveaux compteurs démarrent à la mise à jour. La série en cours pour Obstiné se joue en une session ; celle d’Intouchable est conservée entre deux victoires (et réinitialisée si un essai est abandonné).

- **Obstiné** compte uniquement les chutes sur un même niveau. Un redémarrage manuel ne rapporte aucune chute.
- **Sans filet** exige un coup parfait sans aide. Un indice consulté reste enregistré pour ce niveau jusqu’à sa prochaine victoire validée, même après fermeture du jeu.
- **Couronnes** · Les niveaux 4, 21, 22, 25, 26, 29, 53, 67 et 84 permettent de cumuler les trois étoiles sur plusieurs essais. Les anciennes sauvegardes reçoivent ces couronnes automatiquement. Pour les autres niveaux, les trois objectifs doivent être atteints dans la même tentative.
- **Limite de gestes** · Dans les niveaux 7, 73, 87 et 91, dépasser le maximum affiché provoque un nouvel essai.

Ouvrir `assets/index.html` dans un navigateur moderne (fonctionne 100 % hors ligne). Au clavier : `1`–`4` modifient les chiffres, `A`/`Z` ou `Q`/`W` actionnent les plateformes orange, `R` recommence le niveau et `Échap` ouvre la pause.

Les records, les cristaux, le prochain niveau, la bille et les réglages sont conservés dans le stockage local si celui-ci est disponible (avec migration automatique depuis la sauvegarde v1 à 15 niveaux). L’application Android et chaque navigateur ont leurs propres données.

## Version 4.3

Joue gratuitement à 30 niveaux et 10 cellules de Code secret. Le Code du jour et l’Arcade restent gratuits. Un achat unique Premium débloque 70 niveaux supplémentaires, 20 cellules et la bille Prisma. Une connexion est nécessaire pour acheter ou restaurer Premium via Google Play.

Le client Android utilise Google Play Billing 8.3.0 et le produit non consommable `premium_full`. La vérification est locale. Le navigateur autonome présente le parcours gratuit.

## Version 4.2

Le Code du jour compte une réussite par date locale. Un jour manqué par semaine du lundi au dimanche préserve la série si le défi suivant est réussi. Une interruption plus longue conserve le cumul, les objets acquis et le record. La migration reprend au minimum la meilleure série connue. La v4.1 ne conservait pas le cumul historique.

Retrouver les récompenses dans Mes billes. Les billes Étincelle, Galaxie et Prison 888 se gagnent après 3, 30 et 90 jours. Les réglages proposent la traînée électrique à 7 jours et les thèmes Cyberpunk et Supernova à 14 et 60 jours.

Sur Android, une première réussite propose un rappel local facultatif, réglable autour de 18 h 30 par défaut. Aucun rappel le premier jour, après la réussite ou dans les trois heures suivant une visite. En cas d’absence, les rappels sont prévus à J1, J2, J3 et J7 puis suspendus. Une alarme retardée de 90 minutes est ignorée. La réception ouvre le défi uniquement si le joueur touche le message.

La v4.2 conserve tout le contenu gratuit. `ExpansionAccess.java` définit uniquement la correspondance testée entre de futurs produits et leurs extensions. Cette classe reste hors de l’APK en attendant le client de paiement. Aucun produit ni achat ne peut être activé dans cette version. Pour la suite, isoler la bibliothèque de paiement côté Android, ne prendre en compte que les achats vérifiés et confirmés, restaurer à la reconnexion, conserver les droits hors ligne et ne jamais bloquer la progression gratuite. Définir les prix dans Play Console.

## Modes de jeu

La première partie commence par trois gestes guidés. Le bouton Accueil de la victoire et le menu Pause permettent de retrouver les quatre modes. Les réglages proposent le français, l’anglais, l’espagnol, l’allemand, le portugais du Brésil, une musique facultative et six palettes dont trois se débloquent à 3, 8 et 15 succès et deux grâce au Code du jour.

- **Évasion** comporte 100 niveaux. Le parcours et les sauvegardes existantes conservent leurs identifiants.
- **Code secret** comporte 30 cellules. Régler trois chiffres puis lancer la bille. Un arrêt de 0,6 seconde ajoute 1 au chiffre bloquant. Le minimum de transformations avec cristal donne l’or sans indice. Un seul indice par cellule signale le premier arrêt. La trace bleue reprend le dernier trajet pendant le réglage. La partie se termine après trois tics consécutifs sans mouvement ou dix secondes. Les anciennes médailles restent acquises et les records v4.0 sont archivés. Les douze derniers essais terminés sont consultables.
- **Code du jour** utilise un cycle de 90 autres cellules basé sur la date locale. Toute sortie prolonge la série une fois par jour. La meilleure série antérieure est conservée. Le défi et les liens reçus ne valident aucun niveau d’Évasion.
- **Arcade** mélange les niveaux par groupes de cinq selon la date et les chapitres ouverts. Survie accorde trois vies et 20 secondes par niveau. Chrono accélère la simulation de 20 % pendant 60 secondes de jeu actif.

Les deux catalogues de codes sont produits hors ligne par `node scripts/generate-codes.mjs`, qui essaie les 1 000 combinaisons de chaque candidat. Puis `node scripts/select-codes.mjs` sélectionne les grilles par paliers et réécrit `src/levels/codes.json`. Conserver l’ordre des cellules lors des mises à jour pour préserver les records et les liens. `node scripts/verify-codes.mjs` rejoue toutes les solutions d’or enregistrées. Ajouter `--full` pour contrôler les 120 000 combinaisons.

`node scripts/build-web.mjs --demo` produit `docs/index.html`. La démo propose les niveaux 1, 2, 3, 21, 41 et 61 ainsi que le Code du jour. Elle embarque les autres plateaux pour rejouer les défis reçus par lien. Les sauvegardes sont séparées de la version complète. Les liens de partage visent `https://jmdall.github.io/prison-888/`. Déployer le contenu de docs et vérifier la destination avant diffusion. Pour tester en local, ouvrir `docs/index.html?code=0&score=3`. La carte PNG accompagne le lien quand la cible accepte les images. Sans partage natif, le navigateur propose de copier le texte.

`bash scripts/build-beta.sh` crée un APK de test séparé, avec son propre stockage. Définir DEBUG_KEY pour réutiliser la même signature en local. Pour vérifier une migration sur Android, utiliser le package normal et la même clé que l’ancienne installation.

## Développement & vérification

Le code source modulaire se trouve dans `src/` (`achievements.js`, `engine.js`, `render.js`, `ui.js`, `chapters.js`, `template.html` et `levels/ch01.js`…`ch10.js`).

- Recompiler `assets/index.html` (sans dépendance, Node.js requis) :
  `node scripts/build-web.mjs`
- Vérifier automatiquement la physique et la solvabilité des 100 niveaux (sortie, cristal et `par`) :
  `node scripts/verify-levels.mjs`
- Vérifier les succès et les sauvegardes avec `node scripts/verify-achievements.mjs`.
- Tester l’interface après compilation avec `node scripts/verify-achievements-ui.cjs` puis `node scripts/verify-challenges.cjs` après compilation des deux versions. Ce test utilise Playwright et Chromium. Pour installer les outils de test, lancer `npm install --no-save --package-lock=false playwright@1.60.0` puis `npx playwright install chromium`.

## Android

Le projet utilise une WebView en portrait et embarque `assets/index.html`. Il ne demande aucun accès réseau. Sur Android 8 ou plus récent, utiliser une version à jour d’Android System WebView.

Avec JDK 21, Node 20 et Android SDK 36, définir `JAVA_HOME` et `ANDROID_HOME` puis lancer `bash build.sh`. Gradle produit `dist/Prison-888-4.3-beta.apk` (paquet séparé, chemin personnalisable via `APK_OUT`). Tester la facturation sur une piste Play avec le paquet de production.

### Publication Google Play (.aab via GitHub Actions)

Le workflow `.github/workflows/release-play.yml` (et le script `scripts/build-aab.sh`) vérifie les 100 niveaux, reconstruit `assets/index.html`, puis génère et signe un **Android App Bundle (`.aab`)** et un `.apk` release avec ton fichier `.p12`.

Secrets à configurer dans **GitHub → Settings → Secrets and variables → Actions** :

- `KEYSTORE_BASE64` *(requis)* : contenu de ton `.p12` encodé en base64 (`base64 -w 0 ton-fichier.p12`)
- `KEYSTORE_PASS` *(requis)* : mot de passe du `.p12`
- `KEY_ALIAS` *(optionnel)* : détecté automatiquement depuis le `.p12` si absent
- `KEY_PASS` *(optionnel)* : utilise `KEYSTORE_PASS` par défaut
- `PLAY_SERVICE_ACCOUNT_JSON` *(optionnel)* : JSON d'un compte de service Google Cloud relié à la Play Console, uniquement pour l'envoi automatique sur une piste (`internal` / `alpha` / `beta` / `production`)

Lance ensuite **Actions → Release Android (AAB & Play Store) → Run workflow** :
- Avec `play_track = none`, le workflow produit le `.aab` et le `.apk` signés en artefacts prêts à téléverser dans Google Play Console.
- Avec `play_track = internal` (ou `beta` / `production`), il publie directement sur Google Play.
