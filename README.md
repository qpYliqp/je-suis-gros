# Je suis gros — suivi de progrès sportif gamifié

Une application web (PWA) pour se remettre au sport avec l'esprit d'un jeu vidéo : 4 jauges de stats, un score global, 5 paliers, de l'XP, des séries et des badges. Tout reste **sur ton téléphone** : pas de compte, pas de serveur.

**Application : https://qpyliqp.github.io/je-suis-gros/**
Maquettes de conception : https://qpyliqp.github.io/je-suis-gros/mockups/

![Accueil](docs/screenshots/10-accueil.png)

## Installer sur le Samsung Galaxy S25 Ultra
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
Les données sont stockées dans le navigateur (IndexedDB). Elles **disparaissent si tu désinstalles l'app, effaces les données de Chrome ou changes de téléphone**. Pense donc à faire une sauvegarde de temps en temps :

- **Sauvegarder** : Accueil → roue dentée → **Exporter (JSON)**. Un fichier `je-suis-gros-sauvegarde-AAAA-MM-JJ.json` est téléchargé (dossier *Téléchargements*). Copie-le dans Google Drive ou envoie-le-toi par e-mail.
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
- Chaque push sur `main` lance les tests, le build et le déploiement sur GitHub Pages (`.github/workflows/deploy.yml`).
- Captures et contrôles d'accessibilité à 412×915 : `npm run build && npm run screenshots` (Playwright requis), résultats dans `docs/screenshots/`.
- Les décisions prises pendant la construction sont dans [DECISIONS.md](DECISIONS.md).

## Ce qui reste à faire
- Rappels (notifications) pour ne pas casser sa série.
- Sauvegarde automatique (par ex. vers Google Drive) au lieu de l'export manuel.
- Objectifs longs personnalisables (aujourd'hui les cibles sont calculées à partir des tests de départ).
- Graphique de poids et de tour de taille dans l'historique.
- Programmes de séances guidées pour débutants.
- Mode clair.
