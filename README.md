# Prison 888 · Mobile

Jeu de puzzle hors ligne sur afficheurs 7 segments : **100 niveaux** répartis en **10 chapitres** (300 étoiles, 21 succès et 14 billes), incluant les modes **Demi-tour**, **Gravité inversée**, **Câblage** et la **Tour verticale 2×2 (88/88)**.

Le menu **Succès** affiche 21 objectifs dont 3 secrets. Comète devient disponible à 6 succès et Éclipse à 15. Les anciennes sauvegardes donnent automatiquement les succès déductibles des records et de la série quotidienne enregistrée. Les nouveaux compteurs démarrent à la mise à jour. La série en cours pour Obstiné se joue en une session ; celle d’Intouchable est conservée entre deux victoires (et réinitialisée si un essai est abandonné).

- **Obstiné** compte uniquement les chutes sur un même niveau. Un redémarrage manuel ne rapporte aucune chute.
- **Sans filet** exige un coup parfait sans aide. Un indice consulté reste enregistré pour ce niveau jusqu’à sa prochaine victoire validée, même après fermeture du jeu.
- Une sortie sans remplir la condition du défi quotidien conserve les étoiles, cristaux, records et gestes du parcours. Elle interrompt la série Intouchable et ne valide aucun exploit propre à cet essai.

Ouvrir `assets/index.html` dans un navigateur moderne (fonctionne 100 % hors ligne). Au clavier : `1`–`4` modifient les chiffres, `A`/`Z` ou `Q`/`W` actionnent les plateformes orange, `R` recommence le niveau et `Échap` ouvre la pause.

Les records, les cristaux, le prochain niveau, la bille et les réglages sont conservés dans le stockage local si celui-ci est disponible (avec migration automatique depuis la sauvegarde v1 à 15 niveaux). L’application Android et chaque navigateur ont leurs propres données.

## Développement & vérification

Le code source modulaire se trouve dans `src/` (`achievements.js`, `engine.js`, `render.js`, `ui.js`, `chapters.js`, `template.html` et `levels/ch01.js`…`ch10.js`).

- Recompiler `assets/index.html` (sans dépendance, Node.js requis) :
  `node scripts/build-web.mjs`
- Vérifier automatiquement la physique et la solvabilité des 100 niveaux (sortie, cristal et `par`) :
  `node scripts/verify-levels.mjs`
- Vérifier les succès et les sauvegardes avec `node scripts/verify-achievements.mjs`.
- Tester l’interface après compilation avec `node scripts/verify-achievements-ui.cjs`. Ce test utilise Playwright et Chromium. Pour installer les outils de test, lancer `npm install --no-save --package-lock=false playwright@1.60.0` puis `npx playwright install chromium`.

## Android

Le projet utilise une WebView en portrait et embarque `assets/index.html`. Il ne demande aucun accès réseau. Sur Android 8 ou plus récent, utiliser une version à jour d’Android System WebView.

Pour compiler sous Linux avec JDK 21, zip, Android SDK Platform 35 et Build Tools 35.0.0, définir `JAVA_HOME` et `ANDROID_HOME` puis lancer `bash build.sh`. Le script écrit `Prison-888-Mobile.apk` dans le dossier parent (surchargeable via `APK_OUT`). Par défaut, une clé de test temporaire est générée. Pour conserver la même signature entre vos propres versions de test, définir `DEBUG_KEY` (et éventuellement `DEBUG_KEY_PASS`, par défaut `android`) avant la première compilation. La clé de l’APK fourni est exclue de cette archive. Pour une diffusion publique, utiliser sa propre signature de publication.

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
