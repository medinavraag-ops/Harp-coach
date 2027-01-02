# HarpCoach V2 Vibe

Version V2 de HarpCoach, déployée sous `/Harp-coach/v2/`. La version actuelle reste à la racine du site et son fichier `public/index.html` n’est pas modifié.

## Fonctions

- Les 13 thèmes et 48 exercices de la V1 sont conservés avec des surcharges V2. Les compléments et les quatre exercices de *Harmonica For Dummies* sont répartis dans ces thèmes ; les dix leçons de Peter Gelling ont leur onglet séparé. L’ensemble compte 14 phases affichées, 72 exercices et 18 chansons.
- Audit de contenu V2 : blue note harmonisée dans le lexique, les exercices et l’improvisation ; split octave corrigé sur les trous 1 et 4 ; voicings de Ré mineur corrigés sur les trous 4 à 6 ; *House of the Rising Sun* en ré mineur, 6/8 et 3e position, sans reproduire l’arrangement des Animals ; coquilles pédagogiques corrigées sans modifier la V1.
- *Blowin’ in the Wind* (`s9`) aligné dans la V2 sur les 24 mesures de la partition fournie : six groupes de quatre mesures, durées, barres, trois liaisons `‿` et tempo de référence à 140 BPM. La V1 reste inchangée.
- Partitions SVG responsives : quatre mesures par système sur grand écran et deux sur petit écran, avec largeur fluide sans défilement horizontal. Le moteur gère les mètres, anacrouses, silences, croches, notes pointées, bends simples et liaisons entre systèmes. Une ancienne tablature personnelle ne masque plus la partition de référence ; un message signale qu’elles peuvent différer.
- Onze fiches ont une partition : *Blowin’ in the Wind* et dix adaptations simplifiées de mélodies du domaine public ou sous licence libre. Les hauteurs sont calculées depuis l’harmonica, les accords et les liaisons sont affichés, et la tablature utilise les mêmes mesures. Les dix adaptations affichent leur source et leur licence ; *Blowin’ in the Wind* conserve la mention de la page fournie par l’utilisateur.
- Liens bidirectionnels entre exercices et chansons. Depuis un exercice, une fenêtre accessible affiche la tablature du morceau lié avec fermeture par Échap, piège de focus et retour du focus à la fermeture. La fiche chanson renvoie vers les exercices associés.
- Progression et notes personnelles stockées dans IndexedDB, avec repli local.
- Import automatique des données V1 du même navigateur au premier lancement.
- Export et import JSON compatibles avec les champs V1, avec en plus les liens personnels `jamLinks`.
- Outil Rythme dans Outils : prototype indicatif de test de pulsation avec compte d’entrée, clics de référence, détection locale des attaques au micro, retour avance/dans le temps/retard et bilan de régularité, avec retour casque réglable et enregistrement facultatif micro + clics à réécouter ou télécharger. La latence et la détection doivent être validées sur appareil physique.
- Dans Outils, onglet Jam avec backing tracks, lecteur YouTube intégré, ouverture automatique après l’ajout d’une vidéo directe et liens personnels sauvegardés.
- Dans Exercices, onglet Entraînement avec cinq défis à correction automatique : 48 questions sur les tonalités, notes maisons et doigtés des positions, 24 questions sur les accords I–IV–V, reconstruction d’une grille de 12 mesures standard ou Quick IV, recherche d’une note parmi les 12 hauteurs, clavier harmonica transposable, puis défi micro avec validation après trois mesures stables. Les octaves sont acceptées, les bends impossibles sont expliqués et les scores de session ne sont pas persistés.
- Le clavier harmonica affiche 10 colonnes et 8 lignes : `↑−3`, `↑−2`, `↑−1`, `↑ naturel`, `↓ naturel`, `↓−1`, `↓−2`, `↓−3`. Dans l’exercice, les 80 cases sont vides et se remplissent après chaque clic. La version remplie remplace l’ancien tableau dans Outils → Notes & bends. Do est proposé par défaut avec 12 tonalités et cinq phrases transposables ; la grille fluide tient dans la largeur de l’écran sans défilement horizontal.
- Dans Exercices, onglet Improvisation avec tonalités, principes, six exercices suivables et quatre gammes de référence : pentatonique majeure de Sol, pentatonique mineure de Sol, blues de Sol et blues de Ré.
- Exercices et outil Rythme compatibles avec les mètres 6/8 et 12/8.
- Lecteur de backing track directement dans chaque exercice d’improvisation, avec lien YouTube externe de secours.
- Enregistreur micro dans chaque exercice et chaque fiche chanson, avec des prises séparées par contenu, réécoute, téléchargement et stockage IndexedDB séparé des sauvegardes JSON.
- Création et modification de morceaux avec tablatures, paroles, tempo et lien YouTube validé.
- Cours YouTube intégré dans chaque fiche chanson : 13 cours directs historiques proposés avec titre et auteur, bouton pour afficher/masquer le lecteur, lien externe de secours et lien modifiable ou effaçable dans l’éditeur. Les comptines sans cours direct confirmé utilisent une recherche externe, sans cours inventé ni lecture automatique promise.
- Tablatures colorées par souffle et technique, signes de bends, accords condensés, croches `ᵉ`, notes pointées `¹˙`, silences `𝄽` et liaisons `‿` avec consigne de ne pas réattaquer. Les durées fractionnaires `x0.5` et `x1.5` sont conservées dans l’éditeur.
- Métronome Web Audio compact dans le bandeau persistant, accessible sur tous les écrans, avec tempo global sauvegardé.
- Grille de blues colorée en 3 lignes × 4 colonnes, avec variante Quick IV.
- Lexique de 87 termes : 27 termes harmonica, 33 termes de musique générale, 2 termes d’accords et 25 termes d’ornements, textures et répertoire, avec recherche insensible aux accents et aux alias. La catégorie Accords se limite à Majeur et Mineur, explique la fondamentale comme la note de départ et utilise des exemples en demi-tons sans fiches détaillées par accord. La mesure et la barre de mesure ont désormais des définitions distinctes.
- Définition V2 de la blue note corrigée : 2 aspiré bendé de deux demi-tons du Sol vers Fa, sans modifier la V1.
- Définitions intégrées dans les exercices : les termes reconnus dans les titres, consignes et tablatures sont soulignés et affichent leur définition sur place, sans changer de page.
- Accords du blues, positions et table des tonalités. Le Ré mineur naturel des trous 4 à 6 est explicitement présenté comme substitut du V, et non comme un Ré majeur.
- Clavier de référence 10×8 dans Notes & bends, avec les notes naturelles et les 12 bends standard, transposable dans 12 tonalités.
- Accordeur et entraîneur de bends avec micro, fréquence détectée, note cible et écart en cents.
- Manifeste et service worker pour l’installation et le fonctionnement hors ligne après la première visite.
- Maintien de l’écran allumé dans la V2 avec l’API Screen Wake Lock, réactivation au retour sur l’onglet, indicateur de disponibilité et réglage persistant dans Réglages.

