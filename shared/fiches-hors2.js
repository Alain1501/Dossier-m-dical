/*
 * Motifs fréquents sans fiche dans la bibliothèque RecoMédicales, partie 2 : signes de gravité et bilan de base, sans posologie.
 * Contenu HORS FICHE (pratique clinique courante) : à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesHors2) return C;
  C._fichesHors2 = true;
  const H = ' Hors fiche, à valider.';
  const step = function (phase, title, text, exam) { return { phase: phase, title: title, key: title.slice(0, 18), text: text + H, exam: exam }; };
  const alert = function (sev, title, text, when) { return { sev: sev, title: title, text: text + H, when: when, key: title.slice(0, 18) }; };
  function F(id, label, match, o) {
    const x = o || {};
    C.fiche({ id: id, label: label + ' (hors fiche)', lib: null, noTitle: true, match: match, when: x.when, alerts: x.alerts || [], steps: x.steps || [], rx: [] });
  }

  F('h2-acouphenes', 'Acouphènes, bourdonnements', [/acouphene/, /bourdonnements?/, /sifflements? d oreille/],
    { alerts: [alert('warning', 'Acouphène à explorer', 'Acouphène unilatéral, pulsatile, associé à une surdité brusque, des vertiges ou un déficit neurologique : avis ORL urgent et imagerie (IRM des angles ponto-cérébelleux).')],
      steps: [step('examens', 'Bilan', 'Otoscopie, audiométrie, revue des traitements ototoxiques (aspirine à forte dose, aminosides, diurétiques de l\'anse, quinine), tension, bruit, stress et sommeil.', ['Audiométrie'])] });
  F('h2-bradycardie', 'Bradycardie, arythmie, souffle', [/bradycardie/, /arythmie/, /souffle (au )?coeur/, /souffle cardiaque/, /pouls irregulier/, /extrasystoles?/],
    { alerts: [alert('danger', 'Signes de gravité', 'Syncope, douleur thoracique, dyspnée, hypotension, fréquence < 40/min ou > 150/min : urgence.')],
      steps: [step('examens', 'Bilan de base', 'ECG, ionogramme, TSH, revue des traitements (bêtabloquant, digoxine, amiodarone, vérapamil, diltiazem, anticholinestérasiques) ; souffle : échocardiographie si organique, diastolique ou associé à des signes fonctionnels.', ['Électrocardiogramme', 'Ionogramme sanguin', 'TSH', 'Échocardiographie'])] });
  F('h2-deuil', 'Deuil, choc émotionnel', [/deuil/, /perte d un proche/, /choc emotionnel/, /evenement traumatique/],
    { alerts: [alert('warning', 'Risque suicidaire', 'Évaluer systématiquement les idées suicidaires, l\'isolement et les antécédents. Deuil compliqué ou évolution dépressive au-delà de 6 à 12 mois : prise en charge spécialisée.')],
      steps: [step('conseil', 'Accompagnement', 'Écoute, soutien, repères sur l\'évolution normale du deuil, arrêt de travail court si besoin, réseau de soutien (associations). Éviter la prescription systématique d\'anxiolytiques ou d\'hypnotiques.')] });
  F('h2-phobie', 'Phobie, agoraphobie, anxiété sociale', [/phobie/, /agoraphobie/, /anxiete sociale/, /peur de/],
    { steps: [step('conseil', 'Prise en charge', 'Thérapie cognitivo-comportementale en première intention (exposition progressive). ISRS en cas d\'échec ou d\'intensité sévère. Éviter les benzodiazépines au long cours. Rechercher dépression, addictions associées et retentissement.')] });
  F('h2-neurodev', 'Retard de langage, autisme, trouble du développement', [/retard de langage/, /autisme/, /\btsa\b/, /retard (psychomoteur|de developpement)/, /ne parle pas/, /trouble du developpement/],
    { when: function (c) { return c.child || c.infant; },
      alerts: [alert('warning', 'Signes d\'alerte du développement', 'Absence de babillage à 12 mois, de mots à 18 mois, de phrases à 24-30 mois, perte d\'acquisitions, absence de contact visuel ou de pointage : orienter sans attendre vers la plateforme de coordination et d\'orientation (PCO) et faire un bilan auditif.')],
      steps: [step('examens', 'Bilan', 'Audition (audiométrie), vision, examen neurologique, courbe de croissance et périmètre crânien, questionnaire M-CHAT dès 18-24 mois. Ne pas attendre le diagnostic pour débuter les rééducations (orthophonie, psychomotricité). Notifier à la MDPH si besoin.', ['Audiométrie'])] });
  F('h2-enuresie', 'Énurésie', [/enuresie/, /pipi au lit/, /mouille son lit/],
    { when: function (c) { return c.child; },
      steps: [step('conseil', 'Prise en charge', 'Avant 5 ans : normal. Au-delà : mesures hygiéno-diététiques (boissons réparties, mictions régulières, éviter la constipation), calendrier mictionnel, bandelette urinaire et glycémie si polyurie ou énurésie secondaire. Alarme (conditionnement) en première intention ; desmopressine selon la forme.', ['Bandelette urinaire'])] });
  F('h2-coliques', 'Coliques et pleurs du nourrisson', [/colique/, /pleurs? du nourrisson/, /pleure beaucoup/, /bebe qui pleure/],
    { when: function (c) { return c.infant || c.neonate; },
      alerts: [alert('danger', 'Pleurs inhabituels', 'Fièvre, vomissements verdâtres, refus de boire, selles sanglantes, ballonnement, léthargie, pâleur ou accès de pleurs paroxystiques avec pâleur (invagination) : urgence pédiatrique.')],
      steps: [step('conseil', 'Rassurer et accompagner', 'Examen complet, courbe de poids normale : pas de traitement spécifique, portage, environnement calme. Ne jamais secouer un nourrisson ; soutenir les parents épuisés.')] });
  F('h2-dents', 'Poussée dentaire', [/poussee dentaire/, /dents? de lait/, /percee dentaire/],
    { when: function (c) { return c.infant || c.child; },
      steps: [step('conseil', 'Conseils', 'Éruption physiologique entre 6 mois et 3 ans : anneau de dentition réfrigéré, massage des gencives, paracétamol si besoin. La fièvre élevée n\'est pas expliquée par les dents. Éviter les gels anesthésiques locaux. Premier bilan bucco-dentaire à 3 ans.')] });
  F('h2-scarlatine', 'Scarlatine', [/scarlatine/, /exanthème streptococcique/],
    { steps: [step('traitement', 'Prise en charge', 'Infection à streptocoque A : test rapide d\'orientation diagnostique ou prélèvement, traitement antibiotique (amoxicilline 6 jours chez l\'enfant selon les recommandations), éviction scolaire jusqu\'à 48 heures de traitement. Signes de gravité : rhumatisme articulaire aigu, glomérulonéphrite.')] });
  F('h2-piqure', 'Piqûre d\'insecte', [/piqure d insecte/, /piqure de guepe/, /piqure d abeille/, /piqure de moustique/, /piqure d araignee/, /piqure de tique/],
    { alerts: [alert('danger', 'Réaction allergique générale', 'Urticaire diffus, œdème de la face ou de la langue, gêne respiratoire, malaise : adrénaline intramusculaire et appel du 15.')],
      steps: [step('traitement', 'Prise en charge', 'Retrait du dard si présent, désinfection, froid local, dermocorticoïde de classe forte sur piqûre inflammatoire. Allergie connue : trousse d\'urgence et avis allergologique. Piqûre de tique : surveiller 4 à 6 semaines l\'apparition d\'un érythème migrant (antibiotique) ; pas de sérologie systématique.')] });
  F('h2-allergie-alim', 'Allergie alimentaire', [/allergie alimentaire/, /allergie (aux|a l|au) (arachide|noix|lait|oeuf|poisson|crustaces?|ble|soja)/, /intolerance alimentaire/],
    { alerts: [alert('danger', 'Anaphylaxie', 'Urticaire, œdème, gêne respiratoire, hypotension après un aliment : adrénaline intramusculaire et appel du 15. Prescrire un stylo d\'adrénaline auto-injectable et expliquer son usage si allergie sévère.')],
      steps: [step('orientation', 'Bilan', 'Éviction ciblée sur l\'aliment suspect, avis allergologique (tests cutanés, IgE spécifiques, test de provocation orale). Éviter les régimes d\'éviction larges sans diagnostic.')] });
  F('h2-naevus', 'Grain de beauté, naevus', [/grain de beaute/, /naevus/, /nevus/, /lesion pigmentee/, /tache brune/],
    { alerts: [alert('warning', 'Règle ABCDE', 'Asymétrie, bords irréguliers, couleurs multiples, diamètre > 6 mm, évolution récente, lésion différente des autres (« vilain petit canard »), saignement, prurit : dermoscopie et exérèse à but diagnostique avec analyse histologique, avis dermatologique rapide.')],
      steps: [step('conseil', 'Prévention', 'Protection solaire, examen cutané complet annuel si nombreux naevus, antécédent de mélanome ou phototype clair. Auto-examen mensuel.')] });
  F('h2-carcinome-cutane', 'Carcinome cutané, kératose actinique', [/carcinome basocellulaire/, /carcinome epidermoide cutane/, /keratose actinique/, /\bcbc\b/, /lesion croutelleuse/],
    { alerts: [alert('warning', 'Lésion cutanée suspecte', 'Lésion persistante, perlée, ulcérée, croûteuse ou bourgeonnante sur zone photo-exposée : biopsie ou exérèse et avis dermatologique. Carcinome épidermoïde : bilan d\'extension selon la taille et le siège. Kératose actinique : traitement dermatologique (cryothérapie, topiques) et protection solaire.')] });
  F('h2-lichen', 'Lichen, pityriasis', [/lichen/, /pityriasis/],
    { steps: [step('orientation', 'Orientation', 'Lichen plan : prurit, papules violacées, rechercher hépatite C et médicaments inducteurs. Lichen scléreux génital : corticoïde très fort et surveillance (risque de cancer). Pityriasis rosé : bénin, guérison en 6 à 8 semaines ; pityriasis versicolor : antifongique topique. Avis dermatologique si doute ou biopsie.')] });
  F('h2-cors', 'Cors, durillons, callosités', [/\bcors?\b/, /durillons?/, /callosites?/, /oeil de perdrix/],
    { alerts: [alert('warning', 'Pied à risque', 'Diabète ou artériopathie : examen des pieds, grade de risque podologique, consultation podologique et chaussage adapté, aucune automédication kératolytique.', function (c) { return c.has('dt1') || c.has('dt2') || c.has('aomi'); })],
      steps: [step('traitement', 'Prise en charge', 'Supprimer l\'appui (chaussage adapté, orthèse), kératolytiques doux (urée, acide salicylique) en l\'absence de diabète, soins de pédicurie.')] });
  F('h2-escarre', 'Escarre', [/escarre/, /plaie de pression/],
    { alerts: [alert('warning', 'Escarre', 'Décharge complète, support adapté, dénutrition à traiter (protéines, vitamines), évaluation de la profondeur ; signes d\'infection (cellulite, odeur, fièvre) ou os exposé : avis spécialisé.')] });
  F('h2-abces', 'Abcès cutané, furoncle', [/abces/, /furoncle/, /anthrax/],
    { alerts: [alert('warning', 'Abcès', 'Collecté : incision-drainage, c\'est le traitement principal. Antibiotique si diffusion, fièvre, immunodépression, diabète, localisation du visage ou de l\'aine. Abcès récidivants : portage de staphylocoque doré, décolonisation, diabète à dépister.')] });
  F('h2-fibrome', 'Fibrome utérin, kyste ovarien', [/fibrome/, /myome/, /kyste (de l )?ovarien/, /kyste ovarien/],
    { when: function (c) { return c.female; },
      alerts: [alert('danger', 'Douleur pelvienne aiguë', 'Douleur pelvienne brutale (torsion d\'annexe, rupture de kyste), fièvre, β-hCG positif ou possible : urgence gynécologique.')],
      steps: [step('examens', 'Bilan', 'Échographie pelvienne endovaginale. Fibrome : traiter selon les symptômes (ménorragies, douleur, compression), bilan de carence en fer. Kyste fonctionnel : contrôle à 6 à 12 semaines ; kyste suspect (végétations, cloisons épaisses, ménopause) : IRM et avis spécialisé.', ['Échographie pelvienne', 'NFS', 'Ferritine'])] });
  F('h2-frottis', 'Frottis, dépistage du col de l\'utérus', [/frottis/, /depistage du col/, /test hpv/, /col de l uterus/],
    { when: function (c) { return c.female; },
      steps: [step('suivi', 'Dépistage', 'Dépistage organisé de 25 à 65 ans : cytologie tous les 3 ans de 25 à 29 ans après deux examens normaux à un an, puis test HPV tous les 5 ans de 30 à 65 ans. Femme non à jour : prélèvement lors de la consultation.')] });
  F('h2-sein', 'Boule au sein, mastite', [/boule au sein/, /nodule du sein/, /masse mammaire/, /mastite/, /ecoulement mamelonnaire/, /douleur mammaire/],
    { when: function (c) { return c.female || c.male; },
      alerts: [alert('warning', 'Anomalie mammaire', 'Nodule palpable, écoulement sanglant ou unilatéral, rétraction cutanée ou du mamelon, adénopathie axillaire : imagerie dans les meilleurs délais (échographie et mammographie), avis spécialisé si ACR 4 ou 5. Mastite d\'allaitement : poursuivre l\'allaitement ou le drainage, antibiotique si fièvre persistante ou abcès.')],
      steps: [step('examens', 'Bilan', 'Examen clinique des seins et des aires ganglionnaires, antécédents familiaux, imagerie selon l\'âge (échographie avant 40 ans, mammographie associée après 40 ans).', ['Échographie mammaire', 'Mammographie'])] });
  F('h2-fausse-couche', 'Fausse couche, saignement de début de grossesse', [/fausse couche/, /saignements? (de debut de grossesse|pendant la grossesse)/, /menace d avortement/, /grossesse arretee/],
    { when: function (c) { return c.female; },
      alerts: [alert('danger', 'Grossesse extra-utérine à éliminer', 'Saignement et douleur pelvienne en début de grossesse : β-hCG et échographie pelvienne en urgence ; choc, douleur intense ou malaise : appeler le 15.')],
      steps: [step('suivi', 'Prise en charge', 'Groupe sanguin et rhésus (immunoglobulines anti-D si rhésus négatif), soutien psychologique, arrêt de travail adapté, contraception à discuter après l\'épisode, investigation après 3 fausses couches consécutives.', ['β-hCG', 'Échographie pelvienne', 'Groupe sanguin et Rhésus'])] });
  F('h2-implant', 'Implant contraceptif', [/implant contraceptif/, /nexplanon/, /^implant$/],
    { when: function (c) { return c.female; },
      steps: [step('conseil', 'Implant', 'Contraception efficace pendant 3 ans (remplacement ou retrait au plus tard à 3 ans), saignements irréguliers fréquents, vérifier l\'absence de grossesse à la pose, interactions avec les inducteurs enzymatiques.')] });
  F('h2-sexualite-h', 'Troubles sexuels masculins', [/ejaculation precoce/, /baisse de libido/, /baisse du desir/, /trouble de l erection/],
    { when: function (c) { return c.male; },
      steps: [step('examens', 'Bilan', 'Rechercher un facteur vasculaire (diabète, hypertension, tabac, dyslipidémie), médicamenteux (antidépresseurs, bêtabloquants, thiazidiques), psychologique et hormonal (testostérone matinale si baisse de libido). Une dysfonction érectile peut annoncer un événement cardiovasculaire : évaluer le risque.', ['Glycémie à jeun', 'Bilan lipidique', 'Testostérone totale'])] });
  F('h2-phimosis', 'Phimosis', [/phimosis/, /balanite/, /paraphimosis/],
    { when: function (c) { return c.male; },
      alerts: [alert('danger', 'Paraphimosis', 'Gland œdématié et douloureux, prépuce rétracté impossible à ramener : urgence, réduction manuelle ou chirurgicale.', function (c) { return /paraphimosis/.test(c.motifText || ''); })],
      steps: [step('conseil', 'Prise en charge', 'Phimosis physiologique chez le petit garçon. Phimosis serré de l\'adulte ou de l\'enfant plus grand : dermocorticoïde local pendant 4 à 8 semaines ; balanite : toilette, antifongique ou antibiotique local ; chez le diabétique, rechercher une candidose. Avis chirurgical si échec ou lichen scléreux.')] });
  F('h2-testicule', 'Douleur testiculaire', [/douleur testiculaire/, /testicule douloureux/, /bourse douloureuse/, /bourses? gonflees?/, /torsion/, /orchite/, /epididymite/],
    { when: function (c) { return c.male; },
      alerts: [alert('danger', 'Torsion du cordon spermatique', 'Douleur testiculaire brutale chez le garçon ou l\'adulte jeune : urgence chirurgicale absolue (fenêtre de 6 heures), ne pas attendre l\'échographie si le doute est fort. Orchi-épididymite : ECBU, test IST chez le sujet jeune, traitement adapté.')] });
  F('h2-varicocele', 'Varicocèle, hernie inguinale, masse scrotale', [/varicocele/, /hernie inguinale/, /hydrocele/, /masse scrotale/, /boule (dans la bourse|au testicule)/],
    { when: function (c) { return c.male; },
      alerts: [alert('warning', 'Masse testiculaire', 'Nodule testiculaire dur, indolore : échographie scrotale en urgence relative et dosages (α-fœtoprotéine, β-hCG, LDH), avis urologique. Hernie douloureuse irréductible avec vomissements : étranglement, urgence chirurgicale.')] });
  F('h2-calcul', 'Calcul rénal', [/calcul renal/, /calcul urinaire/, /lithiase/, /colique nephretique/],
    { alerts: [alert('danger', 'Colique néphrétique compliquée', 'Fièvre, anurie, rein unique, insuffisance rénale, douleur non calmée par le traitement, grossesse : urgence hospitalière (drainage).')],
      steps: [step('examens', 'Bilan', 'Bandelette urinaire, ECBU, créatinine, scanner sans injection ou échographie. Antalgie : AINS en l\'absence de contre-indication, antispasmodiques inutiles. Prévention : diurèse > 2 litres par jour, alimentation équilibrée, bilan métabolique si récidive.', ['Bandelette urinaire', 'ECBU', 'Créatinine', 'Scanner abdomino-pelvien sans injection'])] });
  F('h2-retention', 'Rétention urinaire', [/retention urinaire/, /globe vesical/, /ne peut plus uriner/, /impossible d uriner/],
    { alerts: [alert('danger', 'Rétention aiguë d\'urine', 'Douleur sus-pubienne, envie impérieuse sans miction : sondage vésical ou cathéter sus-pubien, créatinine, recherche de la cause (adénome prostatique, médicament anticholinergique, constipation, infection, compression médullaire si signes neurologiques).')] });
  F('h2-psa', 'PSA élevé', [/psa (eleve|augmente|anormal)/, /elevation du psa/, /psa > ?4/],
    { when: function (c) { return c.male; },
      alerts: [alert('warning', 'PSA élevé', 'Contrôle après 6 semaines en l\'absence d\'infection, de sondage ou de rapport récent. PSA confirmé élevé ou toucher rectal suspect : IRM prostatique puis avis urologique pour les biopsies ciblées.')] });

  /* ---------- Fièvre de l'enfant et antalgiques des motifs hors fiche ---------- */
  F('h2-fievre-enfant', 'Fièvre de l\'enfant', [/fievre/, /febrile/, /temperature elevee/],
    { when: function (c) { return c.child && c.months != null && c.months >= 3; },
      alerts: [alert('danger', 'Signes de gravité chez l\'enfant fébrile', 'Purpura, raideur de nuque, geignement, détresse respiratoire, marbrures, somnolence ou hypotonie, refus de boire, déshydratation, convulsion prolongée : urgence, appeler le 15.')],
      steps: [step('conseil', 'Prise en charge', 'Chercher le foyer (ORL, pulmonaire, urinaire, cutané, digestif). La fièvre n\'est traitée que si elle est mal tolérée (inconfort) : paracétamol en première intention, découvrir l\'enfant, boissons fréquentes. Pas d\'alternance systématique de deux antipyrétiques. Consulter si fièvre au-delà de 3 jours, ou 48 heures avant 2 ans sans cause.')] });
  ['h2-fievre-enfant', 'h-fievre-adulte', 'h-plaie', 'h-brulure', 'h-dentaire', 'h-crampes', 'h-torticolis', 'h-epaule', 'h-tendinite', 'h-genou', 'h-masse'].forEach(function (id) {
    if (!C.paraRx) return;
    C.addSuggestion(id, function (ctx) {
      const out = C.paraRx(ctx).map(function (x) { return Object.assign({}, x, { text: x.text }); });
      if (['h-torticolis', 'h-epaule', 'h-tendinite', 'h-genou'].indexOf(id) >= 0 && C.ibuRx && !ctx.child) return out.concat(C.ibuRx(ctx));
      return out;
    });
  });
  return C;
});
