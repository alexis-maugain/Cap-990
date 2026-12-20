# Cap 990

App mobile de préparation au TOEIC Listening & Reading (objectif 990). React Native, Expo, TypeScript. Interface et explications en français, contenu d'examen en anglais. Voir README.md pour l'architecture et la mise en service.

## Commandes
- `npm install` puis `npx expo start` : lancer (Expo Go sur téléphone)
- `npm test` et `npm run typecheck` : à passer après chaque modification
- `npm run preview` : aperçu en un seul fichier HTML

## Règles
- Chaque fonctionnalité doit aider à gagner des points au TOEIC. Sinon, ne pas l'ajouter.
- `src/engine` reste pur (aucun import React Native) et testé.
- Questions (`src/content`) : la bonne réponse est TOUJOURS écrite en premier ; `build.ts` mélange. Une explication par mauvaise réponse, plus une astuce. Contenu original uniquement, jamais de question officielle.
- `CORE` contient exactement un examen de 200 questions. Un deuxième examen = un second jeu séparé, pas un ajout à `CORE`.
- Les scores sont des estimations : toujours le dire, jamais « officiel ».
- XP, points et évolution de Nilo : récompenser précision et maîtrise, jamais la vitesse ni le temps passé. Aucun message culpabilisant.
- Points Nilo : départ à 500, une évolution tous les 50 points, jamais de baisse. Barème dans `src/engine/points.ts`. Ne pas les confondre avec le score TOEIC estimé.
- Bases (`src/content/basics`) : trois niveaux par leçon, correction pour chaque mauvaise réponse. Vidéos (`src/content/videos`) : 10 à 20 questions écrites d'après la transcription, lecteur officiel YouTube, rien de copié.
- Un défi du jour ne doit pas changer en cours de journée : le choisir d'après les données de la veille.
- Audio : chaque réplique a son MP3 dans `public/voix`. Après avoir changé un texte lu à voix haute, lancer `npm run voix` ; un test vérifie qu'il n'en manque pas.
- Navigation : React Navigation (choix voulu, pas Expo Router). Couleurs et polices : `src/ui/kit.tsx`.
- Les clés secrètes vont dans les secrets Supabase, jamais dans `.env` (variables `EXPO_PUBLIC_` visibles dans l'app).
- Les données déjà enregistrées doivent rester lisibles : si le format de `src/store.ts` change, augmenter `version` et écrire une migration.

## État
Fait : 7 parties, coach local, fiches, examen blanc, endurance, gamification, rappels, parcours des bases, vidéos avec quiz, évolutions de Nilo, affichage ordinateur.
Base Supabase créée (comptes, sauvegarde). Jamais déployé : coach IA et générateur Part 5 (`supabase/functions`).
Vérifié dans un navigateur (téléphone, tablette, ordinateur). Jamais testé : sur un vrai téléphone, ni le lecteur vidéo natif (`src/ui/Video.tsx`).
Suite : essai sur téléphone, deuxième examen, calibrage du score.
