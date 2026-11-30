/* Ordonnances rédigées, lot 18 : électrolytes, endocrinologie, gynécologie, grossesse, dépistages. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  const U = C.ou, rx = U.rx, ord = function (id, fn) { C.addOrders(id, fn, true); }, o = function (label, src, extra) { const x = U.o(label, src, extra); if (extra && extra.urgency === 'urgent' && /urgence|samu|hospitalis/i.test(label)) x.redflag = true; return x; }, re = U.re, F = U.F, H = U.H;

  /* ---------- Troubles ioniques ---------- */
  ord('hyperkaliemie', function (c) {
    return {
      bio: [o('Kaliémie contrôlée à la seringue, sans garrot', F, { urgency: 'urgent', note: 'Contrôle sous 24 heures en l\'absence de signe de gravité, pour éliminer une fausse hyperkaliémie.' }), o('Urée, créatinine avec DFG', F), o('Glycémie', F), o('Magnésémie', F, { note: 'Selon le contexte.' }), o('Kaliurie des 24 heures, aldostérone, rénine, cortisol, ACTH', F, { note: 'Bilan étiologique en l\'absence de facteur médicamenteux.' })],
      imagerie: [o('Électrocardiogramme', H, { urgency: 'urgent', note: 'Kaliémie ≥ 6,5 mmol/L ou symptômes.' })],
      lettre: [o('Urgences', F, { urgency: 'urgent', note: 'Hyperkaliémie sévère (≥ 6,5 mmol/L) ou symptomatique : urgence vitale sous surveillance continue.' })],
      avoid: [{ text: 'Revoir les traitements hyperkaliémiants : IEC, sartans, antialdostérone, AINS, triméthoprime, héparine.', source: H }]
    };
  });
  ord('hypokaliemie', function () {
    return {
      bio: [o('Ionogramme sanguin', F), o('Magnésémie', F), o('Calcémie', F), o('Créatinine', F), o('Glycémie', F), o('Ionogramme urinaire avec kaliurèse et créatininurie sur échantillon', F), o('Rénine et aldostérone', F, { note: 'HTA ou hypokaliémie déclenchée par un diurétique.' })],
      imagerie: [o('Électrocardiogramme', H, { note: 'Hypokaliémie sévère ou symptomatique.' })],
      lettre: [o('Néphrologie ou endocrinologie', F, { note: 'Kaliurèse conséquente ou absence d\'étiologie après le bilan.' }), o('Urgences', F, { urgency: 'urgent', note: 'Hypokaliémie grave (symptômes ou anomalies ECG).' })]
    };
  });
  ord('hyponatremie', function () {
    return {
      bio: [o('Ionogramme sanguin, créatininémie avec DFG, urée', F), o('Glycémie', F), o('Osmolalité plasmatique', F), o('Natriurèse, kaliurèse, glycosurie et urée urinaire sur échantillon concomitant', F, { note: 'Si osmolalité plasmatique élevée.' }), o('TSH et cortisol à 8 heures', F, { note: 'Hypovolémie ou euvolémie.' })],
      lettre: [o('Urgences', H, { urgency: 'urgent', note: 'Hyponatrémie sévère ou symptomatique (confusion, convulsions).' }), o('Néphrologie ou endocrinologie', F, { note: 'Avis spécialisé selon le bilan.' })],
      avoid: [{ text: 'Revoir les médicaments en cause : diurétiques thiazidiques, ISRS (citalopram), carbamazépine. Réduire les apports hydriques excessifs.', source: F }]
    };
  });
  rx('hypocalcemie', [
    { when: function (c) { return c.adult; },
      label: 'Carbonate de calcium 500 mg de calcium élément', sub: 'calcium', strength: '500 mg', posoInput: '1 x 3/j', text: '1 comprimé 3 fois par jour, en dehors des repas',
      note: 'Supplémentation de 500 à 2 000 mg/j en 3 à 4 prises. Maximum 500 mg/j en cas d\'insuffisance rénale. Compléter la vitamine D si carence, le magnésium si hypomagnésémie.', src: F },
  ]);
  ord('hypocalcemie', function () {
    return {
      bio: [o('NFS', F), o('Créatininémie', F), o('Calcémie et albuminémie, ou calcémie ionisée', F), o('Phosphatémie', F), o('25-OH vitamine D', F), o('PTH plasmatique', F), o('Calciurie des 24 heures', F), o('Magnésémie', H)],
      imagerie: [o('Électrocardiogramme', F, { note: 'Recherche d\'un allongement du QT.' })],
      avoid: [{ text: 'Suspendre si possible les médicaments allongeant le QT.', source: F }]
    };
  });
  ord('hypoglycemie', function (c) {
    return {
      bio: [o('HbA1c', H), o('Créatininémie avec DFG', H, { note: 'Insuffisance rénale, facteur de risque d\'hypoglycémie.' })],
      lettre: [o('Diabétologie', F, { note: 'Éducation thérapeutique, adaptation du traitement, capteur de glycémie.' })],
      avoid: [{ text: 'Adapter ou substituer les insulinosécréteurs ; réévaluer les doses d\'insuline et les objectifs glycémiques.', source: F }]
    };
  });

  /* ---------- Thyroïde ---------- */
  ord('nodule-thyroide', function () {
    return {
      bio: [o('TSH', H, { note: 'Premier temps du bilan d\'un nodule thyroïdien.' }), o('Calcitonine', H, { note: 'Selon le contexte et l\'avis spécialisé.' })],
      imagerie: [o('Échographie thyroïdienne et cervicale', H, { note: 'Classification échographique (EU-TIRADS).' })],
      lettre: [o('Endocrinologie ou chirurgie ORL', F, { note: 'Nodule suspect, compressif, ou indication de cytoponction.' })]
    };
  });
  ord('cancer-thyroide', function () {
    return { bio: [o('TSH', H), o('Thyroglobuline avec anticorps anti-thyroglobuline', H, { note: 'Suivi après thyroïdectomie.' })], imagerie: [o('Échographie cervicale', H)], lettre: [o('Endocrinologie', H), o('Chirurgie ORL', H)] };
  });

  /* ---------- Métabolisme ---------- */
  ord('hyperuricemie', function () {
    return {
      bio: [o('NFS', F), o('Créatininémie avec DFG CKD-EPI', F), o('Uricémie', F), o('ASAT, ALAT, GGT, PAL', F), o('Glycémie à jeun', F), o('Bilan lipidique', F), o('Calcémie, phosphates', F)],
      imagerie: [o('Échographie articulaire', F, { note: 'En cas de symptômes articulaires.' })],
      avoid: [{ text: 'Pas de traitement hypo-uricémiant d\'une hyperuricémie asymptomatique. Remplacer si possible les médicaments hyperuricémiants (thiazidiques, diurétiques de l\'anse, bêtabloquants, aspirine) par losartan, inhibiteur calcique, fénofibrate, atorvastatine.', source: F }]
    };
  });
  ord('osteoporose-masculine', function () {
    return { bio: [o('Calcémie, phosphorémie, créatininémie', H), o('25-OH vitamine D', F), o('PTH', H), o('Testostérone totale', H), o('Électrophorèse des protéines sériques', H), o('TSH', H)], imagerie: [o('Ostéodensitométrie osseuse', H)], lettre: [o('Rhumatologie', H)] };
  });
  ord('fracture-vertebrale', function () {
    return { imagerie: [o('Radiographie du rachis, face et profil', H), o('Ostéodensitométrie osseuse', H)], bio: [o('Calcémie, 25-OH vitamine D, créatininémie, NFS, CRP', H), o('Électrophorèse des protéines sériques', H)], lettre: [o('Rhumatologie', H)] };
  });

  /* ---------- Gynécologie ---------- */
  ord('sopk', function () {
    return {
      bio: [o('Testostérone totale et libre', F), o('Androsténédione et sulfate de DHEA', F, { note: 'Si les dosages de testostérone sont normaux.' }), o('TSH, prolactine, 17-hydroxyprogestérone', F, { note: 'Aménorrhée ou hyperandrogénie marquée.' }), o('Hormone antimüllérienne (AMH)', F, { note: 'Adulte, inutile si échographie ou cycles irréguliers avec hyperandrogénie.' }), o('HGPO 75 g, ou glycémie à jeun ou HbA1c', F), o('Bilan lipidique', F)],
      imagerie: [o('Échographie pelvienne', H)],
      avoid: [{ text: 'Les dosages hormonaux ne sont pas interprétables sous contraception hormonale ou dans les 3 mois suivant son arrêt.', source: F }],
      lettre: [o('Gynécologie ou endocrinologie', H)]
    };
  });
  ord('hirsutisme', function () {
    return { bio: [o('Testostérone totale et libre, androsténédione, sulfate de DHEA, 17-hydroxyprogestérone', H), o('TSH, prolactine', H)], imagerie: [o('Échographie pelvienne', H)], lettre: [o('Endocrinologie ou gynécologie', H, { note: 'Hyperandrogénie biologique franche ou virilisation.' })] };
  });
  ord('menopause', function (c) {
    return {
      bio: [o('Glycémie à jeun', F), o('Bilan lipidique', F)],
      imagerie: [o('Mammographie du dépistage organisé', F, { frequency: 'tous les 2 ans de 50 à 74 ans' }), o('Échographie pelvienne', F, { note: 'Saignement utérin anormal : épaisseur endométriale normale ≤ 4 mm.' })],
      lettre: [o('Gynécologie : hystéroscopie et biopsies', F, { note: 'Endomètre supérieur à 4 mm ou saignements répétés.' })],
      avoid: [{ text: 'Pas de traitement hormonal en cas d\'antécédent de cancer du sein, d\'accident thromboembolique ou d\'AVC, ou de saignement génital non exploré.', source: F }]
    };
  });
  ord('chc', function () { return { bio: [], avoid: [{ text: 'Pas de bilan sanguin systématique avant une contraception, sauf antécédent personnel ou familial thromboembolique ou cardiovasculaire.', source: H }] }; });
  ord('rau', function () { return { bio: [o('NFS, ferritine', H), o('βHCG', H)], imagerie: [o('Échographie pelvienne', H)], lettre: [o('Gynécologie', H, { note: 'Saignements anormaux persistants.' })] }; });
  ord('amenorrhee', function () {
    return { bio: [o('βHCG', H, { urgency: 'urgent', note: 'Éliminer une grossesse.' }), o('TSH, prolactine', H), o('FSH, LH, œstradiol', H), o('Testostérone totale, 17-hydroxyprogestérone', H, { note: 'Si hyperandrogénie.' })], imagerie: [o('Échographie pelvienne', H)], lettre: [o('Gynécologie ou endocrinologie', H)] };
  });
  ord('post-partum', function () {
    return { bio: [o('NFS, ferritine', H, { note: 'Contrôle après hémorragie ou en cas de fatigue.' }), o('TSH', H, { note: 'Suspicion de thyroïdite du post-partum.' })], kine: [o('Rééducation périnéale', H, { note: 'Dix séances remboursées à partir de 6 à 8 semaines.' })], lettre: [o('Sage-femme ou gynécologue : visite postnatale', H)] };
  });
  rx('post-partum', [
    { when: function (c) { return c.female && c.adult; },
      label: 'Paracétamol 1 g', sub: 'paracétamol', strength: '1 g', posoInput: '1 x 3/j si douleur', text: '1 g jusqu\'à 3 fois par jour si douleur', note: 'Compatible avec l\'allaitement. Éviter les AINS pendant les premiers jours si hémorragie.', src: H },
  ]);
  ord('allaitement', function () { return { avoid: [{ text: 'Vérifier la compatibilité de tout médicament avec l\'allaitement (CRAT) avant de prescrire.', source: H }] }; });
  ord('mastodynie', function () { return { imagerie: [o('Échographie mammaire avec mammographie', H, { note: 'Douleur localisée persistante ou masse palpable.' })], bio: [o('βHCG', H, { note: 'Éliminer une grossesse.' })] }; });
  ord('ecoulement-mamelonnaire', function () { return { bio: [o('Prolactine, TSH', H)], imagerie: [o('Échographie mammaire avec mammographie', H)], lettre: [o('Gynécologie ou sénologie', H)] }; });
  ord('infertilite', function (c) {
    return { bio: [o('Dosage de FSH, LH, œstradiol en début de cycle', H), o('AMH', H), o('TSH, prolactine', H), o('Spermogramme avec spermocytogramme', H, { note: 'Abstinence de 3 à 5 jours avant le recueil.' })], imagerie: [o('Échographie pelvienne', H), o('Hystérosalpingographie', H)], lettre: [o('Gynécologie : centre d\'assistance médicale à la procréation', H, { note: 'Infertilité après 12 mois de rapports non protégés, 6 mois après 35 ans.' })] };
  });

  /* ---------- Grossesse ---------- */
  rx('grossesse', [
    { when: function (c) { return c.female && c.childbearing; },
      label: 'Acide folique 0,4 mg', sub: 'acide folique', strength: '0,4 mg', posoInput: '1 x 1/j', text: '1 comprimé par jour dès le projet de grossesse et jusqu\'à 12 semaines d\'aménorrhée',
      note: function (c) { return 'Prévention des anomalies de fermeture du tube neural. Dose de 5 mg par jour en cas d\'antécédent d\'anomalie du tube neural, d\'obésité, de diabète ou de traitement antiépileptique.' + (c.has('epilepsie') || c.has('dt1') || c.has('dt2') || c.has('obesite') ? ' Facteur de risque présent dans le dossier : dose de 5 mg à discuter.' : ''); }, src: H },
    { when: function (c) { return c.female && c.childbearing && c.pregnant; },
      label: 'Colécalciférol 100 000 UI, dose unique', sub: 'colécalciférol', strength: '100 000 UI', posoInput: '1 x 1 dose unique', text: '1 ampoule buvable en dose unique au début du 7e mois', note: 'Supplémentation en vitamine D au 6e ou 7e mois de grossesse.', src: H },
  ]);
  ord('grossesse', function (c) {
    return {
      bio: [o('NFS', F), o('Ferritine', F), o('Groupe sanguin ABO Rhésus', F, { note: 'Première grossesse, sauf carte de groupe.' }), o('Recherche d\'agglutinines irrégulières', F, { note: 'Si Rhésus négatif ou antécédent de transfusion.' }), o('Sérologie de la rubéole', F), o('Sérologie de la toxoplasmose', F), o('Sérologie de la syphilis', F), o('Sérologie du VIH', F), o('Sérologie du VHC', F), o('Anticorps anti-HBs', F), o('Antigène HBs', H, { note: 'Au 6e mois.' }), o('Glycémie à jeun', F, { note: 'Âge ≥ 35 ans, surpoids, antécédent de diabète gestationnel ou de macrosomie, diabète familial de type 2.' }), o('Hyperglycémie provoquée par voie orale 75 g', F, { note: 'Entre 24 et 28 semaines d\'aménorrhée si facteur de risque de diabète gestationnel.' }), o('ECBU', H, { note: 'Surveillance mensuelle si antécédent d\'infection urinaire ou de diabète.' })],
      imagerie: [o('Échographie de datation et de dépistage du premier trimestre', H, { note: 'Entre 11 et 13 semaines + 6 jours.' }), o('Échographie morphologique du deuxième trimestre', H, { note: 'Entre 20 et 25 semaines d\'aménorrhée.' }), o('Échographie de croissance du troisième trimestre', H, { note: 'Entre 30 et 35 semaines d\'aménorrhée.' })],
      lettre: [o('Maternité ou sage-femme : déclaration de grossesse et consultation prénatale', H, { note: 'Déclaration avant la fin du 3e mois.' })],
      ide: [],
      avoid: [{ text: 'Rattraper le frottis cervico-vaginal si non à jour. Éviter les médicaments tératogènes (AINS après 24 semaines, IEC, sartans, statines) ; vérifier chaque prescription.', source: F }]
    };
  });
  ord('diabete-gestationnel', function () {
    return {
      bio: [o('Glycémie à jeun', F, { note: 'Au premier trimestre en cas de facteur de risque.' }), o('Hyperglycémie provoquée par voie orale 75 g', F, { note: 'Entre 24 et 28 semaines d\'aménorrhée. Seuils : jeûne ≥ 0,92 g/L, H1 > 1,80 g/L, H2 ≥ 1,53 g/L.' }), o('HbA1c', H, { note: 'À 3 mois du post-partum.' })],
      lettre: [o('Diabétologie ou maternité', F, { note: 'Prise en charge spécialisée du diabète gestationnel.' })],
      ide: [o('Éducation thérapeutique et autosurveillance glycémique', F)]
    };
  });
  ord('hyperemese', function () { return { bio: [o('Ionogramme sanguin, créatinine', H), o('Bandelette urinaire (cétonurie)', H)], lettre: [o('Urgences obstétricales ou maternité', H, { note: 'Perte de poids supérieure à 5 %, cétonurie, intolérance alimentaire complète.' })] }; });

  /* ---------- Dépistages ---------- */
  ord('cancer-sein-depistage', function () {
    return { imagerie: [o('Mammographie bilatérale du dépistage organisé', H, { frequency: 'tous les 2 ans de 50 à 74 ans' })], lettre: [o('Dépistage organisé du cancer du sein', H)], avoid: [{ text: 'Pas de dépistage individuel par mammographie avant 50 ans en l\'absence de risque élevé.', source: H }] };
  });
  ord('cancer-colorectal-orient', function () {
    return { bio: [o('Test immunologique fécal du dépistage organisé', H, { frequency: 'tous les 2 ans de 50 à 74 ans' })], lettre: [o('Gastro-entérologie : coloscopie', H, { note: 'Test positif, symptômes, ou risque élevé (antécédent familial ou personnel, maladie inflammatoire).' })] };
  });
  ord('cancer-prostate-orient', function () {
    return { bio: [o('PSA total', H, { note: 'Dépistage individuel après information éclairée.' })], lettre: [o('Urologie', H, { note: 'PSA élevé ou toucher rectal suspect.' })] };
  });
  ord('andropause', function () { return { bio: [o('Testostérone totale à jeun, le matin', H), o('SHBG', H), o('LH, FSH, prolactine', H), o('NFS, glycémie, bilan lipidique', H)], lettre: [o('Endocrinologie', H)] }; });
  ord('gynecomastie', function () { return { bio: [o('Testostérone totale, œstradiol, βHCG, LH, FSH', H), o('Bilan hépatique, TSH, prolactine', H)], imagerie: [o('Échographie mammaire', H)], lettre: [o('Endocrinologie', H)] }; });
  ord('dysfonction-erectile', function (c) {
    return { bio: [o('Glycémie à jeun ou HbA1c', H), o('Bilan lipidique', H), o('Testostérone totale', H, { note: 'Si baisse de libido ou signe d\'hypogonadisme.' })], lettre: [o('Cardiologie', H, { note: 'Dysfonction érectile avec risque cardiovasculaire élevé avant reprise de l\'activité sexuelle.' })] };
  });

  return C;
});
