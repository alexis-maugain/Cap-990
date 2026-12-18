import type { Notion } from '../../types';
import { gap, listening, q, reading, vf } from './build';

const READ = 'Lisez d’abord la question, puis cherchez la réponse dans le texte. Elle est souvent dite avec d’autres mots.';
const HEAR = 'Écoutez une première fois pour le sujet, une deuxième fois pour le détail. Vous pouvez ralentir la voix.';

/** Deux exercices par niveau au minimum : 1 = repérer, 2 = reformuler, 3 = déduire. */
export const TEXTS: Notion[] = [
  reading({ id: 'l-presentation', cat: 'lecture', cefr: 'A1', title: 'Une présentation', goal: 'Comprendre qui est quelqu’un', rule: READ,
    text: 'My name is Laura and I am 28. I live in a small apartment in Dublin with my cat, Oscar. I am a nurse, and I work in a hospital near the river. I usually start work at seven in the morning, so I get up very early. I don’t have a car; I go to work by bike. On weekends, I visit my parents or I play tennis with my friend Kate.',
    ex: [
      q(1, 'What is Laura’s job?', ['She is a nurse.', 'She is a doctor.', 'She is a teacher.', 'She is a driver.'], '« I am a nurse ».', ['Elle travaille dans un hôpital, mais comme infirmière.', 'Le texte ne parle pas d’école.', 'Elle n’a même pas de voiture.']),
      vf(1, 'Laura lives in a big house.', false, 'Elle vit dans « a small apartment ».'),
      q(2, 'How does Laura go to work?', ['By bike', 'By car', 'By bus', 'On foot'], '« I go to work by bike ».', ['« I don’t have a car ».', 'Le bus n’est pas mentionné.', 'Elle prend son vélo.']),
      q(2, 'Who is Oscar?', ['Her pet', 'Her brother', 'Her friend', 'Her father'], 'Oscar est son chat : « my cat, Oscar ». Pet = animal de compagnie.', ['Aucun frère n’est mentionné.', 'Son amie s’appelle Kate.', 'Les parents ne sont pas nommés.']),
      q(3, 'Why does Laura get up early?', ['Because she starts work at seven', 'Because she plays tennis', 'Because she feeds her cat', 'Because she has no car'], '« I usually start work at seven in the morning, so I get up very early ».', ['Le tennis est une activité du week-end.', 'Le texte ne le dit pas.', 'Ce n’est pas la raison donnée.']),
      gap(3, 'Laura spends time with her family on ___.', 'weekends|weekend|the weekend|the weekends', 'à quel moment', '« On weekends, I visit my parents ».'),
    ] }),
  reading({ id: 'l-affiche', cat: 'lecture', cefr: 'A1', title: 'Une affiche de magasin', goal: 'Trouver horaires et conditions', rule: READ,
    text: 'GREEN CORNER SUPERMARKET\nOpening hours: Monday to Saturday, 8 a.m. to 9 p.m. Sunday, 10 a.m. to 4 p.m.\nThis week only: buy two bottles of orange juice, get one free!\nFree parking for customers (two hours maximum).\nPlease note: we will be closed on Monday, May 6, for a public holiday.',
    ex: [
      q(1, 'What time does the store open on Sunday?', ['At 10 a.m.', 'At 8 a.m.', 'At 4 p.m.', 'At 9 p.m.'], '« Sunday, 10 a.m. to 4 p.m. ».', ['C’est l’heure du lundi au samedi.', 'C’est l’heure de fermeture du dimanche.', 'C’est l’heure de fermeture en semaine.']),
      vf(1, 'The supermarket is open on May 6.', false, 'Le magasin sera fermé le lundi 6 mai, jour férié.'),
      q(2, 'What does a customer who buys two bottles of juice receive?', ['A third bottle', 'A parking ticket', 'A discount next week', 'A free lunch'], '« buy two, get one free ».', ['Le parking est gratuit pour tous les clients.', 'L’offre vaut cette semaine seulement.', 'Aucun repas n’est offert.']),
      q(2, 'How long can customers park for free?', ['For up to two hours', 'For one hour', 'All day', 'Until 9 p.m.'], '« two hours maximum ».', ['La limite est de deux heures.', 'Il y a une limite.', '9 p.m. est l’heure de fermeture.']),
      q(3, 'Why is the store closing on May 6?', ['For a national day off', 'For repairs', 'Because it is a Sunday', 'Because of a delivery'], 'A public holiday = un jour férié, a national day off.', ['Aucuns travaux ne sont mentionnés.', 'Le 6 mai est un lundi.', 'Aucune livraison n’est mentionnée.']),
      q(3, 'When does the special offer end?', ['At the end of the week', 'On May 6', 'On Monday', 'At the end of the month'], '« This week only ».', ['Le 6 mai concerne la fermeture.', 'Le lundi concerne la fermeture.', 'L’offre est limitée à la semaine.']),
    ] }),
  reading({ id: 'l-message', cat: 'lecture', cefr: 'A2', title: 'Un échange de messages', goal: 'Suivre une conversation écrite', rule: READ,
    text: 'TOM (9:12): Hi Emma! Are we still meeting at the café at noon?\nEMMA (9:15): I’m sorry, I have to stay at the office until one. A client is coming late.\nTOM (9:16): No problem. How about 1:30 then?\nEMMA (9:18): Perfect. But the café will be very busy at that time.\nTOM (9:20): You’re right. I’ll call and book a table.\nEMMA (9:21): Great, thanks! Can you bring the photos from the trip?\nTOM (9:22): Sure. They’re already in my bag.',
    ex: [
      q(1, 'What time will Tom and Emma meet?', ['At 1:30', 'At noon', 'At 9:22', 'At one'], 'Tom propose 1:30 et Emma répond « Perfect ».', ['C’était l’heure prévue au départ.', 'C’est l’heure d’un message.', 'C’est l’heure jusqu’à laquelle Emma reste au bureau.']),
      vf(1, 'Emma has to wait for a client.', true, '« A client is coming late ».'),
      q(2, 'What will Tom do next?', ['Reserve a table', 'Go to the office', 'Call a client', 'Print some photos'], '« I’ll call and book a table » : book = reserve.', ['C’est Emma qui est au bureau.', 'Le client est celui d’Emma.', 'Les photos sont déjà dans son sac.']),
      q(2, 'Why did they change the time?', ['Emma has to work later than planned.', 'The café opens late.', 'Tom missed his bus.', 'Tom lost the photos.'], 'Emma doit rester au bureau jusqu’à une heure.', ['Le café sera plein, pas fermé.', 'Aucun bus n’est mentionné.', 'Les photos sont dans son sac.']),
      q(3, 'At 9:20, what does Tom mean when he writes « You’re right »?', ['He agrees that the café will be full.', 'He thinks the time is wrong.', 'He prefers another café.', 'He wants to cancel.'], 'Emma vient de dire que le café sera très fréquenté.', ['L’heure est déjà acceptée.', 'Il appelle le même café.', 'Il réserve, donc il maintient le rendez-vous.']),
      gap(3, 'Tom will bring the ___ from the trip.', 'photos|pictures', 'images', '« Can you bring the photos from the trip? » « Sure. »'),
    ] }),
  reading({ id: 'l-email', cat: 'lecture', cefr: 'A2', title: 'Un e-mail de confirmation', goal: 'Repérer le but et les détails d’un e-mail', rule: READ,
    text: 'From: bookings@lakeviewhotel.example\nTo: Marc Dubois\nSubject: Your reservation\n\nDear Mr. Dubois,\n\nThank you for choosing the Lakeview Hotel. We are pleased to confirm your reservation for a double room from June 3 to June 6 (three nights). Breakfast is included and is served from 6:30 to 10:00.\n\nUnfortunately, our swimming pool will be closed in June for repairs. To apologize, we would like to offer you free access to the gym next door.\n\nCheck-in starts at 3 p.m. If you plan to arrive after 10 p.m., please call us so that we can leave your key at the night desk.\n\nBest regards,\nSofia Marin',
    ex: [
      q(1, 'How many nights will Mr. Dubois stay?', ['Three', 'Two', 'Six', 'Ten'], '« three nights », du 3 au 6 juin.', ['Comptez : 3, 4 et 5 juin au soir.', '6 est la date de départ.', '10 est une heure du petit déjeuner.']),
      vf(1, 'Breakfast costs extra.', false, '« Breakfast is included ».'),
      q(2, 'What problem does the email mention?', ['The pool cannot be used.', 'The hotel is full.', 'The gym is closed.', 'The room is too small.'], 'La piscine est fermée pour réparations.', ['La réservation est confirmée.', 'La salle de sport est offerte en compensation.', 'Rien n’est dit sur la taille.']),
      q(2, 'What will Mr. Dubois receive for free?', ['Entrance to a gym', 'An extra night', 'Dinner', 'A taxi'], '« free access to the gym next door ».', ['Aucune nuit n’est offerte.', 'Seul le petit déjeuner est inclus.', 'Aucun transport n’est mentionné.']),
      q(3, 'When should Mr. Dubois call the hotel?', ['If he arrives late at night', 'If he wants breakfast', 'If he arrives before 3 p.m.', 'If he needs a double room'], 'S’il arrive après 22 heures.', ['Le petit déjeuner est déjà inclus.', 'Ce cas n’est pas évoqué.', 'La chambre double est déjà réservée.']),
      q(3, 'What is the main purpose of the email?', ['To confirm a booking', 'To advertise a gym', 'To cancel a reservation', 'To ask for a payment'], '« We are pleased to confirm your reservation ».', ['C’est un détail du message.', 'Le séjour est maintenu.', 'Aucun paiement n’est demandé.']),
    ] }),
  reading({ id: 'l-note', cat: 'lecture', cefr: 'B1', title: 'Une note de service', goal: 'Comprendre un changement dans une entreprise', rule: READ,
    text: 'To: All staff\nFrom: Daniel Okafor, Facilities\nSubject: Office move\n\nAs you know, our department will move to the fourth floor on Friday, March 14. To make the move as smooth as possible, please pack your personal belongings in the boxes provided by Wednesday evening. Label each box with your name and your new desk number.\n\nThe IT team will disconnect computers on Thursday at 4 p.m. and reinstall them on Friday. For this reason, all employees should work from home on Friday. Laptops can be collected from the IT desk on Thursday morning.\n\nThe new floor has two additional meeting rooms and a larger kitchen. However, there are fewer parking spaces near the east entrance, so we encourage you to use public transportation.',
    ex: [
      q(1, 'When will the department move?', ['On Friday', 'On Wednesday', 'On Thursday', 'On Monday'], '« on Friday, March 14 ».', ['C’est la date limite pour les cartons.', 'C’est le jour où l’on débranche les ordinateurs.', 'Le lundi n’est pas mentionné.']),
      vf(1, 'Employees must write their name on each box.', true, '« Label each box with your name ».'),
      q(2, 'Why should employees work from home on Friday?', ['Their computers will not be available.', 'It is a public holiday.', 'The building will be sold.', 'There are no desks.'], 'Les ordinateurs sont débranchés jeudi et réinstallés vendredi.', ['Aucun jour férié n’est mentionné.', 'Il s’agit d’un changement d’étage.', 'Chacun aura un nouveau bureau numéroté.']),
      q(2, 'What can employees do on Thursday morning?', ['Pick up a laptop', 'Meet the new director', 'Choose a desk', 'Visit the fourth floor'], '« Laptops can be collected » : collect = pick up.', ['Aucun directeur n’est mentionné.', 'Les numéros sont déjà attribués.', 'Aucune visite n’est prévue.']),
      q(3, 'What is a disadvantage of the new location?', ['Limited parking', 'A smaller kitchen', 'No meeting rooms', 'Slow elevators'], '« fewer parking spaces ».', ['La cuisine est plus grande.', 'Il y a deux salles de plus.', 'Les ascenseurs ne sont pas mentionnés.']),
      q(3, 'The word « smooth » in the first paragraph is closest in meaning to:', ['easy', 'soft', 'fast', 'quiet'], 'a smooth move = un déménagement sans difficulté.', ['C’est le sens pour une surface.', 'La vitesse n’est pas l’idée principale.', 'Le bruit n’est pas en cause.']),
    ] }),
  reading({ id: 'l-article', cat: 'lecture', cefr: 'B1', title: 'Un court article', goal: 'Suivre les idées d’un article de presse', rule: READ,
    text: 'RIVERTON — Five years ago, baker Nadia Hassan sold bread from a small table at the Saturday market. Today, her company, Golden Crust, supplies more than forty restaurants and employs sixty people.\n\nHassan says the turning point came when a local chef tasted her olive bread and ordered fifty loaves for the next day. “I had to borrow my neighbor’s oven,” she remembers.\n\nThe company plans to open its first shop next spring, in the former post office on Mill Street. Although several supermarket chains have offered to sell her products, Hassan has refused so far. She prefers to grow slowly in order to protect the quality of her bread.',
    ex: [
      q(1, 'Where did Ms. Hassan first sell her bread?', ['At a market', 'In a supermarket', 'In a restaurant', 'In a post office'], '« at the Saturday market ».', ['Elle refuse les supermarchés.', 'Les restaurants sont ses clients actuels.', 'L’ancienne poste sera sa première boutique.']),
      vf(1, 'Golden Crust has sixty employees.', true, '« employs sixty people ».'),
      q(2, 'What helped the business to grow?', ['A large order from a chef', 'A loan from a bank', 'An article in a newspaper', 'A prize in a competition'], 'Un chef local a commandé cinquante pains.', ['Elle a emprunté un four, pas de l’argent.', 'L’article parle du succès, il ne l’a pas causé.', 'Aucun concours n’est mentionné.']),
      q(2, 'What will happen next spring?', ['A shop will open.', 'A chef will be hired.', 'Prices will go up.', 'A factory will close.'], '« plans to open its first shop next spring ».', ['Aucun recrutement de chef n’est annoncé.', 'Les prix ne sont pas mentionnés.', 'Aucune fermeture n’est annoncée.']),
      q(3, 'Why has Ms. Hassan refused the supermarkets’ offers?', ['She wants to keep the quality high.', 'She has too few customers.', 'They offered too little money.', 'She is going to retire.'], '« in order to protect the quality of her bread ».', ['Elle a plus de quarante restaurants clients.', 'Le prix n’est pas donné comme raison.', 'Elle prépare une ouverture.']),
      q(3, 'What is suggested about the day of the big order?', ['Her own oven was not enough.', 'She was on vacation.', 'The chef cancelled.', 'The market was closed.'], 'Elle a dû emprunter le four de son voisin.', ['Elle a travaillé.', 'La commande a tout changé.', 'Le texte ne le dit pas.']),
    ] }),

  listening({ id: 'o-cafe', cat: 'ecoute', cefr: 'A1', title: 'Au café', goal: 'Comprendre une commande simple', rule: HEAR, audio: `us-f: Hi! What can I get for you?
gb-m: Hello. I'd like a coffee with milk, please.
us-f: Small or large?
gb-m: Large, please. And a piece of chocolate cake.
us-f: I'm sorry, we don't have any chocolate cake today. We have apple pie.
gb-m: OK, apple pie, then. How much is that?
us-f: That's seven dollars and fifty cents.`,
    ex: [
      q(1, 'What does the man want to drink?', ['Coffee', 'Tea', 'Milk', 'Water'], '« I’d like a coffee with milk ».', ['Il ne parle pas de thé.', 'Le lait est dans le café.', 'Il ne parle pas d’eau.']),
      vf(1, 'The man asks for a small coffee.', false, 'Il répond « Large, please ».'),
      q(2, 'What does the man eat?', ['Apple pie', 'Chocolate cake', 'A sandwich', 'Nothing'], 'Il n’y a plus de gâteau au chocolat : il prend la tarte aux pommes.', ['Il n’y en a pas aujourd’hui.', 'Aucun sandwich n’est mentionné.', 'Il accepte la tarte.']),
      q(2, 'How much does he pay?', ['$7.50', '$7.15', '$5.70', '$17.50'], '« seven dollars and fifty cents ».', ['fifteen (15) et fifty (50) se ressemblent : ici c’est fifty.', 'L’ordre est inversé.', 'On entend seven, pas seventeen.']),
      q(3, 'What is the problem?', ['One dessert is not available.', 'The coffee is cold.', 'The man has no money.', 'The café is closing.'], '« we don’t have any chocolate cake today ».', ['Rien n’est dit sur la température.', 'Il demande le prix, sans problème.', 'La serveuse prend la commande.']),
      gap(3, 'I’d ___ a coffee with milk, please.', 'like', 'demande polie', 'I’d like = je voudrais.', { say: 'I’d like a coffee with milk, please.' }),
    ] }),
  listening({ id: 'o-gare', cat: 'ecoute', cefr: 'A1', title: 'À la gare', goal: 'Comprendre heures et quais', rule: HEAR, audio: `gb-f: Good morning. Can I help you?
us-m: Yes, what time is the next train to Oxford?
gb-f: The next train is at ten fifteen, from platform three.
us-m: How long does it take?
gb-f: About one hour.
us-m: Great. One ticket, please. One way.`,
    ex: [
      q(1, 'Where does the man want to go?', ['To Oxford', 'To London', 'To Boston', 'To Paris'], '« the next train to Oxford ».', ['Londres n’est pas mentionné.', 'Boston n’est pas mentionné.', 'Paris n’est pas mentionné.']),
      q(1, 'What time is the next train?', ['At 10:15', 'At 10:50', 'At 3:00', 'At 1:00'], '« ten fifteen ».', ['On entend fifteen, pas fifty.', '3 est le numéro du quai.', 'Une heure est la durée du trajet.']),
      q(2, 'Which platform does the train leave from?', ['Platform 3', 'Platform 10', 'Platform 1', 'Platform 13'], '« from platform three ».', ['10 est dans l’heure du train.', 'Un est le nombre de billets.', 'On entend three, pas thirteen.']),
      vf(2, 'The trip takes about an hour.', true, '« About one hour ».'),
      q(3, 'What kind of ticket does the man buy?', ['A single ticket', 'A return ticket', 'Two tickets', 'A weekly pass'], 'One way = aller simple, a single ticket en anglais britannique.', ['Il dit « one way ».', 'Il demande « one ticket ».', 'Aucun abonnement n’est mentionné.']),
      gap(3, 'How ___ does it take?', 'long', 'durée', 'how long = combien de temps.', { say: 'How long does it take?' }),
    ] }),
  listening({ id: 'o-rdv', cat: 'ecoute', cefr: 'A2', title: 'Prendre rendez-vous', goal: 'Suivre un appel téléphonique', rule: HEAR, audio: `au-f: Doctor Miller's office. How can I help you?
us-m: Hi, this is Peter Grant. I have an appointment on Tuesday at nine, but I can't come that day.
au-f: I see. Would you like to change it?
us-m: Yes. Do you have anything on Thursday?
au-f: We have eleven thirty or four o'clock.
us-m: I work until five, so the morning is better. I can take a long lunch break.
au-f: Very well. Thursday at eleven thirty. Please bring your insurance card.`,
    ex: [
      q(1, 'Who is the man calling?', ['A doctor’s office', 'A restaurant', 'A bank', 'A hotel'], '« Doctor Miller’s office ».', ['Il ne réserve pas de table.', 'Aucune banque n’est mentionnée.', 'Aucune chambre n’est mentionnée.']),
      vf(1, 'The man’s first appointment was on Tuesday.', true, '« I have an appointment on Tuesday at nine ».'),
      q(2, 'When is the new appointment?', ['Thursday at 11:30', 'Thursday at 4:00', 'Tuesday at 9:00', 'Thursday at 5:00'], '« Thursday at eleven thirty ».', ['Il travaille à cette heure-là.', 'C’est l’ancien rendez-vous.', 'Cinq heures est la fin de son travail.']),
      q(2, 'What should the man bring?', ['An insurance card', 'A passport', 'A photo', 'A letter'], '« Please bring your insurance card ».', ['Aucun passeport n’est demandé.', 'Aucune photo n’est demandée.', 'Aucune lettre n’est demandée.']),
      q(3, 'Why does the man refuse the four o’clock appointment?', ['He will be at work.', 'He has a train to catch.', 'The doctor is busy.', 'He prefers Tuesday.'], '« I work until five ».', ['Aucun train n’est mentionné.', 'Le créneau est libre.', 'Il ne peut pas venir mardi.']),
      gap(3, 'Would you like to ___ it?', 'change', 'modifier', 'change an appointment = modifier un rendez-vous.', { say: 'Would you like to change it?' }),
    ] }),
  listening({ id: 'o-annonce', cat: 'ecoute', cefr: 'A2', title: 'Une annonce à l’aéroport', goal: 'Repérer ce qui change dans une annonce', rule: HEAR, audio: `gb-m: Attention, passengers on flight two eight four to Madrid. This flight is delayed because of bad weather. The new departure time is six forty-five. Please note that the gate has also changed. Boarding will now take place at gate twelve, not gate seven. Passengers can receive a free drink and a sandwich at the café next to gate ten. We apologize for the inconvenience.`,
    ex: [
      q(1, 'Where is the plane going?', ['To Madrid', 'To Milan', 'To Moscow', 'To Miami'], '« flight two eight four to Madrid ».', ['On entend Madrid.', 'On entend Madrid.', 'On entend Madrid.']),
      vf(1, 'The flight will leave on time.', false, '« This flight is delayed ».'),
      q(2, 'What is the reason for the delay?', ['The weather', 'A technical problem', 'A strike', 'A missing passenger'], '« because of bad weather ».', ['Aucune panne n’est mentionnée.', 'Aucune grève n’est mentionnée.', 'Aucun passager n’est attendu.']),
      q(2, 'Which gate should passengers go to for boarding?', ['Gate 12', 'Gate 7', 'Gate 10', 'Gate 2'], '« at gate twelve, not gate seven ».', ['C’est l’ancienne porte.', 'C’est près du café.', 'Le 2 est dans le numéro du vol.']),
      q(3, 'What can passengers get for free?', ['A snack', 'A new ticket', 'A hotel room', 'A magazine'], 'Une boisson et un sandwich : a snack.', ['Les billets ne changent pas.', 'Le vol part le jour même.', 'Aucun magazine n’est mentionné.']),
      gap(3, 'We apologize for the ___.', 'inconvenience', 'désagrément', 'Formule fixe des annonces : We apologize for the inconvenience.', { say: 'We apologize for the inconvenience.' }),
    ] }),
  listening({ id: 'o-collegues', cat: 'ecoute', cefr: 'B1', title: 'Deux collègues', goal: 'Comprendre un problème et sa solution', rule: HEAR, audio: `us-m: Hi, Claire. Did the new brochures arrive this morning?
gb-f: They did, but there's a problem. The phone number on the back page is wrong.
us-m: Oh no. We need them for the trade show on Thursday.
gb-f: I know. I've already called the printer. They can make new ones, but not before Friday.
us-m: What if we put a small sticker with the correct number on each one?
gb-f: That could work. How many do we need?
us-m: About three hundred. I'll ask the interns to help us this afternoon.`,
    ex: [
      q(1, 'What is the problem?', ['There is a mistake in the brochures.', 'The brochures did not arrive.', 'The printer is broken.', 'The show was cancelled.'], 'Le numéro de téléphone est faux.', ['Elles sont arrivées ce matin.', 'the printer désigne ici l’imprimeur.', 'Le salon a lieu jeudi.']),
      q(1, 'When is the trade show?', ['On Thursday', 'On Friday', 'This afternoon', 'Tomorrow morning'], '« the trade show on Thursday ».', ['Vendredi est la date possible des nouvelles brochures.', 'Cet après-midi, les stagiaires vont aider.', 'Demain n’est pas mentionné.']),
      q(2, 'What does the man suggest?', ['Adding a sticker', 'Changing the printer', 'Calling the customers', 'Moving the show'], '« What if we put a small sticker… ».', ['Claire a déjà appelé l’imprimeur.', 'Aucun client n’est mentionné.', 'La date est fixe.']),
      vf(2, 'The printer can deliver new brochures before the show.', false, 'Pas avant vendredi, alors que le salon est jeudi.'),
      q(3, 'What does Claire mean when she says « That could work »?', ['She likes the idea.', 'She has too much work.', 'The machine is repaired.', 'She disagrees.'], 'could work = l’idée peut marcher.', ['work n’a pas ici le sens de travail.', 'Aucune machine n’est réparée.', 'Elle demande aussitôt combien il en faut.']),
      q(3, 'Who will help this afternoon?', ['The interns', 'The printer', 'The customers', 'The manager'], '« I’ll ask the interns to help us ».', ['L’imprimeur n’est pas disponible avant vendredi.', 'Les clients ne sont pas mentionnés.', 'Aucun responsable n’est mentionné.']),
    ] }),
  listening({ id: 'o-messagerie', cat: 'ecoute', cefr: 'B1', title: 'Un message vocal', goal: 'Trouver le but d’un message et l’action demandée', rule: HEAR, audio: `ca-m: Hello, this is a message for Ms. Rivera. This is James Boyd from Boyd Windows. I'm calling about the estimate you requested for your store on Pine Street. I visited the building yesterday, and I think we can replace all eight windows in two days. The total price would be four thousand two hundred dollars, including installation. This price is valid until the end of the month. If you'd like to go ahead, please call me back by Friday so that I can order the glass. My number is five five five, oh one seven two. Thank you.`,
    ex: [
      q(1, 'What is the message about?', ['Replacing windows', 'Renting a store', 'Buying a house', 'Cleaning an office'], '« we can replace all eight windows ».', ['La boutique appartient déjà à la cliente ou est occupée par elle.', 'Aucune maison n’est à vendre.', 'Le nettoyage n’est pas mentionné.']),
      vf(1, 'James Boyd has already visited the building.', true, '« I visited the building yesterday ».'),
      q(2, 'How long will the work take?', ['Two days', 'Eight days', 'One month', 'One week'], '« in two days ».', ['Huit est le nombre de fenêtres.', 'La fin du mois est la limite de validité du prix.', 'Une semaine n’est pas mentionnée.']),
      q(2, 'What is included in the price?', ['Installation', 'Cleaning', 'Insurance', 'A second visit'], '« including installation ».', ['Le nettoyage n’est pas mentionné.', 'L’assurance n’est pas mentionnée.', 'Aucune autre visite n’est mentionnée.']),
      q(3, 'What should Ms. Rivera do by Friday if she accepts?', ['Call Mr. Boyd', 'Pay $4,200', 'Order the glass', 'Open the store'], '« please call me back by Friday ».', ['Aucun paiement n’est demandé avant vendredi.', 'C’est lui qui commandera le verre.', 'La boutique n’est pas en cause.']),
      gap(3, 'I’m calling about the ___ you requested.', 'estimate', 'devis', 'an estimate = un devis.', { say: 'I’m calling about the estimate you requested.' }),
    ] }),
];
