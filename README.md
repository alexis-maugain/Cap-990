# Cap 990

Application mobile (iOS et Android) de préparation au TOEIC Listening & Reading. React Native, Expo SDK 58, TypeScript.

## Lancer sur votre téléphone

1. Installer Node 22, puis **Expo Go** sur le téléphone (App Store ou Play Store).
2. Dans ce dossier : `npm install`, puis `npx expo start`.
3. Scanner le QR code affiché.

`npm test` lance les tests, `npm run typecheck` vérifie les types, `npm run preview` fabrique l'aperçu navigateur.

Pour une vraie application installable : `npx eas-cli build --profile preview` (compte Expo requis ; compte Apple Developer pour iOS).
L'identifiant `fr.cap990.app` dans `app.json` est à remplacer par le vôtre avant publication.

Sur ordinateur : `npx expo start --web`. Au-delà de 900 pixels de large, la navigation passe sur le côté et les écrans se lisent en deux colonnes.

Le fichier d'aperçu s'ouvre d'un double-clic, mais YouTube peut y refuser la lecture intégrée : passez par `npx expo start --web` pour les vidéos.

## Les cinq onglets

| Onglet | Contenu |
|---|---|
| Accueil | Ce qu'il faut faire maintenant, points, évolution de Nilo, série, objectifs du jour, score estimé |
| Bases | 48 notions (A1 à B1), trois niveaux par leçon, révisions espacées |
| TOEIC | Entraînement corrigé d'un côté, examens chronométrés sans aide de l'autre |
| Pause | 34 vidéos YouTube sur 24 thèmes, quiz de 12 questions à la fin |
| Progrès | Seuils TOEIC, maîtrise, erreurs récurrentes transformées en objectifs, historique |

## Activer comptes, synchronisation et coach IA

Sans cette étape, l'app fonctionne entièrement et enregistre tout sur l'appareil.

1. Créer un projet Supabase (région européenne conseillée).
2. Exécuter les fichiers de `supabase/migrations` dans l'ordre (éditeur SQL du projet, ou `npx supabase db push`). Suffisant pour les comptes ; `npx supabase functions deploy` ne sert qu'au coach IA et au générateur.
3. `npx supabase secrets set ANTHROPIC_API_KEY=… ADMIN_KEY=…`
4. Copier `.env.example` en `.env` avec l'URL et la clé **publique** du projet.

Nouvelles questions de Part 5 : `curl -X POST $URL/functions/v1/generate-items -H "x-admin-key: …" -d '{"skill":"verb","n":10}'`. Chaque question est résolue à l'aveugle par un second passage ; seules celles qui ont une réponse unique sont publiées. Elles enrichissent l'entraînement, pas l'examen blanc. Une relecture humaine reste conseillée.

## Architecture

| Dossier | Rôle |
|---|---|
| `src/content` | 200 questions originales (un examen complet), fiches, mélange stable des réponses |
| `src/content/basics` | Leçons : règle, exemples, exercices, mots |
| `src/content/videos` | Vidéos, thèmes, mots et quiz |
| `src/content/evolutions.ts` | Évolutions, robes et accessoires de Nilo |
| `src/engine` | Logique pure et testée : `score`, `srs` (répétition espacée), `coach`, `endurance`, `game` (succès, défis), `points`, `learn` (leçons, révisions, suggestions), `migrate` |
| `src/services` | Audio, rappels, synchronisation, fusion entre appareils |
| `src/store.ts` | État de l'utilisateur, sauvegardé après chaque réponse |
| `src/screens`, `src/ui` | Écrans, composants, Nilo et les illustrations de Part 1 |
| `supabase` | Base de données, règles d'accès, coach IA, générateur, suppression de compte |

**Parcours** : accueil → diagnostic (19 questions) → séance du jour → bilan → fiches. Chaque semaine : examen blanc → rapport → programme suivant.

**Modèle de données** : `Attempt` (une réponse : question, compétence, temps, cause d'erreur, minute de séance), `CardState` (stabilité, échéance, rappels réussis), `SessionLog`, `ExamResult`, `Plan`, `Practice` (une réponse dans les bases ou un quiz vidéo), `lessons` et `videos` (meilleur score). Le score estimé, les compétences et la maîtrise sont recalculés à partir de ces données. Les points Nilo, eux, sont enregistrés : ils ne baissent jamais.

**Points Nilo** : départ à 500, une évolution tous les 50 points. Le barème est dans `src/engine/points.ts`. Ils n'ont aucun rapport avec le score TOEIC estimé.

## Comment le score est estimé

Réussite par partie, pondérée par la récence (demi-vie 21 jours) ; une question déjà vue pèse trois fois moins. Le total passe par une table de conversion **approchée** (`src/engine/score.ts`), car ETS ne publie pas de table fixe. Elle n'a pas été calibrée sur de vrais résultats : comparez-la à un score officiel dès que vous en avez un, et ajustez-la.

## Ajouter des questions

Ajouter une entrée dans `src/content/*.ts` (la bonne réponse en premier, le mélange est automatique), puis `npm test` : le test signale les réponses en double, les explications manquantes et les bonnes réponses trop reconnaissables. L'examen blanc exige exactement 200 questions embarquées ; pour un deuxième examen, créer un second jeu et le proposer dans `Exam.tsx`.

## Ajouter une leçon, une vidéo, une évolution

- **Leçon** : une entrée dans un fichier de `src/content/basics`. Elle apparaît seule dans l'onglet Bases.
- **Vidéo** : une entrée dans `src/content/videos` avec l'identifiant YouTube, la durée en secondes, au moins 5 mots et 8 questions écrites d'après la transcription. Quatre questions de vocabulaire s'ajoutent automatiquement. Vérifier que la chaîne autorise la lecture intégrée.
- **Thème** : une ligne dans `THEMES` et dans le type `Theme`.
- **Évolution** : une ligne à la fin de `EVOLUTIONS`. Au-delà de la dernière, Nilo change de robe et gagne des étoiles.

Puis `npm test` : identifiants en double, corrections manquantes, quiz trop courts et thèmes vides sont signalés.

## Limites connues

- Vidéos : il faut une connexion. Une vidéo retirée par sa chaîne ne se lira plus, mais ses questions resteront.

- Voix : un enregistrement par réplique, dans `public/voix`, fabriqué sur ordinateur avec Kokoro (modèle libre, licence Apache 2.0). Rien à installer sur le téléphone. Il n'a ni accent canadien ni australien : des voix américaines et britanniques les remplacent. La voix de l'appareil ne sert que de secours. Après avoir changé un texte lu à voix haute : `npm install --no-save kokoro-js`, puis `npm run voix` (ffmpeg requis).
- Site en ligne : `npm run preview`, puis copier `cap990-apercu.html` (renommé `index.html`) et le dossier `public/voix` (renommé `voix`) sur la branche `gh-pages`.
- L'audio s'interrompt si l'écran est verrouillé.
- Part 1 : illustrations, pas de photographies.
- Un seul examen complet : repassé, il surestime le niveau (le rapport le signale).
- Cap 990 est indépendant. TOEIC est une marque déposée d'ETS, qui n'a ni produit ni approuvé ce contenu.
