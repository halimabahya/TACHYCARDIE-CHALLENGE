# TACHYCARDIE CHALLENGE — ELOSIG

Expérience de quiz interactive premium pour la formation d'aide-soignant(e), conçue pour une présentation live et une projection en classe.

## Lancer le projet

### Option 1 — Ouverture directe

Double-cliquez sur `index.html`. L'application fonctionne entièrement hors ligne : aucune base de données, aucun compte, aucune clé API.

### Option 2 — Serveur local (recommandé)

Depuis le dossier du projet :

```powershell
python -m http.server 8080
```

Puis ouvrez `http://localhost:8080/`.

Avec Apache (déjà installé sur ce poste), le projet est accessible à l'adresse :

```text
http://localhost/TACHYCARDIE%20CHALLENGE/
```

## Déroulement

1. **Accueil** — cliquez sur `COMMENCER LE CHALLENGE`.
2. **Tirage au sort** — cliquez sur `LANCER LE TIRAGE`. La machine sélectionne un élève au hasard.
3. **Présence** — choisissez `VAS-Y !` ou `ABSENT(E)`. Une absence est confirmée puis exclut définitivement l'élève du tirage.
4. **Question** — l'élève choisit une question parmi les 29.
5. **Réponse** — il sélectionne A, B ou C puis valide. La correction bilingue s'affiche.
6. **Suite** — `CONTINUER` ramène au tirage avec les élèves déjà passés et les absents exclus.
7. **Fin** — le bilan s'affiche quand tous les élèves ont été traités ou que les 29 questions sont utilisées.

## Contrôles de présentation

- **Son** : bouton haut-parleur (sons synthétisés, aucun fichier externe).
- **Plein écran** : bouton d'expansion en haut à droite.
- **Session** : bilan latéral des participants, absents et questions utilisées.
- **Réinitialiser** : bouton de rotation, avec confirmation.
- **Clavier** : `Espace` lance un tirage lorsque l'écran de tirage est actif ; `Entrée` active le bouton ciblé ; `Échap` ferme les confirmations et le panneau Session.

## Persistance

La progression est sauvegardée automatiquement dans le `localStorage` du navigateur :

- participants ;
- élèves absents ;
- questions utilisées ;
- écran en cours ;
- éventuel tirage en attente de confirmation.

Un rafraîchissement ne réinitialise donc pas la session. Le bouton `RECOMMENCER LE CHALLENGE` efface toutes les données de session et ramène à l'accueil.

## Architecture

```text
index.html                 Interface complète et icônes SVG intégrées
css/
  style.css                Design system, écrans, composants, responsive
  animations.css           Animations, micro-interactions, reduced-motion
js/
  data.js                  Les 29 élèves et les 29 questions
  storage.js               Persistance et validation de session
  audio.js                 Sons synthétisés via Web Audio API
  confetti.js              Moteur de confettis sur canvas
  ambient.js               Particules d'arrière-plan
  draw-machine.js          Machine à sous verticale et décélération
  quiz.js                  Cartes question, réponses et correction
  app.js                   Orchestration, tirage, absences, bilan
assets/
  favicon.svg              Icône du projet
```

## Choix techniques

- HTML5 sémantique, CSS3 et JavaScript ES6+ natifs.
- Aucune dépendance CDN, aucun chargement réseau nécessaire.
- Sélection aléatoire via `crypto.getRandomValues`.
- Un élève ne peut être traité qu'une fois ; une question ne peut être utilisée qu'une fois.
- Les élèves absents ne consomment aucune question et ne figurent jamais dans les participants.
- Aucun score, aucun classement.
- Prise en charge de `prefers-reduced-motion`.
- Interface responsive, priorité aux écrans de projection 16:9.