## Méthodes *Harmonica For Dummies* et *Teach Yourself Blues Harmonica*

Les PDF fournis de Winslow Yerxa (*Harmonica For Dummies*, 2e édition) et Peter Gelling (*Teach Yourself Blues Harmonica — 10 Easy Lessons*) ont servi de références pédagogiques. La V2 ajoute 14 exercices originaux et simplifiés : quatre repères de lecture, registres et phrasé intégrés aux thèmes du programme, puis dix leçons de blues dans l’onglet Peter Gelling, couvrant notamment le cross harp, les croches, les triolets, le shuffle, les bends, les gammes, la 3e position et le 12/8.

Trois arrangements simplifiés de mélodies traditionnelles du domaine public complètent les fiches : *Good Night, Ladies*, *Michael, Row the Boat Ashore* et *Twinkle, Twinkle, Little Star*. Ils ne contiennent pas de paroles et ne sont pas présentés comme des transcriptions intégrales des livres. Les exercices, consignes et tablatures de cette mise à jour sont des créations pédagogiques originales qui s’inspirent des notions des méthodes sans recopier leurs leçons, riffs ou solos.

Les divergences des sources sont signalées plutôt que reproduites : pas de bend standard sur le 5 aspiré en Richter, Ré aux trous 1, 4 et 8 aspirés en 3e position, *Good Night, Ladies* rétablie en 4/4 d’après la partition ancienne, et *House of the Rising Sun* adaptée en ré mineur, 6/8 et 3e position sans reprendre l’arrangement des Animals.

