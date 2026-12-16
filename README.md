# Prison 888 · Mobile

Ouvrir assets/index.html dans un navigateur moderne. Le jeu fonctionne hors ligne. Les touches 1, 2 et 3 modifient les chiffres. Q et W actionnent les plateformes orange. Échap ouvre la pause.

Les records, les cristaux, le prochain niveau, la bille et les réglages sont conservés dans le stockage local si celui-ci est disponible. L’application Android et chaque navigateur ont leurs propres données. Après fermeture, le niveau reprend au départ. La pause garde la position tant que le jeu reste en mémoire.

## Android

Le projet utilise une WebView en portrait et embarque le fichier HTML. Il ne demande aucun accès réseau. Sur Android 8 ou plus récent, utiliser une version à jour d’Android System WebView.

Pour compiler sous Linux avec JDK 21, zip, Android SDK Platform 35 et Build Tools 35.0.0, définir JAVA_HOME et ANDROID_HOME puis lancer `bash build.sh`. Le script écrit Prison-888-Mobile.apk dans le dossier parent. Par défaut, une clé de test temporaire est générée. Pour conserver la même signature entre vos propres versions de test, définir DEBUG_KEY avec le chemin absolu de votre fichier de clé avant la première compilation. La clé de l’APK fourni est exclue de cette archive. Pour une diffusion publique, utiliser sa propre signature de publication.
