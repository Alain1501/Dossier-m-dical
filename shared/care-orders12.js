/* Ordonnances rédigées, lot 12 : maladies chroniques cardiovasculaires, métaboliques, rhumatologiques et neurologiques. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, ord = U.ord, o = U.o, re = U.re, F = U.F, H = U.H;

  ord('insuffisance-cardiaque', function () {
    return { lettre: [o('Cardiologie : bilan initial et échocardiographie', F, { note: 'Suspicion ou diagnostic d\'insuffisance cardiaque chronique : ECG, NT-proBNP et biologie complète, puis consultation de cardiologie.' }),
      o('Réadaptation cardiaque, en SSR ou à domicile', F, { note: 'Activité physique supervisée, 30 minutes par jour (20 minutes 3 fois par semaine au minimum).' })] };
  });

  ord('coronaropathie', function (c) {
    const r = { lettre: [o('Cardiologie : bilan initial du syndrome coronarien chronique, échocardiographie, suivi annuel', F, { note: 'Avis cardiologique pour le bilan initial. Toute revascularisation relève du cardiologue.' }),
      o('Réadaptation cardiaque', F, { note: 'Systématique après un syndrome coronarien.' })], imagerie: [] };
    if (c.has('coronaropathie')) r.imagerie.push(o('Écho-doppler des troncs supra-aortiques et de l\'aorte abdominale, avec mesure de l\'index de pression systolique', F, { note: 'Coronaropathie confirmée : recherche d\'une atteinte athéromateuse étagée.' }));
    return r;
  });

  ord('aomi', function (c) {
    const r = { imagerie: [], lettre: [], kine: [] };
    r.imagerie.push(o('Mesure de l\'index de pression systolique (IPS), avec index de pression au gros orteil si IPS supérieur à 1,4', F, { note: 'Diagnostic si IPS inférieur ou égal à 0,9. À renouveler tous les 5 ans chez les patients à risque.' }));
    r.lettre.push(o('Cardiologie ou médecine vasculaire', F, { note: 'Suivi spécialisé de l\'artériopathie. Ischémie aiguë d\'orteil ou de membre : urgence.' }));
    if (c.has('aomi')) r.kine.push(o('Réadaptation vasculaire : programme de marche supervisée', F, { sessions: 30, note: 'Artériopathie symptomatique avec claudication.' }));
    return r;
  });

  ord('obesite', function (c) {
    const r = { lettre: [], bio: [] };
    const imc = c.bmi;
    if (imc != null && imc >= 50) r.lettre.push(o('Centre spécialisé de l\'obésité', F, { note: 'IMC de 50 kg/m² ou plus.' }));
    else if (imc != null && imc >= 35) r.lettre.push(o('Nutritionniste (niveau 2)', F, { note: 'IMC de 35 à 49 kg/m² avec comorbidité déséquilibrée ou retentissement. Chirurgie bariatrique à discuter si IMC de 40 ou plus, ou 35 avec comorbidité améliorable, après échec des prises en charge.' }));
    if (re(/echec|6 mois|12 mois/)(c)) r.lettre.push(o('Nutritionniste', F, { note: 'Échec de la prise en charge à 6-12 mois.' }));
    return r;
  });

  ord('irc', function (c) {
    const r = { lettre: [], bio: [] };
    r.bio.push(o('Créatininémie avec DFG estimé et rapport albuminurie/créatininurie', F, { note: 'Confirmation à 3 mois et suivi annuel.' }));
    const d = c.egfr && c.egfr.value;
    if ((d != null && d < 45) || re(/albuminurie|rapide|declin|hematurie|non controlee|complication/)(c)) r.lettre.push(o('Néphrologie', F, { note: 'DFG inférieur à 45 mL/min/1,73 m² (20 chez le sujet âgé), albuminurie, déclin rapide, complication, hypertension non contrôlée, ou étiologie autre que diabète ou hypertension.' }));
    return r;
  });

  ord('saos', function () {
    return { lettre: [o('Pneumologie ou médecin du sommeil : polygraphie, ventilation par PPC ou orthèse d\'avancée mandibulaire', F, { note: 'La prise en charge du syndrome d\'apnées du sommeil relève exclusivement du spécialiste. PPC utilisée au moins 4 heures par nuit pour être remboursée.' })] };
  });

  ord('polyarthrite', function () {
    return { lettre: [o('Rhumatologie, dans les 6 semaines', F, { urgency: 'rapide', note: 'Bilan biologique et radiographies prescrits d\'emblée. Traitement systématique dès le diagnostic.' })],
      kine: [o('Kinésithérapie : exercices dynamiques et rééducation fonctionnelle des mains et des articulations atteintes', F, { sessions: 20, note: 'Ergothérapie et balnéothérapie associées selon le retentissement.' })] };
  });

  ord('spondylarthrite', function () {
    return { lettre: [o('Rhumatologie', F, { note: 'Spondylarthrite suspectée ou confirmée : confirmation diagnostique et traitement de fond.' })],
      kine: [o('Kinésithérapie : exercices d\'extension rachidienne et d\'entretien de la mobilité', F, { sessions: 20, note: 'Physiothérapie et ergothérapie associées selon le retentissement.' })] };
  });

  ord('fibromyalgie', function () {
    return { kine: [o('Activité physique adaptée, avec bilan-diagnostic kinésithérapique', F, { sessions: 12, note: 'Socle du traitement de la fibromyalgie. À défaut, consultation de médecine physique et de réadaptation ou de douleur chronique.' })],
      lettre: [o('Rhumatologie, médecine interne, algologie ou médecine physique', F, { note: 'Doute diagnostique ou inefficacité des soins.' })] };
  });

  ord('alzheimer', function (c) {
    const r = { lettre: [o('Centre mémoire, neurologie ou gériatrie : bilan spécialisé et annonce diagnostique', F, { note: 'Le diagnostic et l\'annonce de démence sont spécialisés.' })], kine: [] };
    if (c.has('demence') || re(/langage|deglutition|aphasie|fausses routes/)(c)) r.kine.push(o('Orthophonie : rééducation du langage et de la déglutition', F, { sessions: 20, note: 'Troubles du langage ou de la déglutition.' }));
    return r;
  });

  ord('scoliose', function (c) {
    const r = { kine: [], lettre: [], imagerie: [] };
    r.kine.push(o('Kinésithérapie : entretien de la mobilité et renforcement des muscles du tronc', F, { sessions: 20, note: 'Maintien de la kinésithérapie pour prévenir les complications. Activité physique adaptée régulière.' }));
    if (re(/cobb|evolutive|aggrav|corset|chirurg/)(c)) r.lettre.push(o('Chirurgie orthopédique pédiatrique : corset ou plâtre de dérotation, chirurgie', F, { note: 'Angle de Cobb de 25 degrés ou plus et évolutif, ou de 30 ou plus et stable.' }));
    return r;
  });

  ord('cryptorchidie', function () {
    return { lettre: [o('Chirurgie pédiatrique : orchidopexie', F, { note: 'Première consultation avant 6 mois, chirurgie idéalement avant 1 an et toujours avant 2 ans. Surveillance du testicule pendant un an après l\'opération.' })] };
  });

  ord('horton', function () {
    return { lettre: [o('Rhumatologie ou médecine interne, en semi-urgence', F, { urgency: 'urgent', note: 'Suspicion de maladie de Horton : urgence diagnostique et thérapeutique. Hospitalisation en urgence en cas de signe visuel pour méthylprednisolone intraveineuse.' })] };
  });

  return C;
});
