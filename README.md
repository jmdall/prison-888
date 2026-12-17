# Prison 888 · Mobile

Jeu de puzzle hors ligne sur afficheurs 7 segments : **100 niveaux** répartis en **10 chapitres** (300 étoiles et 12 billes à débloquer), incluant les modes **Demi-tour**, **Gravité inversée**, **Câblage** et la **Tour verticale 2×2 (88/88)**.

Ouvrir `assets/index.html` dans un navigateur moderne (fonctionne 100 % hors ligne). Au clavier : `1`–`4` modifient les chiffres, `A`/`Z` ou `Q`/`W` actionnent les plateformes orange, `R` recommence le niveau et `Échap` ouvre la pause.

Les records, les cristaux, le prochain niveau, la bille et les réglages sont conservés dans le stockage local si celui-ci est disponible (avec migration automatique depuis la sauvegarde v1 à 15 niveaux). L’application Android et chaque navigateur ont leurs propres données.

## Développement & vérification

Le code source modulaire se trouve dans `src/` (`engine.js`, `render.js`, `ui.js`, `chapters.js`, `template.html` et `levels/ch01.js`…`ch10.js`).

- Recompiler `assets/index.html` (sans dépendance, Node.js requis) :
  `node scripts/build-web.mjs`
- Vérifier automatiquement la physique et la solvabilité des 100 niveaux (sortie, cristal et `par`) :
  `node scripts/verify-levels.mjs`

## Android

Le projet utilise une WebView en portrait et embarque `assets/index.html`. Il ne demande aucun accès réseau. Sur Android 8 ou plus récent, utiliser une version à jour d’Android System WebView.

Pour compiler sous Linux avec JDK 21, zip, Android SDK Platform 35 et Build Tools 35.0.0, définir `JAVA_HOME` et `ANDROID_HOME` puis lancer `bash build.sh`. Le script écrit `Prison-888-Mobile.apk` dans le dossier parent (surchargeable via `APK_OUT`). Par défaut, une clé de test temporaire est générée. Pour conserver la même signature entre vos propres versions de test, définir `DEBUG_KEY` (et éventuellement `DEBUG_KEY_PASS`, par défaut `android`) avant la première compilation. La clé de l’APK fourni est exclue de cette archive. Pour une diffusion publique, utiliser sa propre signature de publication.
