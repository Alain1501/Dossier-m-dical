/*
 * Fiches de la bibliothèque transformées en conduites à tenir : pédiatrie.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesPedia) return C;
  C._fichesPedia = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const kg = function (c) { return c.weight ? c.weight.value : null; };
  const mg = function (c, perKg, max) { const w = kg(c); if (!w) return null; return Math.min(Math.round(w * perKg), max || 1e9); };

  /* ================== INFECTION URINAIRE DE L'ENFANT ================== */
  C.fiche({
    id: 'infection-urinaire-enfant', label: 'Infection urinaire de l\'enfant', lib: R + 'infection-urinaire-enfant',
    match: [/infection urinaire/, /(^| )cystite/, /pyelonephrite/, /brulures? mictionnelles?/, /fievre sans (foyer|point d.?appel)/],
    when: function (c) { return c.child; },
    alerts: [
      { sev: 'danger', when: function (c) { return c.neonate; }, title: 'Nourrisson de moins de 3 mois', text: 'Fièvre ou infection urinaire avant 3 mois : prise en charge hospitalière.', key: 'neo' },
      { sev: 'warning', when: function (c) { return c.infant && mt(c, /fievre/); }, title: 'Fièvre avant 1 an', text: 'Toute fièvre inexpliquée avant 1 an doit faire rechercher une pyélonéphrite aiguë.', key: 'fievre1' },
    ],
    steps: [
      { phase: 'examens', title: 'Bandelette urinaire puis ECBU', key: 'bu', text: 'Bandelette urinaire dès 1 mois. ECBU si leucocytes et/ou nitrites positifs, avant toute antibiothérapie (systématique avant 1 mois, uropathie, neutropénie, signes urinaires, fièvre inexpliquée > 48 h).', exam: ['Bandelette urinaire', 'ECBU'] },
      { phase: 'traitement', title: 'Cystite ou pyélonéphrite', key: 'ttt', text: 'Cystite (sans fièvre) : amoxicilline/acide clavulanique 80 mg/kg/j en 2 prises 5 jours. Pyélonéphrite (fièvre) : ceftriaxone IM ou céfixime 2-4 jours le temps de l\'ECBU, puis adaptation à l\'antibiogramme, 10 jours au total.' },
    ],
    rx: [
      { when: function (c) { return c.child && !c.neonate && kg(c) && !mt(c, /fievre|febrile|pyelonephrite/) && !c.allergic(/penicill|amoxi|beta.?lactam/).length; },
        label: 'Amoxicilline/acide clavulanique (cystite de l\'enfant)', sub: 'amoxicilline', strength: '80 mg/kg/j',
        posoInput: function (c) { return '80 mg/kg/j soit ' + mg(c, 80, 3000) + ' mg/j en 2 prises, 5 jours'; },
        text: function (c) { return '80 mg/kg/j d\'amoxicilline soit ' + mg(c, 80, 3000) + ' mg/j en 2 prises pendant 5 jours (maximum 3 g/j), après ECBU'; },
        note: 'Alternatives selon la fiche : cotrimoxazole 30 mg/kg/j de sulfaméthoxazole en 2 prises (max 1,6 g/j) ou céfixime 8 mg/kg/j (max 400 mg/j).' },
      { when: function (c) { return c.child && !c.neonate && kg(c) && mt(c, /fievre|febrile|pyelonephrite/); },
        label: 'Ceftriaxone IM (pyélonéphrite de l\'enfant)', sub: 'ceftriaxone', strength: '50 mg/kg/j',
        text: function (c) { return '50 mg/kg/j soit ' + mg(c, 50, 2000) + ' mg par jour en IM (maximum 2 g/j) après ECBU, 2 à 4 jours, puis adaptation à l\'antibiogramme (10 jours au total)'; },
        note: 'Ou céfixime 8 mg/kg/j en 2 prises (max 400 mg/j). Hospitaliser si critère de gravité.' },
    ],
  });

  /* ================== ÉNURÉSIE ================== */
  C.fiche({
    id: 'enuresie', label: 'Énurésie', lib: R + 'enuresie-primaire',
    match: [/enuresie/, /pipi au lit/, /fuites? urinaires? nocturnes?/],
    when: function (c) { return c.child; },
    alerts: [{ sev: 'info', when: function (c) { return c.years != null && c.years < 5; }, title: 'Avant 5 ans', text: 'L\'énurésie ne se définit qu\'à partir de 5 ans : rassurer, pas de traitement.', key: 'age5' }],
    steps: [
      { phase: 'conseils', title: 'Mesures hygiéno-diététiques', key: 'hyg', text: 'Apports hydriques de 45 à 60 mL/kg/j répartis entre 7 h et 18 h, mictions régulières, traiter la constipation, calendrier mictionnel.' },
      { phase: 'examens', title: 'Bandelette urinaire', key: 'bu', text: 'Bandelette urinaire (glycosurie, infection) et examen clinique.', exam: ['Bandelette urinaire'] },
    ],
    rx: [],
  });

  /* ================== ÉRYTHÈME FESSIER ================== */
  C.fiche({
    id: 'erytheme-fessier', label: 'Érythème fessier du nourrisson', lib: R + 'erytheme-fessier-nourrisson',
    match: [/erytheme fessier/, /fesses? rouges?/, /dermite du siege/, /irritation (du )?siege/],
    when: function (c) { return c.child; },
    alerts: [],
    steps: [
      { phase: 'conseils', title: 'Soins locaux', key: 'soins', text: 'Changes fréquents, nettoyage à l\'eau tiède et savon doux, séchage, laisser à l\'air, pâte à l\'eau ou oxyde de zinc.' },
      { phase: 'traitement', title: 'Selon l\'aspect', key: 'ttt', text: 'Candidose (plis, pustules satellites) : antifongique local 1 à 2 semaines. Impétigo : mupirocine 2 % deux fois par jour 5 jours. Dermocorticoïde faible seulement si inflammatoire, 1 semaine maximum.' },
    ],
    rx: [
      { when: function (c) { return c.child && mt(c, /candid|mycos|plis|pustules/); },
        label: 'Miconazole crème (érythème fessier candidosique)', sub: 'miconazole', strength: 'crème',
        text: '1 application 2 fois par jour pendant 1 à 2 semaines', note: 'Ou ciclopirox. Selon la fiche.' },
      { when: function (c) { return c.child && mt(c, /impetigo|croutes|bulles/); },
        label: 'Mupirocine 2 % (impétiginisation)', sub: 'mupirocine', strength: '2 %',
        text: '1 application 2 fois par jour pendant 5 jours', note: 'Selon la fiche.' },
    ],
  });

  /* ================== APLV ================== */
  C.fiche({
    id: 'aplv', label: 'Allergie aux protéines de lait de vache', lib: R + 'allergie-proteines-lait-vache',
    match: [/aplv/, /allergie (aux )?proteines? (du )?lait/, /allergie au lait/, /intolerance au lait/],
    when: function (c) { return c.infant; },
    alerts: [{ sev: 'danger', when: function (c) { return mt(c, /urticaire|angioedeme|malaise|vomissements? (immediats?|repetes?)|difficulte respiratoire/); }, title: 'Réaction immédiate', text: 'Urticaire étendue, angiœdème, malaise ou détresse respiratoire après ingestion : adrénaline et appel du 15.', key: 'immed' }],
    steps: [
      { phase: 'traitement', title: 'Éviction et formule adaptée', key: 'evic', text: 'Éviction stricte des protéines de lait de vache, hydrolysat poussé ou formule à base d\'acides aminés selon la gravité, prise en charge diététique, réintroduction encadrée par le spécialiste.' },
      { phase: 'conseils', title: 'Avis spécialisé', key: 'avis', text: 'Avis allergologue ou pédiatre pour confirmer le diagnostic et planifier la réintroduction. Ne pas arrêter le lait maternel sans avis.' },
    ],
    rx: [],
  });

  /* ================== TRAUMATISME CRÂNIEN DE L'ENFANT ================== */
  C.fiche({
    id: 'traumatisme-cranien-enfant', label: 'Traumatisme crânien de l\'enfant', lib: R + 'traumatisme-cranien-enfant',
    match: [/traumatisme cranien/, /chute sur la tete/, /coup (a|sur) la tete/, /\btc\b/],
    when: function (c) { return c.child; },
    alerts: [
      { sev: 'danger', when: function (c) { return mt(c, /perte de connaissance|vomissements|somnolence|convulsion|fontanelle|ecoulement/); }, title: 'Signe de gravité', text: 'Perte de connaissance, vomissements répétés, somnolence, convulsion, fontanelle bombée ou écoulement : appeler le 15, imagerie et hospitalisation.', key: 'grave' },
      { sev: 'warning', when: function (c) { return c.infant; }, title: 'Nourrisson', text: 'Penser à la maltraitance si mécanisme discordant avec la lésion.', key: 'maltr' },
    ],
    steps: [
      { phase: 'conseils', title: 'Surveillance à domicile 48 h', key: 'surv', text: 'Traumatisme léger sans signe de gravité : surveillance 48 h par un adulte, remise d\'une fiche de surveillance, consulter ou appeler le 15 si vomissements, somnolence inhabituelle, céphalées croissantes, comportement anormal.' },
    ],
    rx: [],
  });

  /* ================== KAWASAKI ================== */
  C.fiche({
    id: 'kawasaki', label: 'Maladie de Kawasaki', lib: R + 'maladie-kawasaki',
    match: [/kawasaki/, /fievre (depuis )?(5|cinq) jours/, /fievre prolongee/],
    when: function (c) { return c.child; },
    alerts: [{ sev: 'danger', when: function (c) { return mt(c, /kawasaki/) || (c.child && mt(c, /fievre.*(5|cinq) jours/) && mt(c, /conjonctivite|exanthème|exantheme|adenopathie|langue|levres/)); }, title: 'Suspicion de maladie de Kawasaki', text: 'Urgence pédiatrique : hospitalisation, immunoglobulines IV (2 g/kg) et aspirine, échocardiographie.', key: 'kawa' }],
    steps: [{ phase: 'orientation', title: 'Hospitalisation', key: 'hosp', text: 'Fièvre ≥ 5 jours avec conjonctivite, atteinte buccale, éruption, adénopathie ou atteinte des extrémités : adresser en urgence.' }],
    rx: [],
  });

  /* ================== ANTALGIE DE L'ENFANT ================== */
  C.fiche({
    id: 'antalgie-enfant', label: 'Antalgie de l\'enfant', lib: R + 'antalgie-enfant',
    match: [/douleur (de l.?enfant|enfant)/, /antalgie enfant/, /fievre de l.?enfant/, /fievre enfant/],
    when: function (c) { return c.child && kg(c); },
    alerts: [{ sev: 'info', when: function (c) { return c.child && c.years < 12; }, title: 'Codéine', text: 'Codéine déconseillée avant 12 ans.', key: 'codeine' }],
    steps: [],
    rx: [
      { when: function (c) { return c.child && kg(c) && !c.neonate && mt(c, /douleur|fievre|antalgi/); },
        label: 'Paracétamol (enfant)', sub: 'paracetamol', strength: '15 mg/kg',
        text: function (c) { return '15 mg/kg par prise soit ' + mg(c, 15, 1000) + ' mg, toutes les 6 heures si besoin, maximum 60 mg/kg/j (' + mg(c, 60, 3000) + ' mg/j)'; },
        note: 'Intervalle minimal de 6 heures. Dose au poids du dossier.' },
    ],
  });

  /* ================== PHIMOSIS ================== */
  C.fiche({
    id: 'phimosis', label: 'Phimosis', lib: R + 'phimosis',
    match: [/phimosis/, /prepuce/],
    when: function (c) { return c.male && c.child; },
    alerts: [{ sev: 'info', when: function (c) { return c.years != null && c.years < 7; }, title: 'Phimosis physiologique', text: 'Pas de traitement avant 7-8 ans en l\'absence de complication (balanite, infections urinaires).', key: 'physio' }],
    steps: [{ phase: 'traitement', title: 'Après 7-8 ans', key: 'ttt', text: 'Dermocorticoïde fort local pendant 4 à 8 semaines, avis chirurgical si échec ou complications.' }],
    rx: [],
  });

  /* ================== CRYPTORCHIDIE ================== */
  C.fiche({
    id: 'cryptorchidie', label: 'Cryptorchidie', lib: R + 'cryptorchidie',
    match: [/cryptorchidie/, /testicule non descendu/, /testicule (ectopique|ascensionne)/, /bourse vide/],
    when: function (c) { return c.male && c.child; },
    alerts: [{ sev: 'warning', when: function (c) { return c.months != null && c.months >= 6; }, title: 'Cryptorchidie persistante', text: 'Testicule non descendu à 6 mois : avis chirurgical, orchidopexie avant 2 ans.', key: 'age6' }],
    steps: [{ phase: 'orientation', title: 'Consultation chirurgicale', key: 'chir', text: 'Première consultation avant 6 mois si testicule non descendu, orchidopexie avant l\'âge de 2 ans.' }],
    rx: [],
  });

  /* ================== SCOLIOSE ================== */
  C.fiche({
    id: 'scoliose', label: 'Scoliose', lib: R + 'scoliose',
    match: [/scoliose/, /deviation du rachis/, /gibbosite/],
    when: function (c) { return c.child; },
    alerts: [],
    steps: [
      { phase: 'examens', title: 'Radiographie du rachis', key: 'rx', text: 'Radiographie du rachis entier debout, face et profil, mesure de l\'angle de Cobb.', exam: ['Radiographie du rachis entier'] },
      { phase: 'orientation', title: 'Avis orthopédique', key: 'avis', text: 'Angle de Cobb ≥ 10° avant 10 ans ou ≥ 15° après : avis orthopédique.' },
    ],
    rx: [],
  });

  return C;
});
