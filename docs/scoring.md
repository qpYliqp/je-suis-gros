# Calcul des scores

Toute la logique est dans `src/lib/scoring.ts` (constantes dans `SCORING`) et testée dans `src/lib/*.test.ts`.
Les scores sont recalculés à chaque affichage à partir des données réelles ; rien n'est stocké.

Notations :
- `clamp(x)` borne `x` entre 0 et 1 ; chaque jauge vaut `100 × (somme pondérée)`, arrondie.
- « Récent » = les 42 derniers jours. Les tests de départ (onboarding) servent de plancher.
- **Charge** d'une séance = `durée (min) × (0,5 + 0,25 × intensité)`, soit ×0,75 (intensité 1) à ×1,75 (intensité 5).

## Les 4 jauges (0 à 100 %)

### Endurance
```
0,5 × clamp(meilleure durée continue récente / 90 min)
+ 0,5 × clamp(minutes cardio + marche sur 14 jours / 400)
```
La « meilleure durée continue » est la plus longue séance cardio ou marche des 42 derniers jours, ou le test de départ s'il est meilleur. 400 min sur 14 jours ≈ 200 min/semaine, dans la fourchette recommandée par l'OMS (150 à 300 min).

### Force
```
0,35 × clamp(meilleures pompes récentes / 30)
+ 0,35 × clamp(meilleurs squats en 1 min récents / 50)
+ 0,30 × clamp(minutes de renfo sur 14 jours / 180)
```
Les répétitions se notent dans la saisie de séance (champ facultatif).

### Régularité
```
0,7 × clamp(jours actifs sur 28 jours / 16)
+ 0,3 × clamp(série de semaines actives / 12)
```
Un jour actif = un jour avec au moins une séance. Une **semaine active** (du lundi au dimanche) contient au moins une séance. La série compte les semaines actives consécutives ; la semaine en cours ne la casse pas tant qu'elle n'est pas terminée.

### Forme
```
0,6 × clamp(charge des 7 derniers jours / 250)
+ 0,4 × clamp(charge des 28 derniers jours / 1000)
```
Elle reflète l'entraînement récent : elle baisse si on s'arrête, et remonte vite quand on reprend.

## Score global
```
base = moyenne(Endurance, Force, Régularité, Forme)
global = base                              (sans pesée)
global = 0,8 × base + 0,2 × score_poids    (avec au moins une pesée)
```
Le poids pèse donc **au plus 20 %** du score global.

### Score de poids (0 à 100), facultatif
- **Suivi (50 pts)** : dernière pesée de moins de 14 jours = 50, de moins de 42 jours = 25, sinon 0.
- **Progression (50 pts)** : perte depuis le poids de départ, comptée au maximum
  - à **0,75 % du poids de départ par semaine** écoulée depuis le départ,
  - et à **5 %** au total.

  `progression = 50 × min(perte %, 0,75 × semaines, 5) / 5`

Une perte plus rapide ne rapporte **rien de plus**, une prise de poids ne retire rien. Aucun badge n'est lié au poids. Ce sont la régularité et les progrès physiques qui font monter le score.

## Paliers
| Score global | Palier | Phrase d'accroche |
|---|---|---|
| 0 à 19 | Recrue | Le canapé te regarde partir. Il est jaloux. |
| 20 à 39 | En route | Les escaliers commencent à te craindre. |
| 40 à 59 | Solide | Tu ne cherches plus l'ascenseur. |
| 60 à 79 | Athlète | Tes baskets ont des courbatures. |
| 80 à 100 | Machine | Tu es devenu le boss de fin de niveau. |

Quand le palier monte, l'animation « Nouveau palier » s'affiche une fois. Le palier peut redescendre si on s'arrête (la Forme et la Régularité baissent), mais sans animation.

Ordre de grandeur : 3 séances de 30 min par semaine à intensité 3 pendant 2 mois donnent environ 45 (Solide). « Machine » demande plusieurs heures par semaine, une heure et demie d'effort continu et de vrais progrès en pompes et squats.

## XP et niveaux
- XP d'une séance : `arrondi((10 + min(durée, 120)) × (0,8 + 0,1 × intensité))`, **+5** si des pompes ou squats sont notés. Exemple : 30 min, intensité 3 → 44 XP.
- Passer du niveau n au niveau n+1 demande `100 + 50 × (n − 1)` XP (100, 150, 200…).
- L'XP ne fait que monter : c'est la récompense immédiate. Le palier, lui, reflète la forme réelle.

## Objectifs
- **Hebdomadaires** (du lundi à aujourd'hui) : nombre de séances (3 par défaut) et minutes actives (90 par défaut), modifiables dans Réglages. % = réalisé / cible, plafonné à 100.
- **Longs** : % = (meilleur − départ) / (cible − départ), borné à 0 et 100.
  - Doubler ses pompes : cible = max(2 × départ, 5)
  - Squats +50 % : cible = max(arrondi(1,5 × départ), départ + 5)
  - Bouger longtemps d'affilée : cible = max(2 × départ, 30 min)
  - 8 semaines actives d'affilée

## Badges (12)
Premier pas (1 séance), Lancé (5), Habitué (20), Semaine pleine (3 séances dans une semaine), Trois à la suite (série de 3 semaines), Inarrêtable (série de 8), Heure de vol (séance ≥ 60 min), Mille minutes (1 000 min au total), Bras de fer (pompes doublées), Cuisses d'acier (squats +50 %), Polyvalent (les 4 types), Solide (palier Solide atteint).

## Historique
Le graphique recalcule le score à la fin de chaque semaine (dimanche) depuis la création du profil, sur 12 semaines au plus, plus aujourd'hui.
