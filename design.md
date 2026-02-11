# FitTrack Pro — Design Document

## Vue d'ensemble

Application mobile de suivi de fitness complète, orientée portrait (9:16), conçue pour une utilisation à une main. L'interface suit les Apple Human Interface Guidelines (HIG) et adopte un design épuré, moderne et motivant.

---

## Palette de couleurs

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| primary | #FF6B35 | #FF8C5A | Accent principal (orange fitness énergique) |
| background | #FFFFFF | #0F0F0F | Fond d'écran |
| surface | #F7F7F8 | #1A1A1C | Cartes, surfaces élevées |
| foreground | #1A1A2E | #F5F5F7 | Texte principal |
| muted | #8E8E93 | #98989D | Texte secondaire |
| border | #E5E5EA | #38383A | Bordures |
| success | #34C759 | #30D158 | Objectifs atteints, check-ins réussis |
| warning | #FF9500 | #FFB340 | Alertes, rappels |
| error | #FF3B30 | #FF453A | Erreurs, suppression |

---

## Écrans

### 1. Home (Dashboard)
- **Contenu principal** : Résumé quotidien avec salutation personnalisée
- **Cartes** :
  - Calories du jour (consommées / objectif) avec barre de progression circulaire
  - Entraînement du jour (durée, calories brûlées)
  - Streak de check-ins consécutifs
  - Résumé macros (protéines, glucides, lipides)
- **Action rapide** : Boutons "Ajouter entraînement" et "Ajouter repas"

### 2. Workouts (Entraînements)
- **Liste** : FlatList des entraînements récents groupés par date
- **Chaque item** : Type d'exercice (icône), durée, calories brûlées, date
- **Formulaire d'ajout** : Modal bottom-sheet avec :
  - Type d'exercice (sélection parmi catégories : Cardio, Musculation, Yoga, HIIT, Natation, Course, Vélo, Autre)
  - Durée (minutes)
  - Calories brûlées (estimation automatique ou saisie manuelle)
  - Notes optionnelles
- **Détail** : Vue détaillée d'un entraînement avec possibilité d'édition/suppression

### 3. Nutrition (Calories Tracker)
- **Résumé du jour** : Calories consommées vs objectif, macros (protéines/glucides/lipides)
- **Liste des repas** : Petit-déjeuner, Déjeuner, Dîner, Snacks — chaque section extensible
- **Formulaire d'ajout** : Modal avec :
  - Nom de l'aliment
  - Type de repas (Petit-déjeuner, Déjeuner, Dîner, Snack)
  - Calories
  - Protéines (g), Glucides (g), Lipides (g)
- **Objectif calorique** : Configurable dans les paramètres

### 4. Check-in
- **Check-in quotidien** : Bouton principal pour enregistrer le check-in du jour
- **Données du check-in** :
  - Poids (kg)
  - Humeur (1-5 avec emojis)
  - Niveau d'énergie (1-5)
  - Heures de sommeil
  - Note/journal libre
- **Historique** : Liste des check-ins passés avec tendances
- **Streak** : Affichage du nombre de jours consécutifs

### 5. Progrès
- **Graphiques** :
  - Évolution du poids (ligne)
  - Calories consommées par semaine (barres)
  - Durée d'entraînement par semaine (barres)
  - Streak de check-ins
- **Période** : Sélecteur semaine / mois / 3 mois
- **Statistiques clés** : Total entraînements, calories moyennes, poids min/max

---

## Navigation

**Tab Bar** (5 onglets) :
1. **Home** — `house.fill` → Dashboard
2. **Workouts** — `flame.fill` → Journal d'entraînement
3. **Nutrition** — `leaf.fill` → Tracker de calories
4. **Check-in** — `checkmark.circle.fill` → Check-ins quotidiens
5. **Progrès** — `chart.bar.fill` → Graphiques et statistiques

---

## Flux utilisateur principaux

### Ajouter un entraînement
1. Onglet Workouts → Bouton "+" flottant
2. Modal s'ouvre → Sélection type d'exercice
3. Saisie durée et calories → Enregistrer
4. Retour à la liste, entraînement ajouté en haut

### Ajouter un repas
1. Onglet Nutrition → Bouton "+" ou section du repas
2. Modal s'ouvre → Nom aliment, type repas
3. Saisie calories et macros → Enregistrer
4. Résumé du jour mis à jour

### Check-in quotidien
1. Onglet Check-in → "Check-in aujourd'hui"
2. Formulaire : poids, humeur, énergie, sommeil, notes
3. Enregistrer → Streak incrémenté
4. Historique mis à jour

### Consulter les progrès
1. Onglet Progrès → Graphiques visibles
2. Sélecteur de période (semaine/mois/3 mois)
3. Scroll pour voir toutes les statistiques

---

## Principes de design

- **Cartes arrondies** (border-radius 16px) pour les conteneurs de données
- **Typographie claire** : Titres bold, sous-titres semi-bold, corps regular
- **Espacement généreux** : padding 16-24px, gap 12-16px
- **Feedback tactile** : Haptics sur les actions principales
- **Animations subtiles** : Transitions 200-300ms sur les interactions
- **Accessibilité** : Contraste suffisant, tailles de texte lisibles (min 14px)
