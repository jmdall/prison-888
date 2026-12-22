# Checklist Google Play Console — Prison 888 (v4.3)

## 1. Fichiers à préparer et à vérifier
- **App Bundle à générer avec la clé de publication** : `dist/Prison-888-Mobile-4.3-vc10.aab` (Android API 36 / Android 16)
- **Icône d'application (512×512 PNG)** : `store/graphics/icon-512x512.png`
- **Image de présentation (1024×500 PNG)** : `store/graphics/feature-fr.png ou feature-en.png`
- **Captures d'écran téléphone (1080×1920 PNG)** : `store/screenshots/fr/` et `store/screenshots/en/` (01 à 08)
- Vidéos verticales FR et EN dans `store/preview-fr.mp4` et `store/preview-en.mp4`
- Textes FR, EN, ES, DE et PT-BR dans `store/listing-*.md`

## 2. Identifiants techniques de l'app
- **Package ID** : `games.prison888.detours`
- **Version** : `4.3` (`versionCode = 10`)
- **Min SDK / Target SDK** : Android 8.0 (API 26) → Android 16 (API 36)
- **Permissions** : `VIBRATE`, `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`, `com.android.vending.BILLING`, `INTERNET`, `ACCESS_NETWORK_STATE`

## 3. Politique de confidentialité (URL obligatoire)
Le fichier `docs/privacy.html` est déjà prêt dans le dépôt.
1. Dans GitHub : **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `master` / `/docs` → Save**.
2. Après ~1 minute, utilise cette URL dans Play Console :
   `https://jmdall.github.io/prison-888/privacy.html`

## 4. Avant diffusion

- Configurer le produit non consommable `premium_full`, option `lifetime`, prix France 2,99 €. Contrôler les prix locaux et les traductions avant activation.
- Sur une piste de test, vérifier le prix fourni par Play, l’annulation, le paiement en attente, la confirmation, la restauration après réinstallation et la révocation. Vérifier le mode avion après achat.
- Vérifier les 30 niveaux, les 10 cellules et les liens gratuits, puis les 100 niveaux, 30 cellules et Prisma après achat.
- Revoir Sécurité des données pour Google Play Billing 8.3.0 et signaler les achats intégrés.

- Mettre à jour la v4.1 sur téléphone, contrôler le cumul repris et les anciens records.
- Tester l’activation, le refus, la désactivation, le changement d’heure et le redémarrage. Vérifier la réception hors ligne et l’ouverture du Code du jour, application déjà lancée puis fermée.
- Contrôler le silence après réussite, les trois heures de repos et le dernier rappel à J7.
- Vérifier les déclarations de confidentialité et les autorisations dans Play Console.

- Tester les cinq langues, la migration avec une version utilisant la même signature, le partage Android et le lien vers la fiche sur un appareil réel.
- Vérifier les déclarations de confidentialité et la classification selon la version livrée. Le jeu reste hors ligne. Le partage volontaire passe par le sélecteur Android.
- Vérifier la disponibilité de la fiche avant de diffuser la démo ou des liens de défi.
- Comparer la conversion de la fiche avec deux premières captures différentes. Suivre les installations issues de la démo et du partage si les données sont disponibles, puis comparer les retours à J1 et J7.
