import type { Doc, Group } from '../types';
import { group, RawQ } from './build';
const g = (n: number, title: string, docs: Doc[], qs: RawQ[]) => group(`p7-${n}`, 7, { title, docs }, qs);

export const READING7: Group[] = [
  g(1, 'Avis', [{ kind: 'Avis', title: 'Riverside Community Pool', body: `The pool will close at 3:00 P.M. on Saturday, July 12, to allow volunteers to set up for our annual swim meet on Sunday. Regular hours resume Monday.

Members who had a swimming lesson booked for Saturday afternoon will be contacted by their instructor to arrange a new time. Lockers must be emptied by noon on Saturday. Items left behind may be collected from the front desk.` }], [
    ['detail', 1, 'Why will the pool close early on Saturday?', ['To prepare for an event', 'To clean the lockers', 'To train instructors', 'To repair equipment'], '« to set up for our annual swim meet ».', ['Les casiers doivent être vidés, ce n’est pas la raison.', 'Les moniteurs recontactent les élèves.', 'Non évoqué.'], 'set up = préparer, installer. meet (nom) = compétition.'],
    ['detail', 2, 'What will happen to Saturday afternoon lessons?', ['They will be rescheduled.', 'They will be refunded.', 'They will be held at another pool.', 'They will be led by volunteers.'], '« to arrange a new time ».', ['Aucun remboursement.', 'Aucun autre lieu.', 'Les bénévoles installent la compétition.'], 'arrange a new time = reschedule.'],
  ]),
  g(2, 'Messagerie', [{ kind: 'Messages', meta: ['Wednesday, March 4'], body: `Tara Nolan (10:02 A.M.)
Hi Ben. I'm at the print shop. They say our banner file is too small to print clearly.

Ben Okoro (10:04 A.M.)
Strange. I sent them the version from last year's fair.

Tara Nolan (10:05 A.M.)
That explains it. This year's booth is twice as wide.

Ben Okoro (10:07 A.M.)
Of course. Give me ten minutes. I'll ask Suri for the original artwork.

Tara Nolan (10:08 A.M.)
Great. They close at noon today, so the sooner the better.` }], [
    ['intent', 3, 'At 10:05 A.M., what does Ms. Nolan most likely mean when she writes, “That explains it”?', ['She understands why a file is unsuitable.', 'She agrees that a price is high.', 'She knows where this year’s booth is located.', 'She has read some instructions.'], 'Le fichier vient de l’an dernier, pour un stand deux fois moins large.', ['Aucun prix n’est cité.', 'Elle parle de la taille du stand, pas de son emplacement.', 'Aucune notice n’est citée.'], 'Intention dans un chat : lisez la ligne juste avant et la ligne juste après.'],
    ['detail', 2, 'What will Mr. Okoro most likely do next?', ['Contact a colleague', 'Go to the print shop', 'Measure a booth', 'Cancel an order'], '« I’ll ask Suri for the original artwork ».', ['C’est Tara qui y est.', 'La taille est déjà connue.', 'Ils cherchent une solution.'], '« I’ll… » répond presque toujours à « do next ».'],
  ]),
  g(3, 'Publicité', [{ kind: 'Publicité', title: 'Corner Office Rentals', body: `Need a professional space for a day, or just an hour? Corner Office Rentals offers fully furnished meeting rooms in six downtown locations.

• Rooms for 2 to 40 people
• High-speed Internet and video equipment included
• Catering available for an additional fee
• Free cancellation up to 24 hours before your booking

First-time customers receive 15 percent off any booking of four hours or more. Enter the code HELLO15 at checkout. Offer not valid on weekends.` }], [
    ['notq', 2, 'What is NOT included in the standard price?', ['Food service', 'Furniture', 'Internet access', 'Video equipment'], '« Catering available for an additional fee ».', ['« fully furnished ».', '« High-speed Internet… included ».', '« video equipment included ».'], 'Question NOT : cochez les trois éléments présents, il reste la réponse.'],
    ['detail', 3, 'Who can use the code HELLO15?', ['A new customer booking a room for a full Tuesday', 'A new customer booking a room for a full Saturday', 'A returning customer booking two rooms', 'A new customer booking a room for one hour'], 'Les trois conditions sont réunies : nouveau client, 4 h ou plus, en semaine.', ['« not valid on weekends ».', 'Réservé à une première commande.', 'Il faut au moins quatre heures.'], 'Une offre = une liste de conditions. Vérifiez-les une par une.'],
  ]),
  g(4, 'E-mail', [{ kind: 'E-mail', meta: ['To: Olga Petrenko', 'From: Samir Aziz', 'Date: October 9', 'Subject: Your article'], body: `Dear Ms. Petrenko,

We are pleased to accept your article on urban beekeeping for our December issue. Our readers responded warmly to your earlier piece on rooftop gardens, and I expect this one to be equally popular.

Before publication, we need two things: a short biography of no more than fifty words, and at least one high-resolution photograph. Could you send both by October 20? As before, payment will be made within thirty days of publication.

Samir Aziz
Features Editor, Green City Magazine` }], [
    ['inference', 2, 'What is suggested about Ms. Petrenko?', ['She has written for the magazine before.', 'She works as a professional photographer.', 'She works in an office building.', 'She will be paid in October.'], '« your earlier piece on rooftop gardens » et « As before ».', ['On lui demande une photo, sans plus.', 'Non évoqué.', 'Le paiement suit la parution de décembre.'], '« earlier », « as before », « again » trahissent une relation passée.'],
    ['detail', 1, 'What is Ms. Petrenko asked to provide?', ['Some information about herself', 'A shorter article', 'A list of readers', 'A signed copy of her contract'], '« a short biography ».', ['C’est la biographie qui doit être courte.', 'Non évoqué.', 'Non évoqué.'], 'biography → information about herself : paraphrase simple.'],
  ]),
  g(5, 'Page web', [{ kind: 'Page web', title: 'Trailhead Outfitters: Returns', body: `We want you to love your gear. If you don't, you may return any unused item within 60 days for a full refund. Items that have been used outdoors may be exchanged for store credit, provided they are clean and in good condition.

Sale items are final and cannot be returned. Boots may be exchanged for a different size at any time within one year, even if they have been worn, because we know that the right fit can take a few hikes to judge.

To start a return, print a label from your account page. Return shipping is free for members of our Summit Club; a $6 fee is deducted from all other refunds.` }], [
    ['detail', 2, 'What will customers receive if they return a clean, used tent?', ['Store credit', 'A full refund', 'A replacement label', 'A discount on boots'], 'Article utilisé mais propre : « exchanged for store credit ».', ['Réservé aux articles non utilisés.', 'L’étiquette sert à l’envoi.', 'Non évoqué.'], 'Deux cas opposés (unused / used) : repérez lequel la question décrit.'],
    ['detail', 2, 'What is indicated about boots?', ['They have a special exchange policy.', 'They cannot be returned.', 'They are sold only to Summit Club members.', 'They are often on sale.'], 'Un an pour changer de taille, même portées : c’est une exception.', ['Ce sont les articles soldés.', 'Non évoqué.', 'Non évoqué.'], '« What is indicated » : comparez chaque choix au texte, un par un.'],
    ['inference', 3, 'What is suggested about the Summit Club?', ['Its members do not pay for return shipping.', 'Its members receive a longer return period.', 'It costs $6 to join.', 'It organizes hiking trips.'], '« Return shipping is free for members ».', ['Le délai est le même pour tous.', '6 $ = frais de retour des non-membres.', 'Plausible, jamais dit.'], 'Un chiffre du texte, placé dans la mauvaise phrase : piège favori de la Part 7.'],
  ]),
  g(6, 'Article', [{ kind: 'Article', title: 'A Second Life for Old Uniforms', body: `When the airline Norvanta replaced its uniforms last year, it was left with nearly 30,000 jackets, skirts, and trousers. Company rules prevented it from donating them, since the logo could be misused. — [1] —.

Then Ana Lima, a junior buyer, contacted a workshop that turns fabric into bags. — [2] —. Within a month, the workshop had produced a trial collection of laptop cases from 200 jackets. They sold out in two days on the airline's in-flight store.

"I simply hated the idea of burning good material," says Lima, who has since been asked to lead a new recycling unit. — [3] —. The airline now plans to work with three other workshops. — [4] —.` }], [
    ['detail', 2, 'Why could the uniforms not be donated?', ['Because of a security concern', 'Because they were damaged', 'Because they were too expensive', 'Because of a lack of transportation'], '« the logo could be misused » : risque d’usage abusif.', ['« good material ».', 'Non évoqué.', 'Non évoqué.'], 'since = puisque, ici ; pas « depuis ».'],
    ['inference', 3, 'What is suggested about Ms. Lima?', ['She was promoted.', 'She owns a workshop.', 'She designed the uniforms.', 'She has left the airline.'], 'D’acheteuse junior à responsable d’une nouvelle unité.', ['Elle a contacté un atelier extérieur.', 'Non évoqué.', 'Elle y dirige une unité.'], '« has since been asked to lead » : comparez le début et la fin du parcours.'],
    ['insertion', 3, 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? “Destroying them seemed to be the only option.”', ['[1]', '[2]', '[3]', '[4]'], 'Suit l’impossibilité de donner ; « them » = les uniformes. La phrase suivante, « Then », apporte la solution.', ['La solution est déjà trouvée.', 'On parle de la nouvelle unité.', 'On parle de l’avenir.'], 'Cherchez le référent du pronom et la logique problème → solution.'],
  ]),
  g(7, 'Note interne', [{ kind: 'Note', meta: ['To: All Laboratory Staff', 'From: Ingrid Vasquez, Operations', 'Date: February 2', 'Re: Supply requests'], body: `Over the past quarter, we spent 22 percent more on laboratory supplies than we had planned. After reviewing the orders, we found that the same items were often purchased by several teams in the same week, each paying separately for delivery.

Starting February 15, all requests will go through a shared list. Orders will be placed once a week, on Wednesdays. Anything added after 5:00 P.M. on Tuesday will be held until the following week.

Urgent needs are an exception. If an experiment would be interrupted by a delay, call Tomas Reid at extension 418, and he will place a same-day order.

I realize this requires more planning on your part. If spending returns to normal by June, we intend to use the savings to replace the old microscope in Lab 3.` }], [
    ['gist', 2, 'What is the purpose of the memo?', ['To introduce a new ordering process', 'To announce a reduction in laboratory staff', 'To report a late delivery', 'To recommend a supplier'], 'Elle présente la liste commune à partir du 15 février.', ['Non évoqué.', 'Les livraisons sont trop nombreuses, pas en retard.', 'Non évoqué.'], 'Le premier paragraphe donne souvent le contexte ; le but arrive au deuxième.'],
    ['detail', 2, 'According to the memo, what caused a problem?', ['Teams ordered the same items separately.', 'A supplier raised its prices.', 'Equipment was damaged.', 'Orders were sent to the wrong address.'], '« the same items were often purchased by several teams ».', ['Plausible, jamais dit.', 'Le microscope est vieux, il n’a pas causé le dépassement.', 'Non évoqué.'], '« According to » = la réponse est écrite. Retrouvez la ligne.'],
    ['inference', 3, 'When will an item added to the list on a Wednesday morning most likely be ordered?', ['The following Wednesday', 'The same day', 'The following Tuesday', 'On Thursday'], 'Après mardi 17 h, l’article attend la semaine suivante ; les commandes partent le mercredi.', ['La limite était la veille.', 'Mardi est le jour limite, pas celui de la commande.', 'Aucune commande le jeudi.'], 'Appliquez la règle au cas précis : jour limite, puis jour de commande.'],
  ]),
  g(8, 'Lettre', [{ kind: 'Lettre', meta: ['Bramwell Hotels', 'April 22'], body: `Dear Mr. Castellano,

I am writing about your stay at our Geneva hotel from April 3 to April 6. You told our front desk that construction next door began at 6:00 each morning and that you had not been warned when you made your reservation.

You were right to expect better. The construction company had notified us in March, but the message was never passed on to our reservations team. We have since changed the way such notices are shared.

I have refunded one of your three nights; the amount should appear on your account within five business days. I would also like to offer you a complimentary night at any of our properties, to be used before the end of the year. Simply mention this letter when you book.

Guests like you, who take the time to tell us what went wrong, help us address problems before they affect others. I hope you will give us another chance.

Yours sincerely,
Beatrice Lang, Guest Relations Manager` }], [
    ['gist', 2, 'Why was the letter written?', ['To respond to a complaint', 'To confirm a reservation', 'To request a payment', 'To advertise a new hotel'], 'Elle répond au signalement du client et propose un geste.', ['Le séjour est terminé.', 'C’est elle qui rembourse.', 'L’offre vaut pour les hôtels existants.'], '« I am writing about… » puis « You were right to expect better » : excuses après plainte.'],
    ['detail', 2, 'What mistake did the hotel make?', ['It did not share some information internally.', 'It charged for an extra night.', 'It lost a reservation.', 'It allowed construction to begin too early.'], '« the message was never passed on to our reservations team ».', ['Trois nuits facturées, une remboursée par geste.', 'Non évoqué.', 'Le chantier appartient à une autre entreprise.'], 'pass on = transmettre.'],
    ['synonym', 2, 'The word “address” in paragraph 4 is closest in meaning to', ['deal with', 'speak to', 'deliver', 'locate'], '« address problems » = s’occuper des problèmes.', ['Sens réel de « address », mais avec une personne ou un public.', 'Évoque l’adresse postale.', 'Idem.'], 'Synonyme en contexte : remplacez le mot dans la phrase. Le sens le plus courant est souvent le piège.'],
    ['detail', 2, 'How can Mr. Castellano receive a free night?', ['By referring to the letter', 'By calling Ms. Lang', 'By returning to Geneva in April', 'By completing a survey'], '« Simply mention this letter when you book ».', ['Non demandé.', 'Valable dans tous les hôtels, jusqu’à la fin de l’année.', 'Non évoqué.'], 'mention → refer to.'],
  ]),
  g(9, 'Discussion de groupe', [{ kind: 'Discussion', meta: ['Product Team, Thursday'], body: `Hana Mori (2:11 P.M.)
The first samples of the folding chair just arrived. They look great, but the fabric on two of the six is already loose.

Leo Brandt (2:13 P.M.)
Is it the fabric itself or the stitching?

Hana Mori (2:14 P.M.)
The stitching. I'm sending photos now.

Aisha Rahman (2:18 P.M.)
I see it. The factory must have used the thinner thread. We specified the thick one in January.

Leo Brandt (2:20 P.M.)
Should we tell the retailers the launch is moving?

Aisha Rahman (2:21 P.M.)
Let's not get ahead of ourselves. If the factory has the right thread in stock, it's a three-day fix.

Hana Mori (2:22 P.M.)
I'll call them as soon as they open. It's the middle of the night there.

Leo Brandt (2:24 P.M.)
OK. I'll hold off on the press release until we hear back.` }], [
    ['detail', 1, 'What problem does Ms. Mori report?', ['Some samples are defective.', 'Some samples are missing.', 'The color is wrong.', 'The chairs are too heavy.'], 'Le tissu se détache sur deux chaises.', ['Les six sont arrivées.', 'Non évoqué.', 'Non évoqué.'], 'Lisez toujours le premier message en entier : il pose le problème.'],
    ['detail', 2, 'According to Ms. Rahman, what did the factory probably do?', ['Used the wrong material', 'Missed a deadline', 'Changed a price', 'Reduced the number of workers'], '« must have used the thinner thread ».', ['Non évoqué.', 'Non évoqué.', 'Non évoqué.'], 'must have + participe = déduction : « a sûrement… ».'],
    ['intent', 3, 'At 2:21 P.M., what does Ms. Rahman mean when she writes, “Let’s not get ahead of ourselves”?', ['It is too early to announce a delay.', 'The team is ahead of schedule.', 'Competitors may copy the design.', 'The launch should be moved forward.'], 'Elle répond à « Should we tell the retailers… ? » : attendons de savoir.', ['Piège sur le mot « ahead ».', 'Non évoqué.', 'Elle veut garder la date.'], 'Une expression idiomatique se comprend par la question à laquelle elle répond.'],
    ['inference', 3, 'What is suggested about the factory?', ['It is in a different time zone.', 'It opened in January.', 'It belongs to one of the retailers.', 'It has no more thread.'], '« It’s the middle of the night there » alors qu’il est 14 h 22.', ['Janvier = date du cahier des charges.', 'Non évoqué.', 'Ils ne le savent pas encore.'], 'Comparez l’heure des messages aux indices de lieu.'],
  ]),
  g(10, 'Article', [{ kind: 'Article', title: 'Why Are Meetings Getting Shorter?', body: `In a study of 1,200 companies published this week, researchers at Delmont University found that the average business meeting now lasts 34 minutes, down from 51 minutes five years ago. — [1] —.

The most obvious explanation is video calls, which tire participants more quickly. Yet lead researcher Paolo Greco believes that another factor matters more. "Managers have started sharing documents beforehand," he says. "When people arrive informed, they spend less time explaining and more time deciding." — [2] —.

Not everyone is pleased. Among employees hired within the past two years, 41 percent said that they would welcome longer meetings. — [3] —. Greco is not surprised. "Newcomers learn how an organization thinks by listening to it argue," he notes. He advises companies to keep one longer meeting a month that is open to all, with no fixed agenda.

The team will now look at whether shorter meetings lead to better decisions. — [4] —. Results are expected next autumn.` }], [
    ['detail', 2, 'What does Mr. Greco think is the main reason for shorter meetings?', ['Better preparation', 'Tired employees', 'Smaller teams', 'Stricter managers'], 'Documents partagés avant = participants informés.', ['C’est l’explication « la plus évidente », qu’il juge secondaire.', 'Non évoqué.', 'Non évoqué.'], '« Yet » renverse l’argument : la vraie thèse vient après.'],
    ['detail', 2, 'What is indicated about recently hired employees?', ['Many would like meetings to last longer.', 'Most would prefer not to use video calls.', 'They attend fewer meetings.', 'They argue with managers.'], '41 % souhaiteraient des réunions plus longues.', ['Non évoqué.', 'Non évoqué.', '« argue » décrit l’organisation, pas eux.'], 'hired within the past two years = recently hired = newcomers : trois formulations, un groupe.'],
    ['detail', 2, 'What does Mr. Greco recommend?', ['Holding an open meeting each month', 'Banning video calls', 'Preparing a detailed agenda each week', 'Hiring more researchers'], '« keep one longer meeting a month that is open to all ».', ['Non évoqué.', 'Au contraire : « with no fixed agenda ».', 'Non évoqué.'], 'advise = recommend : cherchez le verbe de conseil.'],
    ['insertion', 3, 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? “Many explained that discussions helped them understand their new workplace.”', ['[3]', '[1]', '[2]', '[4]'], '« Many » et « their new workplace » renvoient aux employés récents, juste cités.', ['Aucun employé récent n’est encore mentionné.', 'On parle des managers.', 'On parle de la suite de l’étude.'], 'Trouvez le groupe désigné par « many », « they » ou « such ».'],
  ]),
  g(11, 'Deux documents', [
    { kind: 'Offre d’emploi', title: 'Event Coordinator, Marbury Gardens', body: `Marbury Gardens hosts more than eighty weddings, concerts, and corporate events a year. We are looking for an event coordinator to join our team in March.

Requirements:
• At least three years of experience in event planning
• Excellent written and spoken English
• A valid driver's license
• Availability on weekends from May to September

Knowledge of a second language is an advantage. Send your résumé and two references to Claire Dunmore at jobs@marburygardens.example by January 31.` },
    { kind: 'E-mail', meta: ['To: jobs@marburygardens.example', 'From: Rafael Soto', 'Date: January 24', 'Subject: Event Coordinator'], body: `Dear Ms. Dunmore,

I am applying for the position advertised on your Web site. For the past five years, I have organized conferences for the Hadley Institute, where I manage a budget of $200,000 and a team of four. I speak English and Spanish fluently, and I am used to working weekends all year round.

I should mention that I am currently taking driving lessons, and my test is scheduled for February 10.

I also have a personal link to Marbury Gardens: my sister was married there two summers ago, and the care your staff took that day is the reason I am writing to you now.

My résumé is attached. My references, Dr. Ellen Hadley and Mr. Jun Park, are listed on the second page.

Rafael Soto` }], [
    ['detail', 1, 'What is indicated about Marbury Gardens?', ['It hosts various types of events.', 'It is closed in winter.', 'It is managed by a married couple.', 'It opened two years ago.'], '« weddings, concerts, and corporate events ».', ['Non évoqué.', 'Non évoqué.', 'Le mariage a eu lieu il y a deux étés.'], 'Énumération → « various types of ».'],
    ['cross', 3, 'Which requirement does Mr. Soto NOT currently meet?', ['Having a driver’s license', 'Having enough experience', 'Being available on weekends', 'Speaking English well'], 'Il prend encore des leçons ; l’annonce exige un permis valide.', ['5 ans pour 3 demandés.', '« working weekends all year round ».', '« fluently ».'], 'Question croisée : prenez la liste du document 1 et cochez dans le document 2.'],
    ['detail', 2, 'Why does Mr. Soto mention his sister?', ['To explain his interest in the employer', 'To give the name of one of his references', 'To request a discount', 'To describe his work experience'], '« the reason I am writing to you now ».', ['Ses références sont Dr. Hadley et M. Park.', 'Non évoqué.', 'C’est un lien personnel.'], '« Why does he mention » = quelle fonction a ce passage.'],
    ['cross', 3, 'What advantage does Mr. Soto have over the basic requirements?', ['He speaks a second language.', 'He lives near the site.', 'He has worked at Marbury Gardens.', 'He can start in January.'], 'L’annonce valorise une deuxième langue ; il parle espagnol.', ['Non évoqué.', 'Sa sœur s’y est mariée, il n’y a pas travaillé.', 'Non évoqué.'], '« is an advantage » dans l’annonce : repérez-le dès la première lecture.'],
    ['inference', 2, 'What is most likely true about the Hadley Institute?', ['It holds conferences.', 'It trains drivers.', 'It owns a garden.', 'It is looking for a coordinator.'], 'M. Soto y organise des conférences.', ['Non évoqué.', 'Non évoqué.', 'C’est Marbury Gardens qui recrute.'], '« Most likely true » : la réponse reste proche du texte.'],
  ]),
  g(12, 'Deux documents', [
    { kind: 'Facture', title: 'Lumen Office Supply: Invoice 70418', meta: ['Customer: Baxter & Cole Architects', 'Order date: September 2', 'Delivery: September 5'], table: [['Item', 'Qty', 'Unit', 'Total'], ['Drafting paper (roll)', '10', '$12', '$120'], ['Desk lamp, adjustable', '4', '$45', '$180'], ['Ink cartridge, black', '6', '$20', '$120'], ['Storage box', '15', '$4', '$60'], ['Shipping', '', '', '$0'], ['Total due', '', '', '$480']], body: 'Free shipping on orders over $400. Payment due within 30 days of delivery.' },
    { kind: 'E-mail', meta: ['To: support@lumenoffice.example', 'From: Nina Cole', 'Date: September 6', 'Subject: Invoice 70418'], body: `Hello,

Our order arrived yesterday, thank you. Everything on the invoice was in the delivery except for one line: we received color cartridges instead of black ones. Our printer takes both, and we will need color ink sooner or later, so we are happy to keep them. Could you simply send the black cartridges as well and bill us for them separately?

There is one other matter. One of the four lamps will not stay upright; the joint seems to be loose. I don't need a new lamp. If you could send me the part, I can fit it myself.

Finally, could future orders be delivered before 10:00 A.M.? We have client meetings most mornings after that.

Nina Cole` }], [
    ['detail', 1, 'When is the payment due?', ['In early October', 'On September 2', 'On September 5', 'In early November'], '30 jours après la livraison du 5 septembre.', ['Date de commande.', 'Date de livraison.', '30 jours, pas 60.'], '« within 30 days of delivery » : partez de la bonne date.'],
    ['cross', 3, 'How many color cartridges did Baxter & Cole most likely receive?', ['6', '4', '10', '15'], 'Ils ont remplacé les 6 cartouches noires de la facture.', ['Nombre de lampes.', 'Rouleaux de papier.', 'Boîtes.'], 'L’e-mail donne l’article, la facture donne la quantité.'],
    ['detail', 2, 'What does Ms. Cole want to do with the color cartridges?', ['Keep them', 'Return them', 'Exchange them', 'Give them to a client'], '« we are happy to keep them ».', ['Réflexe logique, mais contraire au texte.', 'Elle demande les noires en plus, pas à la place.', 'Non évoqué.'], 'Ne complétez pas avec votre expérience : lisez sa demande exacte.'],
    ['detail', 2, 'What does Ms. Cole request regarding a lamp?', ['A replacement part', 'A new lamp', 'A refund', 'A visit from a technician'], '« If you could send me the part ».', ['« I don’t need a new lamp ».', 'Non évoqué.', '« I can fit it myself ».'], 'La mauvaise réponse est citée dans le texte… avec une négation.'],
    ['cross', 3, 'What would have been different if the order had not included the storage boxes?', ['Nothing would have changed except the total.', 'A shipping fee would have been added.', 'The delivery would have been later.', 'A discount on the lamps would have been lost.'], '480 − 60 = 420 $, encore au-dessus de 400 $ : livraison toujours gratuite.', ['Faux : 420 $ dépasse le seuil.', 'Aucun lien indiqué.', 'Aucune remise sur la facture.'], 'Seuil + tableau = faites le calcul, il prend cinq secondes.'],
  ]),
  g(13, 'Trois documents', [
    { kind: 'Page web', title: 'Harbor City Tours', table: [['Tour', 'Length', 'Price', 'Includes'], ['Old Port Walk', '2 hours', '$25', 'Guide'], ['Sunset Cruise', '3 hours', '$60', 'Guide, dinner'], ['Market Morning', '4 hours', '$55', 'Guide, tastings'], ['Island Day', '8 hours', '$110', 'Guide, boat, lunch']], body: 'Groups of ten or more receive a 10 percent discount. Full refund for cancellations made at least 48 hours in advance. Tours on the water depend on the weather.' },
    { kind: 'E-mail', meta: ['To: bookings@harborcity.example', 'From: Yuki Tanabe', 'Date: June 3'], body: `Hello,

I am organizing an outing for twelve colleagues on Friday, June 14. We would like a tour that includes a full meal, but we have to be back at our hotel by 5:00 P.M. because of an evening event. Two of us are vegetarian. Is that possible?

Yuki Tanabe` },
    { kind: 'E-mail', meta: ['To: Yuki Tanabe', 'From: Harbor City Tours', 'Date: June 13'], body: `Dear Ms. Tanabe,

Unfortunately, strong winds are forecast for tomorrow, and the harbor authority has closed the port to small boats. We can offer you the Market Morning instead, at no extra charge, and we will of course return the difference in price. Your guide, Paul, knows several stalls with excellent vegetarian food. If you would rather cancel, you will receive a full refund, even though the usual deadline has passed.

Please let me know by 6:00 P.M. today.

Gwen Adair` }], [
    ['cross', 3, 'Which tour did Ms. Tanabe most likely book?', ['Island Day', 'Sunset Cruise', 'Market Morning', 'Old Port Walk'], 'Repas complet (lunch), retour avant 17 h, et un bateau : seule Island Day convient.', ['Dîner au coucher du soleil : trop tard.', 'Dégustations, pas de repas complet ; c’est la solution de remplacement.', 'Aucun repas.'], 'Appliquez les critères de l’e-mail au tableau, puis confirmez avec le troisième document (« small boats »).'],
    ['cross', 2, 'What is true about Ms. Tanabe’s group?', ['It qualifies for a discount.', 'It includes two guides.', 'It is staying on an island.', 'It arrived on June 3.'], 'Douze personnes : seuil de dix dépassé.', ['Un seul guide, Paul.', 'Ils sont à l’hôtel.', 'Date de l’e-mail.'], 'Dès qu’un nombre de personnes apparaît, cherchez un seuil dans l’autre document.'],
    ['detail', 1, 'Why is a change necessary?', ['Because of weather conditions', 'Because a guide is ill', 'Because a tour is full', 'Because a payment arrived late'], '« strong winds are forecast ».', ['Non évoqué.', 'Non évoqué.', 'Non évoqué.'], 'winds → weather conditions.'],
    ['cross', 3, 'How does the offer in the second e-mail differ from the usual policy?', ['A refund is available less than 48 hours in advance.', 'A discount applies to small groups.', 'A meal is provided for free.', 'A tour can be shortened at the customer’s request.'], 'E-mail envoyé la veille ; la règle normale impose 48 h.', ['Le groupe compte douze personnes.', 'Non évoqué.', 'Non évoqué.'], '« even though the usual deadline has passed » renvoie à la règle du document 1.'],
    ['inference', 2, 'Who most likely is Ms. Adair?', ['An employee of a tour company', 'An official from the harbor authority', 'A hotel manager', 'A market vendor'], 'Elle écrit au nom de Harbor City Tours.', ['Elle cite l’autorité portuaire.', 'Non évoqué.', 'Elle recommande le marché.'], 'Regardez la ligne « From » avant la signature.'],
  ]),
  g(14, 'Trois documents', [
    { kind: 'Communiqué', title: 'Tellis Electronics Opens Training Academy', body: `SEOUL (August 1). Tellis Electronics will open a training academy for repair technicians on October 1. Over a twelve-week program, students will learn to repair phones, tablets, and home appliances. Courses will be free for anyone who agrees to work at a Tellis service center for one year afterward. "We repaired 40 percent more devices last year than the year before," said Vice President Min-ji Seo. "We simply cannot hire skilled people fast enough."` },
    { kind: 'Formulaire', title: 'Tellis Academy: Application', table: [['Name', 'Dae-jung Han'], ['Current job', 'Bicycle mechanic'], ['Preferred specialization', 'Home appliances'], ['Payment option', 'Free (service agreement)'], ['Preferred location after training', '1. Busan  2. Daegu']] },
    { kind: 'Lettre', meta: ['Dae-jung Han', 'December 18'], body: `Dear Mr. Han,

Congratulations on completing the program. Your instructors were particularly struck by your patience with customers during the practice sessions.

We are pleased to offer you a position at our Daegu service center, starting January 8. Our Busan center does not have an opening in your specialization at the moment, but you may apply for a transfer after six months.

Please sign the enclosed contract and return it by December 28.

Soo-jin Bae, Human Resources` }], [
    ['detail', 2, 'Why did Tellis Electronics open the academy?', ['To meet a growing need for technicians', 'To sell more appliances', 'To replace older employees', 'To attract students from other countries'], '+40 % de réparations et recrutement trop lent.', ['Non évoqué.', 'Non évoqué.', 'Non évoqué.'], 'La citation d’un dirigeant donne souvent la raison profonde.'],
    ['cross', 3, 'What has Mr. Han agreed to do?', ['Work for Tellis for a year', 'Pay for his training over time', 'Teach a class', 'Move to Seoul'], 'Option « Free (service agreement) » = un an dans un centre, d’après le communiqué.', ['Il a choisi l’option gratuite.', 'Non évoqué.', 'Seoul est le lieu du communiqué.'], 'Le formulaire donne l’option, le communiqué en donne les conditions.'],
    ['cross', 3, 'What is indicated about the Busan center?', ['It was Mr. Han’s first choice.', 'It is about to close.', 'It repairs only phones.', 'It is larger than the Daegu center.'], 'Formulaire : « 1. Busan ».', ['Non évoqué.', 'Elle n’a pas de poste dans sa spécialité, c’est tout.', 'Non évoqué.'], 'Un nom propre présent dans deux documents : la réponse est au croisement.'],
    ['synonym', 2, 'In the letter, the word “struck” in paragraph 1 is closest in meaning to', ['impressed', 'hit', 'worried', 'delayed'], '« struck by your patience » = impressionnés.', ['Sens premier du verbe, impossible ici.', 'Contraire au ton élogieux.', 'Sans rapport.'], 'Le ton de la phrase (félicitations) élimine deux réponses.'],
    ['inference', 3, 'What type of device will Mr. Han most likely repair in Daegu?', ['Washing machines', 'Bicycles', 'Mobile phones', 'Tablets'], 'Sa spécialité : « Home appliances » (électroménager).', ['Son ancien métier.', 'Autre spécialité de l’académie.', 'Autre spécialité de l’académie.'], 'home appliances → washing machines : du général au particulier.'],
  ]),
  g(15, 'Trois documents', [
    { kind: 'Annonce', title: 'Call for Speakers: Fielding Retail Forum', meta: ['November 14 and 15, Dublin'], body: `We invite proposals for 30-minute talks on one of the following themes:

• Track A: Store design
• Track B: Customer loyalty
• Track C: Supply chains
• Track D: Online sales

Proposals must be received by June 30. Speakers attend both days free of charge and receive a one-night hotel stay. Travel costs are not covered.` },
    { kind: 'E-mail', meta: ['To: Oscar Lindgren', 'From: Moira Flynn, Fielding Retail Forum', 'Date: July 19'], body: `Dear Mr. Lindgren,

Thank you for your proposal, "The Second Purchase: Why Shoppers Come Back." The committee found it original and well argued, and we would be delighted to include it.

Since we received more strong proposals than expected, we have had to shorten all talks by ten minutes. I hope this will not be a problem.

Please confirm by August 5, and let us know whether you need any special equipment.

Moira Flynn` },
    { kind: 'Programme', title: 'Fielding Retail Forum: Thursday, November 14', table: [['Time', 'Room 1', 'Room 2'], ['9:30', 'Opening remarks (D. Byrne)', ''], ['10:00', 'Windows That Sell (P. Aguilar)', 'From Port to Shelf (J. Weiss)'], ['11:00', 'The Second Purchase (O. Lindgren)', 'One-Click Checkout (S. Mehta)'], ['12:00', 'Lunch', 'Lunch']] }], [
    ['cross', 3, 'For which track did Mr. Lindgren most likely submit his proposal?', ['Track B', 'Track A', 'Track C', 'Track D'], 'Le titre parle des acheteurs qui reviennent : fidélité client.', ['Aménagement de magasin : c’est « Windows That Sell ».', 'Logistique : c’est « From Port to Shelf ».', 'Vente en ligne : c’est « One-Click Checkout ».'], 'Reformulez le titre en un mot-clé (loyalty) avant de chercher.'],
    ['cross', 3, 'How long will Mr. Lindgren’s talk be?', ['20 minutes', '30 minutes', '40 minutes', '60 minutes'], '30 minutes annoncées, moins 10.', ['Durée d’origine, avant le changement.', 'On raccourcit, on ne rallonge pas.', 'Écart entre deux créneaux du programme.'], '« shorten… by ten minutes » = de dix ; « to ten » = à dix.'],
    ['detail', 2, 'What do speakers have to pay for?', ['Transportation', 'Admission', 'Equipment', 'All hotel nights'], '« Travel costs are not covered ».', ['« free of charge ».', 'On leur demande simplement leurs besoins.', 'Une nuit est offerte.'], 'travel costs → transportation.'],
    ['detail', 2, 'Why were the talks shortened?', ['There were many good proposals.', 'A room became unavailable.', 'The forum was reduced to one day.', 'Speakers complained.'], '« more strong proposals than expected ».', ['Non évoqué.', 'Toujours deux jours.', 'Non évoqué.'], 'since = puisque : la cause est en tête de phrase.'],
    ['cross', 2, 'Who will speak at the same time as Mr. Lindgren?', ['S. Mehta', 'P. Aguilar', 'J. Weiss', 'D. Byrne'], 'À 11 h, en salle 2.', ['10 h, salle 1.', '10 h, salle 2.', '9 h 30.'], 'Tableau : trouvez la ligne, puis lisez l’autre colonne.'],
  ]),
];
