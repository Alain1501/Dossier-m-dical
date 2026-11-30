/*
 * Fiches de la bibliothèque transformées en conduites à tenir : santé mentale, addictologie.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesPsy) return C;
  C._fichesPsy = true;
  const R = 'recommandations/';
  const H = C.fh, fmt = H.fmt, lab = H.lab, dfg = H.dfg;

  /* ================== TROUBLE ANXIEUX GÉNÉRALISÉ ================== */
  C.fiche({
    id: 'tag', label: 'Anxiété, trouble anxieux généralisé, angoisse', lib: R + 'trouble-anxieux-generalise',
    match: [/anxiete/, /anxieux/, /angoisse/, /\btag\b/, /inquietude/, /nervosite/, /stress/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('benzodiazepine'); }, title: 'Benzodiazépine déjà en cours', text: 'Respecter 12 semaines au plus pour l\'anxiété, ne jamais associer deux benzodiazépines, doses de départ divisées par 2 après 65 ans. Benzodiazépines au long cours : avis psychiatrique.', key: 'bzd' },
      { sev: 'warning', when: function (c) { return c.has('depression'); }, title: 'Dépression associée', text: 'Comorbidité dépressive : traiter par antidépresseur, évaluer le risque suicidaire à chaque consultation.', key: 'dep' },
      { sev: 'info', when: function (c) { return c.pregnant; }, title: 'Grossesse', text: 'Fragilité : avis psychiatrique.', key: 'gross' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Critères du trouble anxieux généralisé et risque suicidaire', key: 'q', text: 'Inquiétudes permanentes sur au moins 2 thèmes, depuis plus de 6 mois, difficilement contrôlables. GAD-2 ou PHQ-4 pour le dépistage, GAD-7 pour le suivi (baisse de 5 points satisfaisante). Rechercher dépression, toxiques, alcool, caféine, hyperthyroïdie.' },
      { phase: 'examens', title: 'TSH si signes évocateurs', key: 'tsh', bio: { code: 'tsh', months: 12, label: 'TSH' }, text: 'Éliminer une cause organique d\'anxiété (hyperthyroïdie, anémie, hypoglycémie).', exam: ['TSH', 'NFS', 'Glycémie'] },
      { phase: 'conseils', title: 'Éducation, hygiène de vie, TCC', key: 'tcc', text: 'Arrêt des psychostimulants (café, tabac, alcool, toxiques), activité physique, hygiène du sommeil, relaxation. Psychothérapie cognitivo-comportementale (environ 12 séances), dispositif Mon soutien psy si trouble léger à modéré.' },
      { phase: 'traitement', title: 'Antidépresseur si forme sévère ou TCC impossible', key: 'isrs', text: 'ISRS ou IRSNA (duloxétine, venlafaxine LP), pleine dose au moins 8 semaines, poursuivi 6 à 12 mois après amélioration. Prévenir les jeunes du risque suicidaire en début de traitement.' },
      { phase: 'traitement', title: 'Traitement ponctuel des symptômes intenses', key: 'ponct', text: 'Benzodiazépine 2 à 4 semaines au plus (12 maximum) ou hydroxyzine ; propranolol si tachycardie.' },
      { phase: 'suivi', title: 'Suivi toutes les 2-4 semaines puis tous les 3-4 mois', key: 'suivi', text: 'GAD-7, risque suicidaire, comorbidités, toxiques, observance, grossesse. ALD n° 23 si trouble anxieux grave depuis plus d\'un an.' },
      { phase: 'orientation', title: 'Avis psychiatrique', key: 'psy', text: 'Adolescent ou jeune adulte, diagnostic incertain, comorbidité psychiatrique, grossesse, trouble sévère ou résistant, risque suicidaire, benzodiazépines au long cours.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.takes('isrs') && !c.takes('antidepresseur-autre') && !c.takes('benzodiazepine') && !c.pregnant && !(c.takes('avk') || c.takes('aod') || c.takes('antiagregant') || c.takes('ains')); },
        label: 'Sertraline 25 mg (début progressif)', sub: 'sertraline', strength: '25 mg', posoInput: '1 x 1/j pendant 1 mois',
        text: '25 mg par jour pendant 1 semaine, puis paliers de 25 à 50 mg toutes les 1 à 2 semaines (200 mg au maximum)',
        note: function (c) { return 'Pour une forme sévère ou si la TCC n\'est pas possible. Pleine dose 8 semaines au moins, poursuivi 6 à 12 mois après amélioration. Risque suicidaire en début de traitement' + (c.years < 25 ? ' (patient jeune : surveillance rapprochée)' : '') + '.'; } },
      { when: function (c) { return c.adult && c.takes('isrs') === false && (c.takes('avk') || c.takes('aod') || c.takes('antiagregant') || c.takes('ains')); },
        label: 'ISRS : risque hémorragique avec ' + 'anticoagulant, antiagrégant ou AINS', kind: 'info',
        text: 'Un ISRS majore le risque de saignement avec l\'anticoagulant, l\'antiagrégant ou l\'AINS en cours : peser le choix et prévoir une protection gastrique.' },
      { when: function (c) { return c.adult && !c.takes('benzodiazepine') && !c.pregnant && !c.has('bpco') && !c.has('saos') && !c.has('ethylisme') && c.years < 65; },
        label: 'Hydroxyzine 25 mg (symptômes intenses, ponctuel)', sub: 'hydroxyzine', strength: '25 mg', posoInput: '1 x 2/j pendant 7 jours',
        text: 'Selon la fiche : traitement ponctuel de quelques semaines au plus, en alternative à une benzodiazépine',
        note: 'Allonge le QT (éviter avec torsadogènes, bradycardie, hypokaliémie). Somnolence. Éviter après 65 ans.' },
    ],
  });

  /* ================== BENZODIAZÉPINES ================== */
  C.fiche({
    id: 'benzodiazepines', label: 'Benzodiazépines, sevrage, insomnie sous hypnotique', lib: R + 'benzodiazepines',
    match: [/benzodiazep/, /sevrage (de |des )?(bzd|benzo)/, /lexomil/, /xanax/, /tranxene/, /valium/, /zolpidem/, /stilnox/, /zopiclone/, /imovane/, /somnifere/, /lorazepam/, /temesta/, /bromazepam/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('benzodiazepine'); }, title: 'Benzodiazépine en cours : durée à contrôler', text: function (c) { return c.drugName('benzodiazepine') + '. Insomnie : 2 à 5 jours (occasionnelle) ou 2 à 3 semaines (transitoire) ; anxiété : 8 à 12 semaines au plus ; traitement de plus de 30 jours : proposer l\'arrêt.'; }, key: 'duree' },
      { sev: 'warning', when: function (c) { return c.senior && c.takes('benzodiazepine'); }, title: 'Benzodiazépine après 65 ans', text: 'Risque de chute et de confusion : doses d\'initiation divisées par 2 ; sevrage à proposer.', key: 'age' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Durée de prise et dépendance', key: 'q', text: 'Molécule, dose, durée (> 30 jours : sevrage à proposer), évaluation de la dépendance (ECAB), associations de plusieurs benzodiazépines (« il n\'y a pas lieu d\'associer deux benzodiazépines »), alcool.' },
      { phase: 'conseils', title: 'Intervention brève à chaque prescription', key: 'ib', text: 'Informer oralement et par écrit sur la durée du traitement, les modalités d\'arrêt et le risque de dépendance : réduit fortement les demandes de renouvellement.' },
      { phase: 'traitement', title: 'Décroissance progressive', key: 'decr', text: 'Diminuer de 25 % la première semaine avec consultation de suivi, puis paliers de 25 % toutes les 2 à 4 semaines en l\'absence de difficulté. L\'arrêt n\'est pas associé à une détérioration du sommeil.' },
      { phase: 'traitement', title: 'Molécule de référence', key: 'ref', text: 'Insomnie transitoire : oxazépam (sans interaction CYP3A4). Sevrage alcoolique : diazépam. Ordonnance sécurisée pour le zolpidem.' },
    ],
  });

  /* ================== ARRÊT DU TABAC ================== */
  C.fiche({
    id: 'tabac', label: 'Sevrage tabagique', lib: R + 'arret-tabac',
    match: [/tabac/, /fumer/, /sevrage tabagique/, /cigarette/, /nicotine/, /tabagisme/],
    alerts: [
      { sev: 'info', when: function (c) { return c.smoker && c.takes('avk'); }, title: 'AVK et arrêt du tabac', text: 'Contrôler l\'INR après l\'arrêt du tabac (variation de l\'effet de certains traitements : warfarine, clozapine, flécaïne, propranolol, théophylline).', key: 'avk' },
      { sev: 'info', when: function (c) { return c.smoker && (c.takes('antipsychotique') || c.takes('bronchodilatateur')); }, title: 'Traitement sensible à l\'arrêt du tabac', text: 'Clozapine, théophylline et propranolol : surveiller les taux au sevrage.', key: 'inter' },
      { sev: 'info', when: function (c) { return c.pregnant; }, title: 'Grossesse', text: 'Aucune limitation pour les substituts nicotiniques.', key: 'gross' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Fagerström simplifié et motivation', key: 'q', text: 'Cigarettes par jour (≤ 10, 11-20, 21-30, > 30) et délai de la première cigarette (< 5 min, 6-30, 31-60, > 60). Une cigarette ≈ 1 mg de nicotine. Dépistage et conseil d\'arrêt à chaque consultation ; prise en charge des substituts gratuite sur ordonnance.' },
      { phase: 'traitement', title: 'Substituts nicotiniques pour tous', key: 'tns', text: 'Moins de 20 cigarettes par jour : patch 14 mg/24 h 1 mois puis 7 mg 1 mois. 20 ou plus : patch 21 mg 1 mois, 14 mg 1 mois, 7 mg 1 mois. Toujours associer une forme orale en cas de manque (gomme 2 mg, comprimé, pastille, spray). Au moins 3 mois à dose efficace, 6 mois au plus. Aucune contre-indication.' },
      { phase: 'traitement', title: 'Varénicline si échec', key: 'vare', text: 'Échec des substituts et dépendance forte : varénicline (Champix) 1 mg × 2/j pendant 12 semaines, renouvelable une fois, 0,5 mg × 2/j si effets indésirables (nausées, cauchemars, insomnie).' },
      { phase: 'suivi', title: 'Suivi hebdomadaire puis mensuel pendant 3 à 6 mois', key: 'suivi', text: 'Consultations dédiées ; rechutes, anxiété, poids, suivi bucco-dentaire. Tabacologue en cas de rechutes répétées, poly-addiction ou comorbidité psychiatrique. Tabac Info Service 3989.' },
    ],
    rx: [
      { when: function (c) { return c.smoker && c.adult; },
        label: 'Patch nicotinique 21 mg/24 h', kind: 'free',
        text: '1 patch par jour le matin pendant 1 mois (si 20 cigarettes ou plus par jour), puis 14 mg pendant 1 mois, puis 7 mg pendant 1 mois ; changer de site chaque jour',
        note: 'Moins de 20 cigarettes par jour : commencer à 14 mg/24 h (1 mois) puis 7 mg (1 mois). Associer une forme orale en cas de manque.' },
      { when: function (c) { return c.smoker && c.adult; },
        label: 'Nicotine orale (gomme 2 mg)', kind: 'free', text: '1 gomme sans sucre en cas d\'envie de fumer, 8 à 12 par jour (30 au maximum)',
        note: 'Forme à associer au patch. Mâcher jusqu\'au goût puis placer entre gencive et joue. Doses plus fortes (4 mg) si dépendance élevée.' },
    ],
  });

  return C;
});
