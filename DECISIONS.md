# Journal des décisions

Décisions prises en autonomie pendant la construction de l'app. Chaque entrée : la décision, puis pourquoi.

## Phase 1 — Maquettes

### Option retenue : A — « Blocs nets »
Trois directions ont été maquettées (`mockups/option-a.html`, `option-b.html`, `option-c.html`, comparaison dans `mockups/index.html`).

- **A — Blocs nets** : barres horizontales pleines, palier dans un gros bloc orange, bouton d'action unique en bas.
- **B — Anneaux HUD** : grand anneau de score et 4 mini-anneaux, bouton flottant central.
- **C — Carte de quêtes** : radar hexagonal, vocabulaire « missions / quêtes », cartes biseautées.

**Choix : A**, parce que :
1. **Lisibilité** : des barres horizontales alignées se comparent d'un coup d'œil (même ligne de départ, même longueur max). Les anneaux (B) et le radar (C) demandent de juger des angles ou des surfaces, ce qui est plus lent et moins précis.
2. **Simplicité** : une seule hiérarchie verticale (palier → score → XP → jauges → action). B empile un grand anneau et quatre petits qui se concurrencent ; C ajoute une couche de métaphore (secteurs, missions) qu'il faut décoder.
3. **Contraintes du design system** : le style « Vibrant & Block-based » est littéralement celui de A (blocs pleins, angles nets). Les barres gardent un contraste fort et des libellés textuels, donc pas d'information portée par la couleur seule.
4. **Saisie en 3 taps** : A expose type, durée et intensité pré-remplis sur un écran, avec un bouton « Enregistrer » toujours visible.
5. **Accessibilité** : le bouton flottant de B chevauche la barre de navigation (cible ambiguë) ; la grille de fond et les biseaux de C nuisent au contraste et au rendu à 412 px.

Les éléments repris des autres options : le libellé « +XX XP » sur le bouton d'enregistrement, et le mot « Level up » / « Nouveau palier » pour l'écran de passage.

## Phase 2 — Développement

