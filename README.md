# Je suis gros — suivi de progrès sportif gamifié

Une application web (PWA) pour se remettre au sport avec l'esprit d'un jeu vidéo : 4 jauges de stats, un score global, 5 paliers, de l'XP, des séries et des badges. Tout reste **sur ton téléphone** : pas de compte, pas de serveur.

**Application : https://qpyliqp.github.io/je-suis-gros/**
Maquettes de conception : https://qpyliqp.github.io/je-suis-gros/mockups/

![Accueil](docs/screenshots/10-accueil.png)

## Installer sur le Samsung Galaxy S25 Ultra

Deux façons, au choix. Les deux fonctionnent hors ligne.

### Option 1 : l'app Android (APK)
1. Sur le téléphone, ouvre https://github.com/qpYliqp/je-suis-gros/releases/latest/download/je-suis-gros.apk
2. Ouvre le fichier téléchargé. Android demande d'autoriser Chrome à installer des applications : accepte (c'est une app perso, pas le Play Store).
3. L'app « Je suis gros » apparaît avec les autres. Pour mettre à jour, refais la même chose : la nouvelle version s'installe par-dessus **sans perdre tes données**.

### Option 2 : l'app web installée depuis Chrome
1. Ouvre **Chrome** et va sur https://qpyliqp.github.io/je-suis-gros/
2. Touche le menu **⋮** (en haut à droite).
3. Choisis **« Ajouter à l'écran d'accueil »**, puis **« Installer »**.
4. L'icône apparaît sur l'écran d'accueil : l'app s'ouvre en plein écran et **fonctionne hors ligne**.

Les mises à jour s'installent toutes seules à l'ouverture suivante, quand le téléphone a du réseau.

## Utilisation
- **Premier lancement** : prénom, poids et tour de taille (facultatifs), puis 3 tests (pompes max, squats en 1 min, marche/course la plus longue).
- **Saisir une séance** : onglet **Séance**, choisis le type, puis **Enregistrer**. La durée et l'intensité reprennent celles de ta dernière séance du même type. Les pompes et squats (facultatifs) se notent dans « Date, pompes, squats ».
- **Pesée** (facultative) : depuis l'accueil ou l'historique. Elle compte pour 20 % du score au maximum et une perte rapide ne rapporte rien de plus.
- **Modifier ou supprimer une séance** : onglet **Historique**, boutons crayon et corbeille.
- **Changer les objectifs hebdomadaires** : roue dentée sur l'accueil, puis **Réglages**.

Le calcul de chaque jauge est expliqué dans [docs/scoring.md](docs/scoring.md).

## Sauvegarder et restaurer ses données
Les données sont stockées sur le téléphone (IndexedDB), sans compte ni serveur. **Attention : l'APK et la version Chrome ont chacune leurs propres données.** Pour passer de l'une à l'autre, sauvegarde dans l'une et importe dans l'autre.

| Action | Données perdues ? |
|---|---|
| Vider « Images et fichiers en cache » dans Chrome | Non |
| Vider « Cookies et données de site » (version Chrome) | Oui |
| Désinstaller l'app, ou « Effacer les données » dans les paramètres Android | Oui |
| Changer de téléphone | Oui, sans sauvegarde |
| Mettre à jour l'APK | Non |

- **Sauvegarder** : Accueil → roue dentée → **Sauvegarder**. Le menu de partage d'Android s'ouvre : choisis Google Drive, Gmail, WhatsApp… Sur la version web, « Télécharger le fichier » enregistre aussi `je-suis-gros-sauvegarde-AAAA-MM-JJ.json` dans *Téléchargements*.
- **Rappel** : dès 3 séances sans sauvegarde, puis si la dernière date de plus de 7 jours et que tu as ajouté des séances depuis, un bandeau sur l'accueil te propose de sauvegarder en un tap.
- **Restaurer** : Réglages → **Importer une sauvegarde** → choisis le fichier → **Importer**. Les données actuelles sont remplacées par celles du fichier.

## Développement
Rien à installer pour utiliser l'app. Pour la modifier : Node 22, puis

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run build
```

- Stack : Vite, React, TypeScript, Tailwind CSS v4, Dexie (IndexedDB), Recharts, Lucide, vite-plugin-pwa.
- Chaque push sur `main` lance les tests, le build et le déploiement sur GitHub Pages (`.github/workflows/deploy.yml`), et construit l'APK publié dans une Release (`.github/workflows/android.yml`).
- APK en local (Node 24, JDK 21, SDK Android) : `npm run build:android` puis `cd android && ./gradlew assembleRelease`.
- Icônes : `npm run icons` puis `npx @capacitor/assets generate --android`.
- Captures et contrôles d'accessibilité à 412×915 : `npm run build && npm run screenshots` (Playwright requis), résultats dans `docs/screenshots/`.
- Les décisions prises pendant la construction sont dans [DECISIONS.md](DECISIONS.md).

## Ce qui reste à faire
- Rappels (notifications) pour ne pas casser sa série.
- Sauvegarde automatique vers Google Drive (aujourd'hui : rappel + partage en un tap).
- Publication sur le Play Store (compte développeur Google, 25 $).
- Objectifs longs personnalisables (aujourd'hui les cibles sont calculées à partir des tests de départ).
- Graphique de poids et de tour de taille dans l'historique.
- Programmes de séances guidées pour débutants.
- Mode clair.
