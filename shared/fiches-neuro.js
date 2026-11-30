/*
 * Fiches de la bibliothèque transformées en conduites à tenir : neurologie, rhumatologie inflammatoire, mains.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesNeuro) return C;
  C._fichesNeuro = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const kg = function (c) { return c.weight ? c.weight.value : null; };

  /* ================== HORTON ================== */
  C.fiche({
    id: 'horton', label: 'Maladie de Horton (artérite à cellules géantes)', lib: R + 'arterite-cellules-geantes-horton',
    match: [/horton/, /cephalee.*temporal/, /temporal.*cephalee/, /artere temporale/, /arterite a cellules geantes/, /\bacg\b/, /cephalees? (temporales?|recentes?).*(50|age)/, /claudication de la machoire/, /douleur du cuir chevelu/],
    when: function (c) { return c.years >= 50; },
    alerts: [
      { sev: 'danger', when: function (c) { return mt(c, /vision|visuel|diplopie|cecite|amaurose/); }, title: 'Signe visuel : urgence', text: 'Symptômes visuels : hospitalisation en urgence, méthylprednisolone IV (ou prednisone 1 mg/kg/j à défaut).', key: 'visuel' },
      { sev: 'warning', when: function (c) { const r = c.bio('crp'); return r && r.value > 10 && mt(c, /cephal|temporal|machoire|cuir chevelu/); }, title: 'Céphalée après 50 ans avec CRP élevée', text: 'Horton à évoquer : corticothérapie immédiate sans attendre la biopsie (interprétable au moins 2 semaines après le début), avis spécialisé en urgence.', key: 'crp' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan inflammatoire', key: 'bilan', text: 'NFS, CRP, fibrinogène. L\'absence de syndrome inflammatoire rend le diagnostic peu probable. Confirmation par échographie ou biopsie de l\'artère temporale chez le spécialiste.', exam: ['NFS', 'CRP', 'Fibrinogène'] },
    ],
    rx: [
      { when: function (c) { return c.years >= 50 && kg(c) && mt(c, /horton|arterite|cephalee.*temporal|temporal/) && !mt(c, /vision|visuel|diplopie|cecite|amaurose/) && c.bio('crp') && c.bio('crp').value > 10; },
        label: 'Prednisone (suspicion de Horton)', sub: 'prednisone', strength: '0,7 à 1 mg/kg/j',
        text: function (c) { return 'Prednisone ' + Math.min(80, Math.round(kg(c) * 0.7)) + ' à ' + Math.min(80, Math.round(kg(c))) + ' mg le matin (0,7 à 1 mg/kg/j, maximum 80 mg/j), à débuter immédiatement en cas de signes céphaliques avec CRP > 10 mg/L'; },
        note: function (c) { return 'Adresser en urgence au spécialiste. Surveillance glycémie, tension, protection osseuse' + (c.has('dt2') || c.has('dt1') ? '. Diabète : surveillance glycémique rapprochée' : '') + '.'; } },
    ],
  });

  /* ================== ALGIE VASCULAIRE DE LA FACE ================== */
  C.fiche({
    id: 'algie-vasculaire', label: 'Algie vasculaire de la face', lib: R + 'algie-vasculaire-face',
    match: [/algie vasculaire/, /cluster headache/, /douleur (orbitaire|peri.?orbitaire) (atroce|intense)/],
    alerts: [{ sev: 'danger', when: function (c) { return c.has('coronaropathie') || c.has('avc') || c.has('aomi'); }, title: 'Sumatriptan contre-indiqué', text: 'Antécédent coronarien, d\'AVC ou d\'artériopathie : triptan contre-indiqué, oxygène seul.', key: 'ci' }],
    steps: [
      { phase: 'traitement', title: 'Traitement de la crise', key: 'crise', text: 'Sumatriptan 6 mg SC dès le début de la douleur et/ou oxygène au masque 12 L/min pendant 15 minutes (prescrit par le spécialiste).' },
      { phase: 'orientation', title: 'Avis spécialisé', key: 'avis', text: 'Traitement de fond (vérapamil) instauré avec le spécialiste, avec contrôle ECG.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !(c.has('coronaropathie') || c.has('avc') || c.has('aomi')) && !c.takes('triptan') && mt(c, /algie vasculaire|cluster/); },
        label: 'Sumatriptan 6 mg injectable SC', sub: 'sumatriptan', strength: '6 mg',
        text: '1 injection sous-cutanée de 6 mg dès le début de la douleur', note: 'Au plus 2 injections par jour. Contre-indiqué en cas d\'antécédent cardiovasculaire.' },
    ],
  });

  /* ================== CÉPHALÉE PAR ABUS MÉDICAMENTEUX ================== */
  C.fiche({
    id: 'cephalee-abus', label: 'Céphalée par abus médicamenteux', lib: R + 'cephalee-abus-medicamenteux',
    match: [/cephalees? (par )?abus/, /abus d.?antalgiques/, /cephalees? quotidiennes?/, /cephalees? chroniques? quotidiennes?/],
    alerts: [],
    steps: [
      { phase: 'conseils', title: 'Limiter les antalgiques', key: 'sevrage', text: 'Limiter les antalgiques à 8 jours par mois, sevrage encadré, agenda des céphalées. Critères : céphalées ≥ 15 jours/mois avec surconsommation depuis au moins 3 mois (triptans ≥ 10 jours/mois, AINS ou paracétamol ≥ 15 jours/mois).' },
      { phase: 'traitement', title: 'Traitement de fond', key: 'fond', text: 'Topiramate 50 à 100 mg/j (contre-indiqué chez la femme en âge de procréer) ou acide valproïque 800 mg/j (contre-indiqué en âge de procréer). Avis spécialisé.' },
    ],
    rx: [],
  });

  /* ================== NÉVRALGIE DU TRIJUMEAU ================== */
  C.fiche({
    id: 'nevralgie-trigeminale', label: 'Névralgie du trijumeau', lib: R + 'nevralgie-trigeminale-classique',
    match: [/nevralgie (du )?trijumeau/, /nevralgie faciale/, /nevralgie trigeminale/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('anticonvulsivant-inducteur') || c.takes('avk') || c.takes('contraceptif'); }, title: 'Carbamazépine : interactions', text: 'Inducteur enzymatique : diminue l\'efficacité des contraceptifs oraux, des AVK et de nombreux médicaments.', key: 'inter' },
      { sev: 'warning', when: function (c) { return c.female && c.childbearing; }, title: 'Carbamazépine et grossesse', text: 'Tératogène : contraception efficace nécessaire.', key: 'preg' },
    ],
    steps: [
      { phase: 'examens', title: 'IRM cérébrale', key: 'irm', text: 'IRM cérébrale 3 Tesla pour éliminer une cause secondaire.', exam: ['IRM cérébrale'] },
      { phase: 'examens', title: 'Avant carbamazépine', key: 'bio', text: 'NFS, sodium, bilan hépatique avant et après le début du traitement.', exam: ['NFS', 'Natrémie', 'ASAT', 'ALAT'] },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.pregnant && !c.takes('carbamazepine') && mt(c, /trijumeau|trigemin|nevralgie faciale/) && !c.allergic(/carbamazepine/).length; },
        label: 'Carbamazépine (névralgie du trijumeau)', sub: 'carbamazepine', strength: '100 mg',
        posoInput: '100 mg matin, midi et LP 100 mg le soir, 30 minutes avant le repas',
        text: 'Débuter par 100 mg matin, midi et 100 mg LP le soir, 30 minutes avant le repas. Augmenter par paliers de 100 mg tous les 2 à 5 jours jusqu\'à suppression de la douleur (maximum 1600 mg/j), puis rechercher la dose minimale efficace',
        note: function (c) { return 'Hyponatrémie, atteinte hépatique et hématologique possibles' + (c.senior ? '. Sujet âgé : débuter plus bas' : '') + '. Alternative : oxcarbazépine.'; } },
    ],
  });

  /* ================== SYNDROME DU CANAL CARPIEN ================== */
  C.fiche({
    id: 'canal-carpien', label: 'Syndrome du canal carpien', lib: R + 'syndrome-canal-carpien',
    match: [/canal carpien/, /paresthesies? (des )?(doigts|mains?)/, /fourmillements? (des )?(doigts|mains?)/, /engourdissement (des )?(doigts|mains?)/],
    alerts: [
      { sev: 'warning', when: function (c) { return mt(c, /deficit|amyotrophie|perte de force|lache les objets/); }, title: 'Signe de gravité', text: 'Déficit moteur ou amyotrophie thénarienne : ENMG et avis chirurgical en semi-urgence.', key: 'grave' },
      { sev: 'info', when: function (c) { return c.has('dt2') || c.has('dt1') || c.has('hypothyroidie') || c.pregnant; }, title: 'Facteur favorisant', text: 'Diabète, hypothyroïdie et grossesse favorisent le syndrome du canal carpien. Évoquer aussi une acromégalie.', key: 'fav' },
    ],
    steps: [
      { phase: 'conseils', title: 'Attelle nocturne', key: 'attelle', text: 'Orthèse nocturne en position neutre pendant 3 mois au maximum. Pas de bilan pour une forme typique.' },
      { phase: 'traitement', title: 'Infiltration puis chirurgie', key: 'inf', text: 'Infiltration de corticoïde en cas d\'échec, intervalle de 3 à 6 mois entre deux injections. Chirurgie pour les formes compliquées ou en cas d\'échec du traitement médical.' },
      { phase: 'administratif', title: 'Maladie professionnelle', key: 'mp', text: 'Un syndrome du canal carpien doit faire rechercher une maladie professionnelle (tableau 57).' },
    ],
    rx: [],
  });

  /* ================== ÉPICONDYLITE ================== */
  C.fiche({
    id: 'epicondylite', label: 'Épicondylite latérale', lib: R + 'epicondylite-laterale',
    match: [/epicondylite/, /tennis elbow/, /douleur (du )?coude externe/],
    alerts: [],
    steps: [
      { phase: 'conseils', title: 'Repos et éviction des gestes', key: 'repos', text: 'Repos articulaire et éviction des gestes responsables. À 1 an, l\'évolution est la même sans traitement, avec kinésithérapie ou infiltration. L\'infiltration améliore à 6 semaines mais avec de nombreuses récidives.' },
      { phase: 'administratif', title: 'Maladie professionnelle', key: 'mp', text: 'Rechercher un lien professionnel (tableau 57).' },
    ],
    rx: [],
  });

  /* ================== PARKINSON ================== */
  C.fiche({
    id: 'parkinson', label: 'Maladie de Parkinson', lib: R + 'maladie-parkinson',
    match: [/parkinson/, /syndrome parkinsonien/, /tremblement de repos/, /bradykinesie/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('antipsychotique'); }, title: 'Cause iatrogène possible', text: 'Toujours rechercher une cause médicamenteuse (neuroleptique, métoclopramide) au syndrome parkinsonien. Éviter ces médicaments chez le parkinsonien.', key: 'iatro' },
    ],
    steps: [
      { phase: 'orientation', title: 'Neurologue', key: 'neuro', text: 'Le diagnostic est clinique et relève du neurologue, sans examen complémentaire nécessaire. Traitement symptomatique (L-dopa, agonistes dopaminergiques) lorsque la gêne est importante.' },
      { phase: 'conseils', title: 'Mesures non médicamenteuses', key: 'nonmed', text: 'Activité physique régulière, ergothérapie, orthophonie, kinésithérapie.' },
      { phase: 'administratif', title: 'ALD', key: 'ald', text: 'ALD n°16 (maladie de Parkinson).' },
    ],
    rx: [],
  });

  /* ================== ALZHEIMER ================== */
  C.fiche({
    id: 'alzheimer', label: 'Troubles cognitifs, maladie d\'Alzheimer', lib: R + 'maladie-alzheimer',
    match: [/alzheimer/, /demence/, /troubles? (de la )?memoire/, /troubles? cognitifs?/, /perte de memoire/, /oublis/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('anticholinergique') || c.takes('benzodiazepine'); }, title: 'Médicament altérant la cognition', text: 'Anticholinergique ou benzodiazépine : à réévaluer devant des troubles cognitifs.', key: 'iatro' },
    ],
    steps: [
      { phase: 'examens', title: 'Repérage et bilan', key: 'bilan', text: 'MMSE ou MoCA. Bilan sanguin : NFS, bilan rénal et hépatique, TSH, vitamine B12, folates, sérologies syphilis, VIH et Lyme selon contexte. IRM cérébrale systématique.', exam: ['NFS', 'Créatininémie', 'Bilan hépatique', 'TSH', 'Vitamine B12', 'Folates', 'IRM cérébrale'] },
      { phase: 'orientation', title: 'Centre mémoire', key: 'memoire', text: 'Adresser au centre mémoire, neurologue ou gériatre pour le bilan spécialisé et l\'annonce diagnostique.' },
      { phase: 'administratif', title: 'ALD, protection', key: 'ald', text: 'ALD n°15, désignation de la personne de confiance, directives anticipées, évaluation de la conduite automobile, APA.' },
    ],
    rx: [],
  });

  /* ================== POLYARTHRITE RHUMATOÏDE ================== */
  C.fiche({
    id: 'polyarthrite', label: 'Polyarthrite rhumatoïde', lib: R + 'polyarthrite-rhumatoide',
    match: [/polyarthrite/, /arthrite (des )?(mains?|poignets?)/, /derouillage matinal/, /douleurs? inflammatoires? (des )?articulations/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('methotrexate') && c.takes('trimethoprime'); }, title: 'Méthotrexate et cotrimoxazole', text: 'Association contre-indiquée (toxicité hématologique).', key: 'mtx' },
      { sev: 'info', when: function (c) { return c.takes('methotrexate'); }, title: 'Méthotrexate : une prise par semaine', text: 'Un jour fixe par semaine, acide folique 10 mg 48 heures après. Surveillance NFS et bilan hépatique.', key: 'mtx2' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan avant le rhumatologue', key: 'bilan', text: 'Bilan biologique (NFS, CRP, facteur rhumatoïde, anticorps anti-CCP) et radiographies des mains et pieds. Adresser au rhumatologue dans les 6 semaines.', exam: ['NFS', 'CRP', 'Facteur rhumatoïde', 'Anticorps anti-CCP', 'Radiographie des mains et des pieds'] },
      { phase: 'conseils', title: 'Mesures associées', key: 'assoc', text: 'Dépistage des cancers, risque cardiovasculaire évalué au moins tous les 5 ans, vaccinations (dTP, pneumocoque, grippe, Covid-19).' },
      { phase: 'administratif', title: 'ALD', key: 'ald', text: 'ALD n°22 (polyarthrite rhumatoïde évolutive).' },
    ],
    rx: [],
  });

  /* ================== SPONDYLARTHRITE ================== */
  C.fiche({
    id: 'spondylarthrite', label: 'Spondylarthrite', lib: R + 'spondylarthrite-ankylosante',
    match: [/spondylarthrite/, /lombalgie inflammatoire/, /dorsolombalgies? inflammatoires?/, /sacro.?iliite/],
    alerts: [],
    steps: [
      { phase: 'examens', title: 'Bilan initial', key: 'bilan', text: 'NFS, CRP, radiographies du rachis et du bassin, IRM des sacro-iliaques. Suspicion : prise en charge rhumatologique.', exam: ['NFS', 'CRP', 'Radiographie du rachis', 'Radiographie du bassin', 'IRM des sacro-iliaques'] },
      { phase: 'administratif', title: 'ALD', key: 'ald', text: 'ALD n°27 si forme grave.' },
    ],
    rx: [],
  });

  /* ================== FIBROMYALGIE ================== */
  C.fiche({
    id: 'fibromyalgie', label: 'Fibromyalgie', lib: R + 'fibromyalgie',
    match: [/fibromyalgie/, /douleurs? diffuses?/, /allodynie/],
    alerts: [],
    steps: [
      { phase: 'examens', title: 'Bilan restreint', key: 'bilan', text: 'NFS, CRP, TSH, CPK, ASAT, ALAT, sans multiplier les examens. Rechercher jambes sans repos, apnées du sommeil, anxio-dépression (PHQ-4).', exam: ['NFS', 'CRP', 'TSH', 'CPK', 'ASAT', 'ALAT'] },
      { phase: 'traitement', title: 'Activité physique adaptée', key: 'apa', text: 'Activité physique adaptée, éducation thérapeutique, maintien dans l\'emploi. Douleurs : duloxétine ou milnacipran, amitriptyline selon le cas.' },
    ],
    rx: [],
  });

  return C;
});
