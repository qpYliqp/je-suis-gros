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

## Après livraison : app Android et sauvegarde

### APK Android avec Capacitor
Demande : une « vraie » app mobile. La PWA est conservée (rien à installer pour la tester), et un **APK** est ajouté.
- **Capacitor plutôt que TWA (Bubblewrap)** : une TWA n'est qu'un raccourci vers le site, elle dépend de son hébergement et partage les données de Chrome. Capacitor **embarque l'app dans l'APK** : elle fonctionne sans le site, et ses données ne sont pas effacées quand on vide Chrome. Le code React est le même, seul le build change (`vite build --mode android` : base `/`, pas de service worker, inutile dans l'APK).
- **APK construit par GitHub Actions** (`android.yml`) et publié dans une Release : lien fixe `releases/latest/download/je-suis-gros.apk`, à ouvrir depuis le téléphone. Rien à compiler soi-même.
- **Clé de signature fixe dans le dépôt** (`android/app/je-suis-gros.keystore`, mot de passe dans `build.gradle`). Sans clé fixe, chaque build serait signé différemment, Android refuserait la mise à jour et il faudrait désinstaller, donc perdre ses données. Une clé publique dans le dépôt permettrait à quelqu'un de signer une fausse mise à jour, mais il faudrait aussi qu'elle arrive sur ce téléphone : risque acceptable pour une app perso installée à la main. Pour durcir, mettre la clé dans des secrets GitHub (`ANDROID_KEYSTORE_FILE`, `ANDROID_KEYSTORE_PASSWORD`…, déjà lus par `build.gradle`).
- `versionCode` = numéro d'exécution du workflow, pour que chaque APK soit plus récent que le précédent.
- `minifyEnabled false` : le gain de taille est négligeable (le gros de l'app est du JavaScript) et ça évite des erreurs ProGuard qu'on ne peut pas voir sans build local.
- Barres système : gestion native des marges de Capacitor 9 (le contenu ne passe pas sous la barre d'état), icônes claires sur fond sombre.
- Icônes Android et écran de démarrage générés par `@capacitor/assets` à partir du même logo.
- Capacitor 9 exige **Node 24** : les deux workflows utilisent Node 24.
- **Non vérifié ici** : le build Gradle n'a pas pu tourner dans cette session, car le SDK Android se télécharge depuis dl.google.com, bloqué par le réseau. Le build web, `cap sync` et la configuration sont vérifiés ; la compilation de l'APK le sera au premier passage du workflow.

### Données de l'APK et de la version web
Ce sont deux stockages séparés (deux origines différentes). On passe de l'un à l'autre par sauvegarde puis import ; c'est indiqué dans le README.

### Sauvegarde : rappel et partage
- **Partage** plutôt que téléchargement : un tap ouvre le menu de partage d'Android (Drive, Gmail…). Dans l'APK : fichier temporaire (`@capacitor/filesystem`) puis `@capacitor/share`, car la WebView ne gère ni le téléchargement de blob ni `navigator.share`. Dans Chrome : `navigator.share` avec un fichier si possible, sinon téléchargement. Un bouton « Télécharger le fichier » reste disponible sur le web.
- **Rappel sur l'accueil** dès 3 séances sans aucune sauvegarde, puis si la dernière sauvegarde date d'au moins 7 jours et qu'il y a eu des ajouts depuis (fonction pure `backupReminder`, testée). On compte les éléments (séances + pesées) au moment de la sauvegarde ; une simple modification ne relance pas le rappel, c'est volontaire pour ne pas harceler.
- Quand le rappel est affiché, le lien « Ajouter une pesée » de l'accueil est masqué (il reste dans l'Historique), pour que « Nouvelle séance » reste visible sans défiler à 412×915.
- Sauvegarde automatique vers Google Drive écartée pour l'instant : il faudrait un identifiant OAuth Google Cloud à créer par l'utilisateur.