### Architecture
- **Logique pure séparée de l'UI** : tout le calcul (`src/lib/`) est fait de fonctions pures prenant une date de référence. On peut ainsi tester sans navigateur et recalculer le score à n'importe quelle date passée pour le graphique d'historique. Rien n'est mis en cache : les scores se recalculent à chaque affichage (quelques centaines de séances au plus, c'est instantané).
- **Dates stockées en `AAAA-MM-JJ` locales** plutôt qu'en horodatage : une séance appartient à un jour, pas à une heure, ce qui évite les erreurs de fuseau et de changement d'heure.
- **Navigation par hash** (`#/seance`, `#/objectifs`…) sans bibliothèque de routage : compatible GitHub Pages sans configuration 404, et le bouton retour d'Android fonctionne.
- **Tailwind v4 avec `@theme static`** : les couleurs du design system sont des variables CSS sémantiques (`--color-primary`, `--color-card`…). Les composants n'utilisent que les classes associées (`bg-primary`, `text-muted`…) ; Recharts lit les mêmes variables via `getComputedStyle`. Aucun hex dans les composants.
- **Polices auto-hébergées** (@fontsource) plutôt que Google Fonts : elles sont précachées, donc l'app reste identique hors ligne. Les maquettes, elles, utilisent Google Fonts pour rester des fichiers HTML autonomes.
- **Historique chargé à la demande** : Recharts pèse environ 430 ko ; l'écran est découpé en un morceau séparé (toujours précaché pour le hors-ligne) pour accélérer l'ouverture.
- `navigator.storage.persist()` est demandé au démarrage pour limiter le risque qu'Android efface IndexedDB.

### Navigation (4 onglets)
Accueil, Séance, Objectifs, Historique. Les réglages (profil, objectifs, sauvegarde) sont derrière la roue dentée de l'accueil pour respecter la limite de 4 onglets. Les badges sont dans Objectifs (ce sont des objectifs ponctuels).

### Saisie en 3 taps maximum
Type pré-sélectionné (dernier utilisé), durée et intensité pré-remplies avec la dernière séance du même type (sinon 30 min, intensité 3). Cas courant : onglet Séance → Enregistrer = **2 taps** ; avec changement de type = **3 taps**. La date et les répétitions sont repliées dans un panneau facultatif.

### Barème
- Premier barème jugé trop généreux après test : un jeu de démo de 7 semaines (3 séances/semaine, de 20 à 55 min) atteignait « Machine ». Les cibles ont été relevées (endurance 90 min / 400 min sur 14 j, renfo 180 min, 16 jours actifs sur 28, série de 12 semaines, charge 250/1000). Le même jeu donne maintenant « Athlète » (68), et 3 × 30 min pendant 2 mois donne environ « Solide ».
- **Poids** : le poids de départ saisi à l'onboarding sert seulement de référence ; le score de poids n'existe qu'à partir de la première vraie pesée. Il récompense surtout le **suivi** (50 %), et la perte est plafonnée à 0,75 %/semaine et 5 % au total, pour ne jamais encourager une perte rapide. Aucun badge n'est lié au poids.
- Les **jauges** utilisent les performances des 42 derniers jours (elles peuvent baisser si on s'arrête, comme une vraie forme physique), alors que les **objectifs longs** et les badges utilisent le meilleur de tous les temps (un acquis ne se perd pas).
- L'**XP** ne descend jamais (récompense immédiate) ; le **palier** suit la forme réelle et peut redescendre, mais l'animation ne se déclenche qu'à la montée, et le badge « Solide » reste acquis (`bestTier` mémorisé).
- **Séries** comptées en semaines (au moins une séance du lundi au dimanche) plutôt qu'en jours : plus réaliste pour une reprise avec des jours de repos.

### Textes et tailles
Le corps de texte est à 16 px minimum. Les légendes secondaires (dates, détails sous une ligne, descriptions des badges) sont à 14 px, toujours en contraste ≥ 6,8:1.

### Sauvegarde
Export JSON versionné (`app`, `version`). L'import valide chaque champ (`parseBackup`), refuse les fichiers d'une autre app ou d'une version future, demande confirmation puis **remplace** les données (pas de fusion, pour éviter les doublons).

## Phase 3 — Vérification
- `npm test` : 48 tests (dates, jauges, poids, paliers, historique, XP, objectifs, badges, validation de la sauvegarde, aller-retour export/import sur IndexedDB simulé).
- `npm run screenshots` parcourt l'app à 412×915 (onboarding, saisie, import d'un jeu de démo, level up, objectifs, historique, édition, pesée, focus clavier, hors-ligne) et vérifie à chaque écran : absence de scroll horizontal, cibles tactiles ≥ 44×44 px, absence d'erreur console. Captures dans `docs/screenshots/`.
- Corrections faites suite à la vérification :
  - Lien « Aide » trop étroit (27 px) → zone tactile de 44 px.
  - Contraste : l'orange sur une carte (4,27:1) est insuffisant pour du petit texte, donc le libellé de l'onglet actif passe en blanc, avec l'icône orange et un trait orange.
  - Voile du « level up » renforcé (flou + opacité 96 %) : le texte de l'écran derrière restait lisible sous le titre.
  - « 50 % » coupé en fin de ligne → espace insécable.
  - Liste des séances limitée à 20, avec un bouton « Voir plus ».
- Contrastes mesurés : texte/fond 14:1, texte/carte 11,4:1, secondaire/carte 8:1, texte sombre/orange 6,3:1, orange/fond 5,2:1, vert/carte 5,3:1.
- Hors-ligne vérifié : après installation du service worker, l'app et l'historique se rechargent réseau coupé.

## Phase 4 — Livraison
- Le workflow `.github/workflows/deploy.yml` lance les tests puis le build, et déploie `dist/` (app + `mockups/`) sur Pages à chaque push sur `main`.
- **Bloqué pendant cette session** : le push (sur la branche de travail comme sur `main`) a été refusé (HTTP 403, l'app GitHub Claude n'a pas accès au dépôt), et l'activation de Pages via l'API aussi. Il faut donc pousser, puis régler une fois *Settings → Pages → Source : GitHub Actions*.
