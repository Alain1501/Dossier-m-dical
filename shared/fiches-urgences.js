/*
 * Fiches de la bibliothèque transformées en conduites à tenir : urgences, cancers, divers.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesUrg) return C;
  C._fichesUrg = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };

  function urgence(id, label, slug, match, when, title, text, extraSteps) {
    C.fiche({
      id: id, label: label, lib: R + slug, match: match, when: when,
      alerts: [{ sev: 'danger', title: title, text: text, key: 'urg' }],
      steps: extraSteps || [], rx: [],
    });
  }

  urgence('appendicite', 'Appendicite aiguë', 'appendicite-aigue',
    [/appendicite/, /douleur (de la )?fosse iliaque droite/, /\bfid\b/], null,
    'Suspicion d\'appendicite : urgence chirurgicale',
    'Bandelette urinaire, biologie et échographie abdominale en urgence. Urgence chirurgicale pouvant être différée jusqu\'à 24 heures. Une antibiothérapie est envisageable chez l\'adulte immunocompétent pour les formes non compliquées.',
    [{ phase: 'examens', title: 'Bilan en urgence', key: 'bilan', text: 'Bandelette urinaire, NFS, CRP, échographie abdominale. Chez la femme en âge de procréer, éliminer une grossesse extra-utérine.', exam: ['Bandelette urinaire', 'NFS', 'CRP', 'Échographie abdominale'] }]);

  urgence('pancreatite-aigue', 'Pancréatite aiguë', 'pancreatite-aigue',
    [/pancreatite aigue/, /douleur (epigastrique )?transfixiante/, /lipase/], null,
    'Suspicion de pancréatite aiguë : hospitalisation',
    'Douleurs transfixiantes intenses : lipasémie (> 3 fois la normale), échographie abdominale sous 48 heures et hospitalisation pour surveillance. Éliminer un infarctus inférieur.',
    [{ phase: 'examens', title: 'Bilan urgent', key: 'bilan', text: 'Lipasémie, ECG et troponine, échographie abdominale sous 48 heures. Si pancréatite idiopathique : rechercher une maladie cœliaque, et après 40 ans, un cancer du pancréas (scanner et bili-IRM).', exam: ['Lipasémie', 'ECG', 'Échographie abdominale'] }]);

  urgence('cholecystite', 'Cholécystite aiguë', 'cholecystite-aigue',
    [/cholecystite/, /colique hepatique/, /douleur (de l.?)?hypochondre droit/], null,
    'Suspicion de cholécystite : bilan aux urgences',
    'Échographie abdominale pour affirmer le diagnostic et éliminer un syndrome coronarien aigu et une pancréatite. Antalgie puis cholécystectomie par cœlioscopie sous 7 jours.', []);

  urgence('ira', 'Insuffisance rénale aiguë', 'insuffisance-renale-aigue',
    [/insuffisance renale aigue/, /\bira\b/, /oligo.?anurie/, /creatinine (qui )?(augmente|monte)/], null,
    'Insuffisance rénale aiguë : urgence médicale',
    'Élévation de la créatinine ≥ 26,5 µmol/L en 48 h ou ≥ 50 % en 7 jours. Rechercher un globe vésical, arrêter IEC, ARA2 et néphrotoxiques (AINS, diurétiques), adresser aux urgences (échographie, biologie, ECG).',
    [{ phase: 'examens', title: 'Bilan', key: 'bilan', text: 'Créatinine, ionogramme sanguin, ECG, échographie rénale, bandelette urinaire.', exam: ['Créatininémie', 'Ionogramme sanguin', 'ECG', 'Échographie rénale'] }]);

  C.fiche({
    id: 'geu', label: 'Grossesse extra-utérine', lib: R + 'grossesse-extra-uterine',
    match: [/grossesse extra.?uterine/, /\bgeu\b/, /douleurs? pelviennes?.*(retard de regles|metrorragies)/, /metrorragies? .*douleurs? pelviennes?/],
    when: function (c) { return c.female && c.childbearing; },
    alerts: [{ sev: 'danger', title: 'Suspicion de grossesse extra-utérine : bilan urgent', text: 'Chez toute femme en âge de procréer avec douleurs pelviennes et/ou métrorragies : β-hCG et échographie pelvienne en urgence.', key: 'urg' }],
    steps: [{ phase: 'examens', title: 'Bilan', key: 'bilan', text: 'β-hCG, échographie pelvienne, NFS, TP, TCA, groupe sanguin, RAI.', exam: ['β-hCG', 'Échographie pelvienne', 'NFS', 'Groupe sanguin', 'RAI'] }],
    rx: [],
  });

  /* ================== HYPOGLYCÉMIE DU DIABÉTIQUE ================== */
  C.fiche({
    id: 'hypoglycemie', label: 'Hypoglycémie du diabétique', lib: R + 'hypoglycemie-diabetique',
    match: [/hypoglycemie/, /malaise hypoglycemique/],
    when: function (c) { return c.has('dt1') || c.has('dt2') || c.takes('insuline') || c.takes('sulfamide') || c.takes('glinide'); },
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('sulfamide') || c.takes('glinide') || c.takes('insuline'); }, title: 'Traitement à risque d\'hypoglycémie', text: 'Insuline, sulfamide ou glinide : réévaluer le traitement et les objectifs glycémiques, surtout chez le sujet âgé ou insuffisant rénal.', key: 'ttt' },
      { sev: 'warning', when: function (c) { return c.egfr && c.egfr.value < 45 && (c.takes('sulfamide') || c.takes('insuline')); }, title: 'Insuffisance rénale et hypoglycémie', text: 'Le risque d\'hypoglycémie augmente avec l\'insuffisance rénale : adapter la dose.', key: 'rein' },
    ],
    steps: [
      { phase: 'traitement', title: 'Resucrage', key: 'resucrage', text: 'Glycémie ≤ 0,7 g/L ou symptômes : 15 à 20 g de glucides toutes les 15 minutes jusqu\'à glycémie > 0,7 g/L. Troubles de conscience : glucagon nasal, appeler le SAMU en l\'absence de glucagon ou d\'effet sous 10 à 15 minutes.' },
      { phase: 'conseils', title: 'Après l\'épisode', key: 'apres', text: 'Évaluer l\'épisode pour prévenir les récidives, reprendre l\'éducation thérapeutique, revoir le traitement et les objectifs.' },
    ],
    rx: [],
  });

  /* ================== HÉMATURIE ================== */
  C.fiche({
    id: 'hematurie', label: 'Hématurie', lib: R + 'hematurie',
    match: [/hematurie/, /sang dans les urines/, /urines? (rouges?|sanglantes?)/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.years >= 50 || c.smoker; }, title: 'Hématurie après 50 ans ou chez un fumeur', text: 'Rechercher un cancer urologique (vessie, rein) : cytologie urinaire, échographie, uroscanner, cystoscopie par l\'urologue.', key: 'cancer' },
      { sev: 'info', when: function (c) { return c.takes('avk') || c.takes('aod') || c.takes('antiagregant'); }, title: 'Traitement antithrombotique', text: 'Un traitement antithrombotique n\'explique pas l\'hématurie : le bilan reste nécessaire.', key: 'acoag' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan systématique', key: 'bilan', text: 'NFS, TP, TCA, créatinine, ECBU matinal. Orientation urologique (douleurs, caillots, brûlures) : cytologie urinaire, échographie, uroscanner. Orientation néphrologique (hématurie totale indolore, protéinurie) : protéinurie des 24 heures.', exam: ['NFS', 'TP', 'TCA', 'Créatininémie', 'ECBU'] },
    ],
    rx: [],
  });

  /* ================== NODULE THYROÏDIEN ================== */
  C.fiche({
    id: 'nodule-thyroide', label: 'Nodule thyroïdien', lib: R + 'nodule-thyroidien',
    match: [/nodule thyroidien/, /goitre/, /boule (dans )?le cou/],
    alerts: [{ sev: 'warning', when: function (c) { return mt(c, /dysphonie|dysphagie|dyspnee|adenopathie/); }, title: 'Signe de compression ou adénopathie', text: 'Échographie cervicale rapide et avis spécialisé.', key: 'comp' }],
    steps: [
      { phase: 'examens', title: 'TSH puis échographie', key: 'bilan', text: 'TSH seule au bilan initial. Échographie si nodule palpable, gênant, compressif ou incidentalome (score EU-TIRADS). Cytoponction : adénopathie suspecte, EU-TIRADS 5 > 10 mm, EU-TIRADS 4 > 15 mm, EU-TIRADS 3 > 20 mm.', exam: ['TSH', 'Échographie thyroïdienne'] },
    ],
    rx: [],
  });

  /* ================== CANCERS : dépistage et orientation ================== */
  C.fiche({
    id: 'cancer-sein-depistage', label: 'Cancer du sein : dépistage', lib: R + 'cancer-sein',
    match: [/depistage (du )?cancer (du )?sein/, /mammographie/, /boule (dans )?le sein/, /nodule (du )?sein/],
    when: function (c) { return c.female; },
    alerts: [{ sev: 'warning', when: function (c) { return mt(c, /boule|nodule|ecoulement|retraction|peau d.?orange/); }, title: 'Anomalie mammaire', text: 'Imagerie mammaire (mammographie et échographie) et avis spécialisé rapide.', key: 'anomalie' }],
    steps: [{ phase: 'depistage', title: 'Dépistage organisé', key: 'do', text: 'Dépistage organisé de 50 à 74 ans (mammographie tous les 2 ans). Palpation mammaire annuelle à partir de 25 ans. Risque élevé ou très élevé : dépistage spécifique.' }],
    rx: [],
  });

  C.fiche({
    id: 'cancer-colorectal-orient', label: 'Cancer colorectal', lib: R + 'cancer-colorectal',
    match: [/cancer colorectal/, /rectorragies?/, /sang dans les selles/, /depistage (du )?cancer (du )?colon/, /test immunologique/],
    alerts: [{ sev: 'warning', when: function (c) { return mt(c, /rectorragie|sang dans les selles|melena|amaigrissement|anemie/) && c.years >= 40; }, title: 'Signe d\'alarme digestif', text: 'Rectorragies, anémie ou amaigrissement : coloscopie, pas de test de dépistage.', key: 'alarme' }],
    steps: [{ phase: 'depistage', title: 'Niveaux de risque', key: 'risque', text: 'Risque moyen 50-74 ans : test immunologique tous les 2 ans. Risque élevé (antécédent personnel ou familial de cancer colorectal ou d\'adénome, MICI) : coloscopie. Risque très élevé (polypose, Lynch) : avis spécialisé.' }],
    rx: [],
  });

  C.fiche({
    id: 'cancer-prostate-orient', label: 'Détection précoce du cancer de la prostate', lib: R + 'cancer-prostate',
    match: [/cancer (de la )?prostate/, /psa/, /depistage (du )?cancer (de la )?prostate/],
    when: function (c) { return c.male; },
    alerts: [{ sev: 'warning', when: function (c) { const r = c.bio('psa'); return r && r.value > 2; }, title: 'PSA supérieur à 2 ng/mL', text: 'Un PSA > 2 ng/mL ou une anomalie au toucher rectal impose un avis urologique (seuil de 4 pour l\'AFU).', key: 'psa' }],
    steps: [{ phase: 'depistage', title: 'Détection précoce', key: 'det', text: 'Toucher rectal et PSA après information éclairée chez l\'homme asymptomatique d\'espérance de vie > 15 ans. À partir de 50 ans, 45 ans si antécédent familial ou origine africaine, 40 ans si BRCA2. Rythme tous les 2 ans, plus espacé si risque faible.' }],
    rx: [],
  });

  C.fiche({
    id: 'cancer-poumon-orient', label: 'Suspicion de cancer du poumon', lib: R + 'cancer-poumon',
    match: [/cancer (du )?poumon/, /hemoptysie/, /cancer bronchique/],
    alerts: [{ sev: 'danger', when: function (c) { return mt(c, /hemoptysie/) || (c.smoker && mt(c, /toux chronique|infections? pulmonaires? recidivantes?/)); }, title: 'Symptôme évocateur de cancer bronchopulmonaire', text: 'Hémoptysie, toux chronique ou infections récidivantes chez un (ex-)fumeur : scanner thoracique injecté et avis pneumologique en semi-urgence.', key: 'sus' }],
    steps: [{ phase: 'examens', title: 'Scanner thoracique', key: 'tdm', text: 'Scanner thoracique injecté, puis pneumologue en semi-urgence.', exam: ['Scanner thoracique injecté'] }],
    rx: [],
  });

  return C;
});
