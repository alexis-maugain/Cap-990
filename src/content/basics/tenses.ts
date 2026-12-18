import type { Ex, Notion } from '../../types';
import { gap, grammar, q, shuffle, vf } from './build';

export const TENSES: Notion[] = [
  grammar({ id: 'present-simple', cat: 'conjugaison', cefr: 'A1', title: 'Le présent simple', goal: 'Parler d’habitudes et de vérités générales', rule: 'Base verbale, avec un -s à la 3e personne : I work, she works.',
    points: ['Habitudes : always, usually, often, every day.', 'Négation et question avec do / does.', '-es après s, x, ch, sh, o : he watches, she goes ; study → studies.'], table: [['Sujet', 'Affirmation', 'Négation'], ['I / you / we / they', 'work', 'don’t work'], ['he / she / it', 'works', 'doesn’t work']], trap: 'Un seul -s : She doesn’t work (jamais « doesn’t works »).', skills: ['verb'],
    examples: [['She [works] in a bank.', 'Elle travaille dans une banque.'], ['We [live] near the station.', 'Nous habitons près de la gare.'], ['He [doesn’t] drink coffee.', 'Il ne boit pas de café.'], ['The store [opens] at ten.', 'Le magasin ouvre à dix heures.'], ['My boss [rarely] answers the phone.', 'Mon patron répond rarement au téléphone.'], ['This machine [produces] fifty parts per hour.', 'Cette machine produit cinquante pièces par heure.']],
    ex: [
      q(1, 'My sister ___ English.', ['teaches', 'teach', 'teachs', 'teaching'], 'she + verbe en -ch : teaches.', ['Il manque la marque de la 3e personne.', 'Après -ch on écrit -es.', 'teaching ne s’emploie pas sans be.']),
      q(1, 'They ___ football every Saturday.', ['play', 'plays', 'playing', 'are play'], 'they + base verbale.', ['Le -s va avec he, she, it.', 'La forme en -ing demande be.', 'On ne mélange pas be et la base verbale.']),
      vf(1, '« She don’t like tea » est correct.', false, 'Avec she, il faut doesn’t : She doesn’t like tea.'),
      q(2, 'He ___ to work by train.', ['goes', 'go', 'gos', 'going'], 'go → goes à la 3e personne.', ['Il manque la marque de la 3e personne.', 'go prend -es.', 'going demande be.']),
      gap(2, 'Water ___ at 100 degrees. (boil)', 'boils', 'boil au présent simple', 'Vérité générale, sujet singulier : boils.'),
      q(3, 'The company ___ its accounts every quarter.', ['reviews', 'is reviewing', 'review', 'reviewed'], 'every quarter : habitude, donc présent simple ; company est singulier.', ['Le présent continu décrit une action en cours.', 'Il manque le -s.', 'every quarter décrit une habitude actuelle.']),
      gap(3, 'The manager ___ not usually work on Fridays.', 'does', 'auxiliaire', 'manager = 3e personne : does not work.'),
    ] }),
  grammar({ id: 'present-continu', cat: 'conjugaison', cefr: 'A1', title: 'Le présent continu', goal: 'Dire ce qui se passe en ce moment', rule: 'am / is / are + verbe en -ing : action en cours, ou déjà prévue.',
    points: ['Indices : now, right now, at the moment, currently, today.', 'Futur prévu : I’m meeting her tomorrow.', 'Orthographe : make → making, run → running, study → studying.'], trap: 'know, want, need, like, believe ne se mettent presque jamais en -ing.', skills: ['verb', 'photo'],
    examples: [['I am [reading] a book.', 'Je suis en train de lire un livre.'], ['They are [waiting] for the bus.', 'Ils attendent le bus.'], ['She is [talking] to a customer.', 'Elle parle avec un client.'], ['We are [looking] for a new office.', 'Nous cherchons un nouveau bureau.'], ['The technicians are [installing] the new system.', 'Les techniciens installent le nouveau système.'], ['I am [meeting] the client at noon.', 'Je rencontre le client à midi.']],
    ex: [
      q(1, 'Listen! Someone ___ at the door.', ['is knocking', 'knocks', 'knock', 'are knocking'], 'Action en cours, someone est singulier : is knocking.', ['Le présent simple exprime une habitude.', 'Il manque la conjugaison.', 'someone demande is.']),
      q(1, 'Quelle est la forme en -ing de « write » ?', ['writing', 'writeing', 'writting', 'writeng'], 'Le -e final disparaît : writing.', ['Le -e final tombe.', 'Un seul t.', 'La terminaison est -ing.']),
      q(2, 'I ___ your email right now.', ['am reading', 'read', 'reads', 'reading'], 'right now : action en cours.', ['Le présent simple exprime une habitude.', 'Le -s va avec he, she, it.', 'Il manque am.']),
      q(2, 'She ___ the answer.', ['knows', 'is knowing', 'know', 'are knowing'], 'know ne se met pas en -ing.', ['know est un verbe d’état.', 'Il manque le -s.', 'know est un verbe d’état, et she demande is.']),
      gap(2, 'The children are ___ in the pool. (swim)', 'swimming', 'swim en -ing', 'swim double le m : swimming.'),
      q(3, 'We usually meet on Mondays, but this week we ___ on Tuesday.', ['are meeting', 'meet', 'meets', 'met'], 'Exception prévue cette semaine : présent continu.', ['Le présent simple décrit l’habitude, pas l’exception.', 'Le -s va avec he, she, it.', 'La réunion est prévue, pas passée.']),
      gap(3, 'Sales ___ currently increasing in Asia.', 'are', 'verbe be', 'sales est pluriel : are increasing.'),
    ] }),
  grammar({ id: 'preterit', cat: 'conjugaison', cefr: 'A2', title: 'Le prétérit', goal: 'Raconter ce qui est terminé', rule: 'Verbe + -ed, ou forme irrégulière : action finie, à un moment passé.',
    points: ['Indices : yesterday, last week, in 2019, two days ago.', 'Négation : didn’t + base verbale. Question : Did + sujet + base verbale ?', 'be : I was, you were.'], trap: 'Après did, le verbe revient à sa base : Did you see…? (pas « saw »).', skills: ['verb'],
    examples: [['I [called] him yesterday.', 'Je l’ai appelé hier.'], ['We [visited] London last year.', 'Nous avons visité Londres l’an dernier.'], ['She [didn’t] answer my question.', 'Elle n’a pas répondu à ma question.'], ['The meeting [ended] an hour ago.', 'La réunion s’est terminée il y a une heure.'], ['They [were] very happy with the result.', 'Ils étaient très contents du résultat.'], ['He [left] the company in 2019.', 'Il a quitté l’entreprise en 2019.']],
    ex: [
      q(1, 'We ___ a film last night.', ['watched', 'watch', 'watching', 'have watched'], 'last night : moment fini, donc prétérit.', ['Le présent ne va pas avec last night.', 'Il manque be, et le moment est fini.', 'Le present perfect refuse une date passée précise.']),
      q(1, 'I ___ at home yesterday.', ['was', 'were', 'am', 'be'], 'I + be au passé : was.', ['were va avec you, we, they.', 'am est un présent.', 'be doit être conjugué.']),
      q(2, 'She didn’t ___ the bus.', ['take', 'took', 'taken', 'takes'], 'Après didn’t, base verbale.', ['didn’t porte déjà le passé.', 'taken est un participe passé.', 'Pas de -s après did.']),
      q(2, 'When ___ the package arrive?', ['did', 'was', 'does it', 'has'], 'Question au prétérit : did + sujet + base verbale.', ['was ne se combine pas avec arrive.', 'Le sujet serait répété.', 'has demanderait arrived.']),
      gap(2, 'He ___ his keys on Monday. (lose)', 'lost', 'lose au prétérit', 'lose → lost → lost.'),
      q(3, 'The company ___ its first store in 1985.', ['opened', 'has opened', 'opens', 'was opened'], '1985 est une date passée : prétérit actif.', ['Le present perfect refuse une date passée précise.', 'Le présent ne va pas avec 1985.', 'L’entreprise fait l’action : pas de passif.']),
      gap(3, 'The technicians ___ not find the problem last week.', 'did|could', 'auxiliaire', 'last week, négation : did not find.'),
    ] }),
  grammar({ id: 'futur', cat: 'conjugaison', cefr: 'A2', title: 'Will et going to', goal: 'Parler de l’avenir', rule: 'will : décision immédiate, promesse, prévision. be going to : projet déjà décidé, ou signe visible.',
    points: ['will + base verbale, identique pour tous les sujets ; négation won’t.', 'Après when, as soon as, before, until : présent, jamais will.', 'Le présent simple s’emploie pour les horaires : The train leaves at 6.'], trap: '« When you will arrive » est faux : When you arrive, call me.', skills: ['verb'],
    examples: [['I [will] help you.', 'Je vais t’aider.'], ['She is [going] to buy a car.', 'Elle va acheter une voiture.'], ['The prices [will] increase next month.', 'Les prix augmenteront le mois prochain.'], ['We are [going] to hire two people.', 'Nous allons embaucher deux personnes.'], ['Call me when you [arrive] at the hotel.', 'Appelez-moi quand vous arriverez à l’hôtel.'], ['The new manager [won’t] start before June.', 'Le nouveau responsable ne commencera pas avant juin.']],
    ex: [
      q(1, 'Don’t worry, I ___ you.', ['will help', 'will helping', 'will to help', 'helps'], 'will + base verbale.', ['Pas de -ing juste après will.', 'Pas de to après will.', 'Le -s va avec he, she, it.']),
      q(1, 'Look at those clouds! It ___ rain.', ['is going to', 'will to', 'goes to', 'is go to'], 'Un signe visible : going to.', ['Pas de to après will.', 'Il faut la forme be going to.', 'Il manque -ing.']),
      q(2, 'I’ll call you when I ___ home.', ['get', 'will get', 'got', 'am get'], 'Après when, présent pour parler du futur.', ['Pas de will après when.', 'got est un passé.', 'On ne combine pas am et get.']),
      q(2, 'They ___ accept this offer. It is too low.', ['won’t', 'will', 'willn’t', 'don’t will'], 'Négation de will : won’t.', ['Le sens demande une négation.', 'Cette forme n’existe pas.', 'will n’a pas besoin de do.']),
      gap(2, 'We are going ___ move to a bigger office.', 'to', 'un petit mot', 'be going to + base verbale.'),
      q(3, 'As soon as the client ___, we will send the goods.', ['pays', 'will pay', 'would pay', 'paid'], 'Après as soon as : présent.', ['Pas de will après as soon as.', 'Pas de would ici.', 'Le paiement est à venir.']),
      gap(3, 'The train to Boston ___ at 6:15 every morning. (leave)', 'leaves', 'leave au présent', 'Horaire fixe : présent simple, 3e personne.'),
    ] }),
  grammar({ id: 'present-perfect', cat: 'conjugaison', cefr: 'B1', title: 'Le present perfect', goal: 'Relier le passé au présent', rule: 'have / has + participe passé : le résultat ou la durée compte encore maintenant.',
    points: ['Indices : already, yet, just, ever, never, since, for, so far.', 'since 2020 (point de départ), for three years (durée).', 'Jamais avec une date finie : yesterday, in 2015, last week.'], trap: '« J’habite ici depuis 5 ans » = I have lived here for five years (pas « I live »).', skills: ['verb'],
    examples: [['I have [seen] this film.', 'J’ai vu ce film.'], ['She has [never] been to Asia.', 'Elle n’est jamais allée en Asie.'], ['We have [worked] together for ten years.', 'Nous travaillons ensemble depuis dix ans.'], ['Have you [finished] the report yet?', 'Avez-vous déjà terminé le rapport ?'], ['Prices have [risen] since January.', 'Les prix ont augmenté depuis janvier.'], ['The committee has [already] approved the budget.', 'Le comité a déjà approuvé le budget.']],
    ex: [
      q(1, 'I ___ my keys. I can’t find them.', ['have lost', 'has lost', 'have lose', 'losing'], 'Résultat présent : have + participe passé.', ['has va avec he, she, it.', 'Il faut le participe : lost.', 'Il manque l’auxiliaire.']),
      q(1, 'He ___ to New York twice.', ['has been', 'have been', 'has be', 'is been'], 'Expérience : has been.', ['he demande has.', 'Il faut le participe : been.', 'L’auxiliaire est have.']),
      q(2, 'They have lived here ___ 2015.', ['since', 'for', 'during', 'from'], 'Point de départ : since.', ['for est suivi d’une durée.', 'during est suivi d’un nom de période.', 'Avec le present perfect, on emploie since.']),
      q(2, 'She ___ the email yesterday.', ['sent', 'has sent', 'have sent', 'sends'], 'yesterday : moment fini, donc prétérit.', ['Le present perfect refuse yesterday.', 'she demanderait has, et yesterday refuse ce temps.', 'Le présent ne va pas avec yesterday.']),
      gap(2, 'I have known her ___ six years.', 'for', 'préposition', 'Une durée : for.'),
      q(3, 'So far this year, we ___ over 200 orders.', ['have received', 'received', 'receive', 'had received'], 'so far : période non terminée, present perfect.', ['L’année n’est pas finie.', 'Le total demande have + participe.', 'had received se rapporte à un autre moment passé.']),
      gap(3, 'The delivery has not arrived ___.', 'yet', 'encore', 'Dans une négation, yet se place à la fin.'),
    ] }),
  grammar({ id: 'mix-temps', cat: 'conjugaison', cefr: 'B1', title: 'Choisir le bon temps', goal: 'Repérer l’indice qui donne le temps', rule: 'Cherchez d’abord le mot de temps : every day, now, yesterday, since, by the time.',
    points: ['every day → présent simple ; now → présent continu ; ago → prétérit.', 'since, so far → present perfect ; tomorrow → futur.', 'By the time + passé → had + participe passé.'], trap: 'En Part 5, l’indice de temps est presque toujours dans la phrase : lisez-la jusqu’au bout.', skills: ['verb'],
    examples: [['He usually [takes] the bus.', 'Il prend d’habitude le bus.'], ['She is [working] from home now.', 'Elle travaille chez elle en ce moment.'], ['We [met] them two years ago.', 'Nous les avons rencontrés il y a deux ans.'], ['I have [had] this car since May.', 'J’ai cette voiture depuis mai.'], ['By the time we arrived, the film [had] started.', 'Quand nous sommes arrivés, le film avait commencé.'], ['They [were] having lunch when I called.', 'Ils déjeunaient quand j’ai appelé.']],
    ex: [
      q(1, 'She ___ to the gym every Tuesday.', ['goes', 'is going', 'went', 'has gone'], 'every Tuesday : habitude.', ['Le continu décrit l’instant présent.', 'went raconte un passé fini.', 'has gone parle d’un résultat présent.']),
      q(1, 'He ___ this house ten years ago.', ['bought', 'buys', 'has bought', 'is buying'], 'ago : prétérit.', ['ago situe dans le passé.', 'Le present perfect refuse ago.', 'ago situe dans le passé.']),
      q(2, 'I ___ dinner when the phone rang.', ['was cooking', 'am cooking', 'have cooked', 'cook'], 'Action en cours dans le passé, interrompue.', ['rang est un passé.', 'Le present perfect ne décrit pas une action interrompue.', 'rang est un passé.']),
      q(2, 'Since last summer, the team ___ a lot.', ['has grown', 'grew', 'grows', 'is growing'], 'since : present perfect.', ['Le prétérit ne va pas avec since ici.', 'Le présent simple ne couvre pas la période.', 'Le continu ne couvre pas la période depuis l’été.']),
      gap(2, 'Tomorrow we ___ visit the new factory.', 'will', 'futur', 'tomorrow : will + base verbale.'),
      q(3, 'By the time the police came, the thief ___.', ['had left', 'has left', 'leaves', 'will leave'], 'Action terminée avant une autre action passée : past perfect.', ['Le present perfect ne va pas avec came.', 'came est un passé.', 'came est un passé.']),
      gap(3, 'The shop ___ been closed since Monday.', 'has', 'auxiliaire', 'since : has been closed.'),
    ] }),
];

