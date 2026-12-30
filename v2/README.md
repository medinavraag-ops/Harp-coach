# HarpCoach V2 Vibe

Version expérimentale de HarpCoach, déployée sous `/Harp-coach/v2/`. La version actuelle reste à la racine du site et son fichier `public/index.html` n’est pas modifié.

## Fonctions

- Les 13 phases, 48 exercices et 13 chansons de la V1, extraits au build depuis le fichier existant.
- Progression et notes personnelles stockées dans IndexedDB, avec repli local.
- Import automatique des données V1 du même navigateur au premier lancement.
- Export et import JSON compatibles avec les champs V1, avec en plus les liens personnels `jamLinks`.
- Outil Rythme dans Outils : test de pulsation avec compte d’entrée, clics de référence, détection locale des attaques au micro, retour avance/dans le temps/retard et bilan de régularité, avec retour casque réglable et enregistrement facultatif micro + clics à réécouter ou télécharger.
- Dans Outils, onglet Jam avec backing tracks, lecteur YouTube intégré, ouverture automatique après l’ajout d’une vidéo directe et liens personnels sauvegardés.
- Dans Exercices, onglet Improvisation avec tonalités, gammes, principes et six exercices suivables.
- Lecteur de backing track directement dans chaque exercice d’improvisation, avec lien YouTube externe de secours.
- Enregistreur micro dans chaque exercice et chaque fiche chanson, avec des prises séparées par contenu, réécoute, téléchargement et stockage IndexedDB séparé des sauvegardes JSON.
- Création et modification de morceaux avec tablatures, paroles, tempo et lien YouTube validé.
- Cours YouTube intégré dans chaque fiche chanson : 13 cours directs proposés avec titre et auteur, bouton pour afficher/masquer le lecteur, lien externe de secours et lien modifiable ou effaçable dans l’éditeur.
- Tablatures colorées par souffle et technique, signes de bends, accords condensés et durées en exposant.
- Métronome Web Audio compact dans le bandeau persistant, accessible sur tous les écrans, avec tempo global sauvegardé.
- Grille de blues colorée en 3 lignes × 4 colonnes.
- Lexique de 27 termes harmonica enrichi de 32 termes de musique générale, avec recherche insensible aux accents et aux alias.
- Définition V2 de la blue note corrigée : 2 aspiré bendé du Sol vers Fa, sans modifier la V1.
- Définitions intégrées dans les exercices : les termes reconnus dans les titres, consignes et tablatures sont soulignés et affichent leur définition sur place, sans changer de page.
- Accords du blues, positions et table des tonalités.
- Carte des notes naturelles et des 12 bends standard, aspirés et soufflés.
- Accordeur et entraîneur de bends avec micro, fréquence détectée, note cible et écart en cents.
- Manifeste et service worker pour l’installation et le fonctionnement hors ligne après la première visite.
- Maintien de l’écran allumé dans la V2 avec l’API Screen Wake Lock, réactivation au retour sur l’onglet, indicateur de disponibilité et réglage persistant dans Réglages.

## Développement

```bash
npm ci
npm run dev
npm test
npm run build
```

Le script `predev`, `pretest` et `prebuild` génère `src/data/legacy.json` depuis `../public/index.html`. Ce fichier généré ne doit pas être commité.

## Déploiement GitHub Pages

Depuis la racine du dépôt :

```bash
npm --prefix v2 ci
npm --prefix v2 test
npm --prefix v2 run build
node scripts/build-pages.mjs
```

Le dossier `.pages` contient la copie strictement identique de `public`, puis le build V2 dans `.pages/v2`. Le workflow Pages publie ce dossier.

## Sauvegarde multi-appareils

La V2 ne contient aucun jeton GitHub et ne demande aucun compte. Pour transférer les données, exporter le JSON, le conserver dans un dépôt GitHub privé via le site GitHub, puis le télécharger et l’importer sur l’autre appareil. Éviter les modifications simultanées sur deux appareils.
