/* Ordonnances rédigées, lot 4 : pédiatrie, urologie, neurologie, cancers, gynécologie. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;

  ord('kawasaki', function () {
    return { lettre: [o('Urgences pédiatriques', F, { urgency: 'urgent', note: 'Toute suspicion de maladie de Kawasaki : immunoglobulines intraveineuses le plus tôt possible. Transfert par le SAMU vers une réanimation en cas de choc.' })] };
  });

  rx('phimosis', [
    { when: function (c) { return c.male && c.years != null && c.years >= 8; },
      label: 'Dermocorticoïde de classe forte, crème', kind: 'free', text: '1 à 2 applications par jour sur le prépuce avec manœuvres douces de rétraction, pendant 6 à 8 semaines',
      note: 'Phimosis après 8 ans. Jamais de rétraction forcée. Spécialité à choisir selon le tableau des dermocorticoïdes de la fiche. Chirurgie réservée aux phimosis résistants.', src: F },
  ]);
  ord('phimosis', function (c) {
    const r = { lettre: [], avoid: [{ text: 'Phimosis du nouveau-né physiologique : ne pas manipuler (risque de paraphimosis). Aucune prise en charge avant 7 à 8 ans. Jamais de manœuvre de rétraction forcée.', source: F }] };
    if (re(/resistan|echec|paraphimosis|balanite recidivante|infections? urinaires? recidivantes?/)(c)) r.lettre.push(o('Chirurgie urologique ou pédiatrique : posthectomie', F, { note: 'Phimosis résistant aux dermocorticoïdes ou paraphimosis.' }));
    return r;
  });

  ord('parkinson', function (c) {
    const r = { lettre: [], kine: [], avoid: [{ text: 'Aucun examen complémentaire nécessaire au diagnostic. Rechercher d\'abord une cause iatrogène (neuroleptiques, antiémétiques antidopaminergiques).', source: F }] };
    r.lettre.push(o('Neurologie', F, { note: 'Le diagnostic de maladie de Parkinson relève du neurologue. IRM cérébrale seulement si suspicion de syndrome parkinsonien vasculaire ou dégénératif atypique.' }));
    if (re(/diagnostic|confirm|suivi|equilibre|marche|chute|raideur/)(c) || c.has('parkinson')) {
      r.kine.push(o('Kinésithérapie : marche, équilibre, assouplissements et prévention des chutes', F, { sessions: 20, note: 'Aucune technique n\'a de supériorité démontrée. Non médicamenteux toujours associé au traitement.' }));
      r.kine.push(o('Orthophonie : voix, micrographie et déglutition', F, { sessions: 20, note: 'Selon les troubles présents. Ergothérapie à discuter.' }));
    }
    return r;
  });

  ord('cancer-sein-depistage', function (c) {
    const r = { imagerie: [], lettre: [] };
    if (c.female && c.years != null && c.years >= 50 && c.years <= 74) r.imagerie.push(o('Mammographie bilatérale de dépistage, tous les 2 ans', F, { note: 'Dépistage organisé de 50 à 74 ans. Vérifier la participation dans le dossier.' }));
    if (re(/masse|nodule|anomalie|lesion|ecoulement|retraction|adenopathie/)(c)) {
      r.imagerie.push(o('Mammographie et échographie mammaire bilatérales', F, { urgency: 'rapide', note: 'Bilan initial devant une lésion du sein.' }));
      r.lettre.push(o('Sénologie', F, { urgency: 'rapide', note: 'Avis sénologique après le bilan d\'imagerie.' }));
    }
    return r;
  });

  ord('cancer-colorectal-orient', function (c) {
    const r = { bio: [], lettre: [] };
    if (c.years != null && c.years >= 50 && c.years <= 74 && !re(/saignement|rectorragie|melena|anemie|alternance|masse|amaigrissement/)(c))
      r.bio.push(o('Test immunologique fécal de dépistage, tous les 2 ans', F, { note: 'Dépistage organisé de 50 à 74 ans chez un patient asymptomatique à risque modéré, sans coloscopie dans les 5 ans.' }));
    if (re(/saignement|rectorragie|melena|anemie|alternance|masse|amaigrissement|syndrome rectal|symptome/)(c))
      r.lettre.push(o('Gastro-entérologie : coloscopie diagnostique', F, { urgency: 'rapide', note: 'Symptômes persistants évocateurs de cancer colorectal : rectorragies, méléna, trouble du transit alterné, douleur ou masse abdominale, altération de l\'état général, anémie ferriprive.' }));
    return r;
  });

  rx('allaitement', [
    { when: function (c) { return c.female && re(/abces/)(c) && !re(/collecte/)(c); },
      label: 'Pristinamycine 500 mg', sub: 'pristinamycine', strength: '500 mg', posoInput: '2 x 3/j', text: '1 g trois fois par jour (maximum 100 mg/kg/j)',
      note: 'Abcès du sein non collecté, après échographie mammaire en urgence. Durée hors fiche, à valider. Nouvelle échographie si persistance.', src: F },
    { when: function (c) { return c.female && re(/candidose|mycose|mamelon/)(c); },
      label: 'Éconazole, application sur le mamelon', kind: 'free', text: '3 applications par jour après les tétées', note: 'Candidose du mamelon. Pas de violet de gentiane. Si persistance à 3 semaines, avis pour amphotéricine B.', src: F },
  ]);
  ord('allaitement', function (c) {
    const r = { imagerie: [], lettre: [], avoid: [{ text: 'Ne pas utiliser la bromocriptine. Vérifier chaque médicament sur le CRAT. Pas de violet de gentiane.', source: F }] };
    if (re(/abces|masse|tension douloureuse|rougeur/)(c)) r.imagerie.push(o('Échographie mammaire en urgence', F, { urgency: 'rapide', note: 'Suspicion d\'abcès du sein.' }));
    if (re(/collecte/)(c)) r.lettre.push(o('Chirurgie : ponction-aspiration à l\'aiguille fine, ou incision et drainage', F, { urgency: 'urgent', note: 'Abcès du sein collecté.' }));
    return r;
  });

  rx('post-partum', [
    { when: function (c) { return c.female && (c.has('cesarienne') || re(/cesarienne/)(c)); },
      label: 'Bas de contention veineuse (classe 2)', kind: 'free', text: 'À porter dans la journée pendant 7 à 14 jours', note: 'Contention systématique après césarienne. Héparine de bas poids moléculaire à dose préventive 7 à 14 jours (6 semaines si facteurs multiples) si risque thromboembolique élevé ou plusieurs facteurs mineurs.', src: F },
  ]);
  ord('post-partum', function (c) {
    const r = { lettre: [], avoid: [] };
    r.lettre.push(o('Consultation postnatale à 6 à 8 semaines (gynécologue ou sage-femme)', F, { note: 'Dépistage de la dépression postnatale par PHQ-2 ou EPDS. Contraception possible dans les 21 jours (implant) ou DIU à la consultation postnatale.' }));
    return r;
  });

  return C;
});