/** Verbes irréguliers : [base, prétérit, participe, français]. Ajoutez une ligne à la fin, les exercices suivent. */
export const VERBS: [string, string, string, string][] = [
  ['go', 'went', 'gone', 'aller'], ['have', 'had', 'had', 'avoir'], ['do', 'did', 'done', 'faire'], ['see', 'saw', 'seen', 'voir'], ['take', 'took', 'taken', 'prendre'], ['come', 'came', 'come', 'venir'], ['give', 'gave', 'given', 'donner'], ['make', 'made', 'made', 'fabriquer'],
  ['buy', 'bought', 'bought', 'acheter'], ['bring', 'brought', 'brought', 'apporter'], ['think', 'thought', 'thought', 'penser'], ['write', 'wrote', 'written', 'écrire'], ['speak', 'spoke', 'spoken', 'parler'], ['send', 'sent', 'sent', 'envoyer'], ['meet', 'met', 'met', 'rencontrer'], ['leave', 'left', 'left', 'quitter, partir'],
  ['choose', 'chose', 'chosen', 'choisir'], ['rise', 'rose', 'risen', 'augmenter, se lever'], ['grow', 'grew', 'grown', 'grandir, croître'], ['hold', 'held', 'held', 'tenir'], ['sell', 'sold', 'sold', 'vendre'], ['begin', 'began', 'begun', 'commencer'], ['drive', 'drove', 'driven', 'conduire'], ['understand', 'understood', 'understood', 'comprendre'],
];
const ed = (b: string) => (/e$/.test(b) ? b + 'd' : b + 'ed');
const verbEx: Ex[] = VERBS.flatMap(([b, p, pp, fr], i): Ex[] => {
  const lvl = (Math.floor(i / 8) + 1) as 1 | 2 | 3, why = `${b} → ${p} → ${pp} (${fr}).`, id = `irreguliers-${b}`;
  const o2 = VERBS[(i + 5) % VERBS.length][1], o3 = VERBS[(i + 11) % VERBS.length][1], ch = [p, ed(b), o2, o3], o = shuffle(4, id);
  const wr = ['', `${b} est irrégulier : pas de -ed.`, `« ${o2} » vient de « ${VERBS[(i + 5) % VERBS.length][0]} ».`, `« ${o3} » vient de « ${VERBS[(i + 11) % VERBS.length][0]} ».`];
  return [
    { id: id + '-a', topic: 'irreguliers', lvl, type: 'mcq', ask: 'Quel est le prétérit de ce verbe ?', text: `${b} (${fr})`, choices: o.map(k => ch[k]), answer: o.indexOf(0), wrong: o.map(k => wr[k]), why },
    { id: id + '-b', topic: 'irreguliers', lvl, type: 'gap', ask: 'Écrivez le participe passé', text: `${b} → ${p} → ___`, hint: fr, accept: [pp], why },
  ];
});
TENSES.splice(3, 0, {
  id: 'irreguliers', cat: 'conjugaison', cefr: 'A2', title: 'Les verbes irréguliers', goal: 'Connaître 24 verbes indispensables', rule: 'Trois formes à retenir ensemble : base, prétérit, participe passé (go, went, gone).', points: ['Le prétérit raconte : I went.', 'Le participe suit have ou be : I have gone.', 'Regroupez-les par son : bought, brought, thought.'], trap: 'Le participe seul ne suffit jamais : « I have seen », pas « I seen ».',
  table: [['Base', 'Prétérit', 'Participe', 'Sens'], ...VERBS.map(v => [...v])], examples: [['She went home early.', 'Elle est rentrée tôt.'], ['I have written to the client.', 'J’ai écrit au client.'], ['They sold the house.', 'Ils ont vendu la maison.']], words: [], ex: verbEx, skills: ['verb'],
});