## Référence à *Blues Harmonica For Dummies*

Les dix compléments sont des créations originales associées aux intitulés publics des chapitres : lecture de tablature, création de lick, registres, positions, blues mineur, chromatique et formes alternatives. Ils sont répartis dans les thèmes correspondants du programme et ne reproduisent ni les exercices ni les tablatures du livre.

Sources publiques consultées : [sommaire de l’édition](https://www.prestomusic.com/books/products/8716145--blues-harmonica-for-dummies), [centre de ressources audio officiel](https://www.dummies.com/book-companion/blues-harmonica-for-dummies-resource-center-267793/) et [notice Archive.org](https://archive.org/details/bluesharmonicafo0000yerx/bluesharmonicafo0000yerx). Archive.org signale le livre comme `Access-restricted-item`. Les métadonnées et les noms des 93 pistes publiques ne donnent pas les titres des chansons. Les fiches exactes du livre nécessitent donc une liste de titres ou des pages fournies par l’utilisateur ; les deux comptines ajoutées sont traditionnelles et ne sont pas présentées comme des transcriptions du livre.

## Partition fournie pour *Blowin’ in the Wind*

La page fournie par l’utilisateur sert de base à la correction V2 de `s9`. Les 24 mesures sont regroupées en six tablatures de quatre mesures, avec quatre temps par mesure et le tempo de référence ♩ = 140. Les liaisons 7→8, 15→16 et 23→24 sont conservées avec le symbole `‿` afin d’éviter une fausse réattaque. La fiche affiche aussi une partition SVG générée depuis ces mêmes données, avec les hauteurs, durées, accords et arcs de liaison. L’image de la page n’est pas republiée dans le dépôt et `public/index.html` reste strictement inchangé.

## Audit des partitions libres

Les 18 fiches ont été examinées. Onze ont maintenant une partition : `s9`, déjà établie à partir du document fourni, et les dix adaptations ci-dessous. Ces adaptations sont des créations simplifiées pour l’harmonica, pas des reproductions des gravures ou des arrangements modernes. Les durées sont simplifiées lorsque la source ne fournit pas un rythme directement exploitable ; les tests vérifient chaque mesure, chaque note et l’alignement avec la tablature.

| Fiche | Source contrôlée | Licence et limite |
| --- | --- | --- |
| `s2` *Ode à la joie* | [Mutopia, Beethoven](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=528) | Domaine public ; thème en do majeur. |
| `s3` *When the Saints Go Marching In* | [Timeless Truths](https://library.timelesstruths.org/music/When_the_Saints_Go_Marching_In/) | Mélodie afro-américaine marquée domaine public ; silences simplifiés. |
| `s4` *Oh! Susanna* | [Partition originale de 1848](https://archive.org/details/OhSusannaOriginal1848SheetMusic) | Public Domain Mark 1.0 ; incipit corrigé en `C D E G`. |
| `s8` *Amazing Grace* | [New Britain, Timeless Truths](https://library.timelesstruths.org/library/music/A/Amazing_Grace/Amazing_Grace.pdf) | Domaine public ; 3/4 avec anacrus et La grave par bend du 3 aspiré. |
| `s10` *House of the Rising Sun* | [Library of Congress](https://www.loc.gov/item/afc9999005.20269) | Mélodie traditionnelle seulement ; nouvelle adaptation en ré mineur, 6/8 et 3e position, sans l’arrangement des Animals. |
| `s14` *Frère Jacques* | [Gravure de Blahedo](https://commons.wikimedia.org/wiki/File:Fr%C3%A8re_Jacques.png) | Mélodie du domaine public ; adaptation attribuée et partagée sous [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/). |
| `s15` *Mary Had a Little Lamb* | [Library of Congress, 1894](https://www.loc.gov/item/2016766456/) | Collection en domaine public ; huit mesures en 4/4. |
| `s16` *Good Night, Ladies* | [Partition domaine public](https://commons.wikimedia.org/wiki/File:38_Good-Night,_Ladies.png) et [incipit Hymnary](https://hymnary.org/tune/good_night_ladies) | Domaine public ; mètre corrigé en 4/4, incipit `31513 12231 44431`. |
| `s17` *Michael, Row the Boat Ashore* | [Free-scores](https://www.free-scores.com/sheetmusic?p=aWFD72SXLU) | Notice domaine public ; anacrus et mesure finale contrôlés. |
| `s18` *Twinkle, Twinkle, Little Star* | [Partition et source LilyPond](https://commons.wikimedia.org/wiki/File:Twinkle_Twinkle_Sheet_Music.png) | Domaine public dédié par l’auteur de la gravure ; forme 1–2–1 sur douze mesures. |

Restent sans nouvelle partition : `s1` *Mannish Boy*, `s6` *Kansas City*, `s11` *Dueling Banjos*, `s12` *Le Lion est mort ce soir* et `s13` *Ain’t No Sunshine*, dont les compositions ou arrangements sont protégés. `s5` et `s7` sont des riffs pédagogiques originaux sans partition externe à importer. `s9` reste protégée, mais sa partition existante provient exclusivement du document fourni par l’utilisateur ; aucune transcription web supplémentaire n’a été faite.

## Développement

```bash
npm ci
npm run dev
npm test
npm run build
```

Le script `predev`, `pretest` et `prebuild` génère `src/data/legacy.json` depuis `../public/index.html`. Ce fichier généré ne doit pas être commité.

`npm test` inclut un audit qui rend chaque exercice et chaque chanson, valide les identifiants, les notes, les bends, les sources, les liens, les corrections musicales et les définitions du lexique. Des tests dédiés vérifient aussi la répartition des compléments, les 48 questions de positions, les 24 questions et altérations des accords, les 24 mesures et les trois liaisons de `s9`, le rendu SVG de sa partition, les 2 définitions simplifiées Majeur/Mineur, les grilles standard et Quick IV, les solutions de notes et bends, la correction en fréquence du défi micro, les 80 cases vides de l’exercice, le clavier de référence rempli et l’existence d’une solution pour chaque phrase dans les 12 tonalités. La suite `scoreContent.test.tsx` contrôle aussi les dix nouvelles partitions, leurs mètres, anacrouses, sources, licences et l’alignement exact avec les tablatures ; `scoreView.test.tsx` vérifie le rendu compact à deux mesures, l’absence de largeur minimale, les croches, les silences et les liaisons entre systèmes.

## Déploiement GitHub Pages

Depuis la racine du dépôt :

```bash
npm --prefix v2 ci
npm --prefix v2 test
npm --prefix v2 run build
node scripts/build-pages.mjs
node scripts/smoke-pages.mjs
```

Le dossier `.pages` contient la copie strictement identique de `public`, puis le build V2 dans `.pages/v2`. Le workflow Pages publie ce dossier.

## Sauvegarde multi-appareils

La V2 ne contient aucun jeton GitHub et ne demande aucun compte. Pour transférer les données, exporter le JSON, le conserver dans un dépôt GitHub privé via le site GitHub, puis le télécharger et l’importer sur l’autre appareil. Éviter les modifications simultanées sur deux appareils.
