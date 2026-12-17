# Checklist Google Play Console — Prison 888 (v2.0)

## 1. Fichiers prêts à téléverser
- **App Bundle signé** : `dist/Prison-888-Mobile-2.0-vc2.aab` (téléchargé depuis GitHub Actions run `50026443814`)
- **Icône d'application (512×512 PNG)** : `store/graphics/icon-512x512.png`
- **Image de présentation (1024×500 PNG)** : `store/graphics/feature-graphic-1024x500.png`
- **Captures d'écran téléphone (1080×1920 PNG)** : `store/screenshots/01-accueil.png` à `06-defi-du-jour.png`
- **Textes FR / EN** : `store/listing-fr.md` et `store/listing-en.md`

## 2. Identifiants techniques de l'app
- **Package ID** : `games.prison888.detours`
- **Version** : `2.0` (`versionCode = 2`)
- **Min SDK / Target SDK** : Android 8.0 (API 26) → Android 15 (API 35)
- **Permissions** : uniquement `android.permission.VIBRATE` (aucun `INTERNET`, aucune caméra/localisation/contacts)

## 3. Politique de confidentialité (URL obligatoire)
Le fichier `docs/privacy.html` est déjà prêt dans le dépôt.
1. Dans GitHub : **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `master` / `/docs` → Save**.
2. Après ~1 minute, utilise cette URL dans Play Console :
   `https://jmdall.github.io/prison-888/privacy.html`

## 4. Réponses aux déclarations Play Console
- **Accès à l'application** : *Toutes les fonctionnalités sont accessibles sans restriction particulière* (pas de connexion ni compte).
- **Annonces** : *Non, mon application ne contient pas d'annonces*.
- **Sécurité des données (Data Safety)** :
  - *Votre application collecte-t-elle ou partage-t-elle des types de données utilisateur requis ?* → **Non** (100 % hors ligne, aucune permission réseau, progression stockée uniquement en local dans la WebView).
- **Classification du contenu (IARC / PEGI)** :
  - Catégorie : *Jeu*
  - Violence / langage / achats / interactions utilisateurs / partage de position → **Non** partout → donne **PEGI 3 / Tout public**.
- **Public cible** : *Tout public* (ou 13+ / 18+ si tu veux éviter la revue famille spécifique *Designed for Families* tout en restant PEGI 3 — à choisir selon ta préférence).
- **Applications gouvernementales / financières / santé** : **Non**.

## 5. (Optionnel) Activer la publication 1-clic depuis GitHub Actions
Une fois ta première version déposée dans Play Console :
1. Crée un compte de service Google Cloud + clé JSON, puis autorise-le dans **Play Console → Utilisateurs et autorisations** (droits *Gérer les versions de test / production*).
2. Ajoute le contenu JSON dans GitHub Secret **`PLAY_SERVICE_ACCOUNT_JSON`**.
3. Les prochaines mises à jour se publieront directement via **Actions → Release Android (AAB & Play Store)** en choisissant `play_track = internal` ou `production`.
