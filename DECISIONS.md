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
