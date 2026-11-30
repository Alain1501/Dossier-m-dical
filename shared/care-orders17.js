/* Ordonnances rédigées, lot 17 : cardiologie, endocrinologie, nutrition, hématologie.
 * Chaque ligne porte sa source : 'fiche' ou 'hors fiche, à valider'. Posologies usuelles : connaissances de référence. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.ou) return C;
  if (C._mineIdx == null) C._mineIdx = C._registry.SUGGEST.length;
  const U = C.ou, rx = U.rx, ord = function (id, fn) { C.addOrders(id, fn, true); }, o = function (label, src, extra) { const x = U.o(label, src, extra); if (extra && extra.urgency === 'urgent' && /urgence|samu|hospitalis/i.test(label)) x.redflag = true; return x; }, re = U.re, F = U.F, H = U.H;
  const LT4 = [25, 50, 75, 88, 100, 112, 125, 137, 150, 175, 200];
  const lt4 = function (x) { return LT4.reduce(function (b, v) { return Math.abs(v - x) < Math.abs(b - x) ? v : b; }, LT4[0]); };
  const kg = function (c) { return c.weight && c.weight.value ? c.weight.value : null; };
  const noAsa = function (c) { return c.allergic(/aspirine|acide acetylsalicylique|salicyl/).length > 0 || c.takes('avk') || c.takes('aod'); };

  /* ---------- Douleur thoracique ---------- */
  rx('douleur-thoracique', [
    { when: function (c) { return c.adult && !noAsa(c) && re(/constrictive|oppression|irradi|effort|angor|sca|infarctus|sueurs|dyspnee/)(c); },
      label: 'Aspirine 250 mg à 500 mg, dose unique en attendant le SAMU', sub: 'acide acétylsalicylique', strength: '500 mg', posoInput: '1 x 1 dose unique',
      text: '250 à 500 mg à croquer en une prise, en attendant le SAMU', note: 'Suspicion de syndrome coronarien aigu, sans contre-indication (allergie, anticoagulant, saignement). L\'appel du SAMU prime sur toute prescription.', src: H },
  ]);
  ord('douleur-thoracique', function () {
    return {
      imagerie: [o('Électrocardiogramme 12 dérivations', F, { urgency: 'urgent', note: 'Dans les 10 minutes suivant la suspicion de syndrome coronarien aigu, avec interprétation spécialisée. Refaire des tracés dans l\'attente du SAMU.' })],
      bio: [o('Troponine ultrasensible', H, { note: 'Selon l\'avis des urgences ou du SAMU, ne retarde pas le transfert.' })],
      lettre: [o('SAMU 15 ou urgences', F, { urgency: 'urgent', note: 'Douleur thoracique avec signe de gravité ou suspicion de syndrome coronarien aigu, embolie pulmonaire ou dissection aortique.' })],
      avoid: [{ text: 'Ne pas différer l\'appel du SAMU pour réaliser des examens.', source: H }]
    };
  });

  /* ---------- Palpitations et fibrillation atriale ---------- */
  const faBio = function () {
    return [o('NFS', F), o('Ionogramme sanguin', F), o('Créatinine avec DFG CKD-EPI', F), o('Rapport albuminurie/créatininurie', F), o('Glycémie à jeun', F), o('TP, TCA', F), o('TSH', F), o('ASAT, ALAT, GGT, PAL, bilirubine', F), o('Ferritine', F, { note: 'Recherche d\'une hémochromatose.' })];
  };
  ord('palpitations', function (c) {
    return {
      bio: faBio(),
      imagerie: [o('Électrocardiogramme 12 dérivations', F), o('Échocardiographie transthoracique', H, { note: 'Palpitations avec arythmie documentée, souffle ou cardiopathie.' }), o('Holter-ECG des 24 heures ou plus', H, { note: 'Palpitations paroxystiques non documentées à l\'ECG.' })],
      lettre: [o('Cardiologie', H, { note: 'Arythmie documentée, palpitations avec syncope, cardiopathie ou ECG anormal.' })]
    };
  });
  ord('fibrillation-atriale', function (c) {
    const r = { bio: faBio(), imagerie: [o('Électrocardiogramme 12 dérivations', F), o('Échocardiographie transthoracique', F)], lettre: [o('Cardiologie', F, { note: 'Choix de la stratégie (rythme ou fréquence) et de l\'anticoagulation.' })], avoid: [] };
    if (c.takes('antiarythmique-ci') || c.takes('amiodarone')) r.bio.push(o('TSH et bilan hépatique', F, { frequency: 'à 3 mois puis tous les 6 à 12 mois', note: 'Surveillance sous amiodarone.' }));
    if (c.takes('digoxine')) r.bio.push(o('Digoxinémie', F));
    if (c.takes('avk')) r.bio.push(o('INR', H, { frequency: 'selon le schéma d\'équilibre', note: 'Surveillance du traitement par antivitamine K.' }));
    return r;
  });
  rx('fibrillation-atriale', [
    { when: function (c) { return c.adult && !c.takes('avk') && !c.takes('aod') && !(c.egfr && c.egfr.value < 30); },
      label: 'Apixaban 5 mg', sub: 'apixaban', strength: '5 mg', posoInput: '1 x 2/j au long cours', text: '1 comprimé matin et soir, au long cours',
      note: function (c) { return 'Anticoagulant oral direct si le score CHA₂DS₂-VASc le justifie (à calculer). Dose réduite à 2,5 mg x 2/j si au moins 2 critères parmi âge ≥ 80 ans, poids ≤ 60 kg, créatininémie ≥ 133 µmol/L.' + (c.egfr ? '' : ' Créatinine à vérifier avant.'); }, src: H },
    { when: function (c) { return c.adult && !c.takes('bbloquant'); },
      label: 'Bisoprolol 2,5 mg', sub: 'bisoprolol', strength: '2,5 mg', posoInput: '1 x 1/j', text: '1 comprimé par jour, à adapter à la fréquence cardiaque',
      note: 'Contrôle de la fréquence cardiaque si FA rapide. Éviter en cas d\'asthme sévère, de bradycardie ou de bloc.', src: H },
  ]);

  /* ---------- Dyspnée ---------- */
  ord('dyspnee', function (c) {
    return {
      imagerie: [o('Radiographie thoracique de face et profil', H, { note: 'Dyspnée sans cause évidente.' }), o('Électrocardiogramme 12 dérivations', F), o('Échocardiographie transthoracique', H, { note: 'Suspicion d\'insuffisance cardiaque.' })],
      bio: [o('NFS', H), o('NT-proBNP', F, { note: 'Suspicion d\'insuffisance cardiaque.' }), o('Créatinine, ionogramme sanguin', H), o('D-dimères', H, { note: 'Seulement si probabilité clinique d\'embolie pulmonaire non forte, à interpréter selon l\'âge.' }), o('TSH', H)],
      kine: [],
      lettre: [o('SAMU 15 ou urgences', F, { urgency: 'urgent', note: 'Dyspnée aiguë mal tolérée, œdème aigu du poumon, polypnée, cyanose, saturation basse.' }), o('Pneumologie : épreuves fonctionnelles respiratoires', H, { note: 'Dyspnée chronique inexpliquée.' })]
    };
  });

  /* ---------- Diabète de type 2 : suivi ---------- */
  ord('diabete-consult', function (c) {
    const r = { bio: [], imagerie: [], lettre: [], ide: [], avoid: [] };
    if (c.bioDue('hba1c', 3)) r.bio.push(o('HbA1c', F, { frequency: 'tous les 3 à 6 mois' }));
    r.bio.push(o('Bilan lipidique (LDL, HDL, cholestérol total, triglycérides) à jeun', F, { frequency: 'tous les ans' }));
    r.bio.push(o('Créatininémie avec DFG CKD-EPI', F, { frequency: 'tous les ans' }), o('Rapport albuminurie/créatininurie sur échantillon', F, { frequency: 'tous les ans' }));
    r.bio.push(o('ASAT, ALAT, GGT, PAL, TP, plaquettes (score FIB-4)', F, { frequency: 'tous les ans' }));
    if (c.has('hta')) r.bio.push(o('Ionogramme sanguin', F, { frequency: 'tous les ans' }));
    r.imagerie.push(o('Électrocardiogramme de repos', F, { frequency: 'tous les ans' }));
    r.lettre.push(o('Ophtalmologie : fond d\'œil ou rétinographie', F, { frequency: 'tous les 2 ans si bien contrôlé, tous les ans sinon' }));
    r.lettre.push(o('Podologue : bilan du risque de lésion du pied', H, { note: 'Gradation du risque podologique, soins de pédicurie remboursés selon le grade.' }));
    if (c.egfr && c.egfr.value < 45) r.lettre.push(o('Néphrologie', F, { note: 'DFG inférieur à 45 mL/min/1,73 m² ou déclin rapide.' }));
    r.lettre.push(o('Diabétologie ou éducation thérapeutique', H, { note: 'Déséquilibre persistant, insulinothérapie envisagée.' }));
    return r;
  });

  /* ---------- Fatigue ---------- */
  ord('fatigue', function (c) {
    return {
      bio: [o('NFS', F), o('Ferritine', F), o('TSH', H), o('Glycémie à jeun', H), o('CRP', H), o('Créatinine avec DFG', H), o('Ionogramme sanguin, calcium', H), o('ASAT, ALAT, GGT', H)],
      lettre: [], avoid: [{ text: 'Pas de supplémentation en vitamines ou en fer sans carence documentée.', source: H }]
    };
  });

  /* ---------- Vertiges ---------- */
  rx('vertiges', [
    { when: function (c) { return c.adult && re(/positionnel|vppb|changement de position|tourne.*lit/)(c); },
      label: 'Manœuvre libératoire (Epley), pas de médicament', kind: 'free', text: 'Manœuvre de repositionnement par le médecin, un kinésithérapeute ou un ORL', note: 'Vertige positionnel paroxystique bénin : traitement par manœuvre, les antivertigineux sont peu utiles.', src: F },
  ]);
  ord('vertiges', function (c) {
    return {
      kine: [o('Rééducation vestibulaire et manœuvres de repositionnement', F, { note: 'Vertige positionnel avec gêne importante ou risque de chute.' })],
      bio: [o('Glycémie capillaire', H, { note: 'Éliminer une hypoglycémie devant un malaise.' })],
      lettre: [o('ORL : examen vestibulaire', F, { note: 'Premier épisode de vertige positionnel, signes atypiques ou fragilité.' }), o('Urgences ou neurologie', F, { urgency: 'urgent', note: 'Signe d\'alerte neurologique : ne pas manquer un AVC.' })],
      avoid: [{ text: 'Pas de traitement vestibulosuppresseur au long cours.', source: H }]
    };
  });

  /* ---------- Thyroïde ---------- */
  const tshBio = function () { return [o('TSH', F, { note: 'T4 libre en cascade si TSH anormale.' })]; };
  ord('hypothyroidie', function (c) {
    const r = { bio: tshBio(), lettre: [], imagerie: [], avoid: [{ text: 'Pas de dosage de T3 libre ni d\'anticorps antithyroïdiens en routine. Pas de dosage de TSH au cours d\'une pathologie aiguë.', source: F }] };
    r.bio.push(o('T4 libre', F, { note: 'En cascade si la TSH est supérieure à la borne.' }));
    if (c.age && c.age.years < 60) r.bio.push(o('Anticorps anti-TPO', F, { note: 'Une seule fois, si cause auto-immune du sujet jeune suspectée.' }));
    if (c.takes('levothyroxine')) r.bio = [o('TSH', F, { frequency: 'à 6-8 semaines après chaque changement de dose, puis tous les 3 mois jusqu\'à équilibre, puis tous les ans' })];
    r.lettre.push(o('Endocrinologie', F, { note: 'Avis entre 10 et 20 mUI/L après 65 ans, grossesse, cardiopathie, goitre ou nodule.' }));
    return r;
  });
  ord('hypothyroidie-fruste', function () {
    return { bio: [o('TSH et T4 libre', F, { frequency: 'à 6 semaines', note: 'Contrôle d\'une TSH élevée sans T4 libre basse.' }), o('Anticorps anti-TPO', F, { note: 'Une seule fois si cause auto-immune.' })], avoid: [{ text: 'Pas de traitement d\'emblée si TSH < 10 mUI/L, surtout après 65 ans.', source: F }] };
  });
  rx('hyperthyroidie', [
    { when: function (c) { const t4 = c.bio('t4l'); return c.adult && !c.takes('antithyroidien') && t4 && t4.refHigh != null && t4.value > t4.refHigh; },
      label: 'Thiamazole 20 mg', sub: 'thiamazole', strength: '20 mg', posoInput: '1 x 1/j', text: '1 comprimé par jour le matin',
      note: 'Dose initiale usuelle 20 à 30 mg/j. Bilan préthérapeutique NFS et bilan hépatique. Informer du risque d\'agranulocytose : consulter en urgence si fièvre ou angine.', src: H },
    { when: function (c) { return c.adult && !c.takes('bbloquant') && !c.has('asthme'); },
      label: 'Propranolol 40 mg', sub: 'propranolol', strength: '40 mg', posoInput: '1 x 2/j', text: '1 comprimé deux fois par jour', note: 'Contrôle des symptômes adrénergiques en attendant l\'effet des antithyroïdiens. Contre-indiqué en cas d\'asthme.', src: H },
  ]);
  ord('hyperthyroidie', function (c) {
    return {
      bio: [o('TSH', F), o('T4 libre', F), o('T3 libre', F, { note: 'Si TSH basse avec T4 libre normale.' }), o('Anticorps anti-récepteur de la TSH (TRAK)', F, { note: 'Hyperthyroïdie avérée.' }), o('NFS, ASAT, ALAT, PAL, bilirubine', H, { note: 'Bilan avant antithyroïdiens de synthèse.' })],
      imagerie: [o('Échographie thyroïdienne', F, { note: 'Bilan d\'imagerie de l\'hyperthyroïdie, scintigraphie selon l\'avis endocrinologique.' })],
      lettre: [o('Endocrinologie', F, { note: 'Hyperthyroïdie avérée.' })],
      avoid: [{ text: 'Ne pas prescrire d\'iode ni de produit de contraste iodé sans avis.', source: H }]
    };
  });

  /* ---------- Dyslipidémie ---------- */
  rx('dyslipidemie', [
    { when: function (c) { return c.adult && !c.takes('statine') && (c.has('coronaropathie') || c.has('avc') || c.has('aomi') || c.has('dt2') || c.has('dt1') || c.has('irc') || re(/ldl|cholesterol|prevention|statine/)(c)); },
      label: function (c) { return c.has('coronaropathie') || c.has('avc') || c.has('aomi') ? 'Atorvastatine 40 mg' : 'Atorvastatine 20 mg'; },
      sub: 'atorvastatine', strength: function (c) { return c.has('coronaropathie') || c.has('avc') || c.has('aomi') ? '40 mg' : '20 mg'; }, posoInput: '1 x 1/j le soir', text: '1 comprimé par jour le soir',
      note: 'Dose à ajuster à la cible de LDL-cholestérol selon le niveau de risque cardiovasculaire. Bilan lipidique de contrôle à 4-12 semaines. Prévention secondaire : statine de haute intensité.', src: F },
    { when: function (c) { return c.adult && c.takes('statine') && c.bio('ldl') && c.bio('ldl').value > 0.7 && (c.has('coronaropathie') || c.has('avc')); },
      label: 'Ézétimibe 10 mg', sub: 'ézétimibe', strength: '10 mg', posoInput: '1 x 1/j', text: '1 comprimé par jour', note: 'Si la cible de LDL n\'est pas atteinte sous statine, ou en cas d\'intolérance aux statines.', src: F },
  ]);
  ord('dyslipidemie', function (c) {
    const r = { bio: [o('Exploration d\'une anomalie lipidique (cholestérol total, HDL, LDL, triglycérides)', F, { note: 'Deux dosages espacés de 1 à 12 semaines. À jeun si diabète, syndrome métabolique ou hypertriglycéridémie.' }), o('Glycémie à jeun', F), o('TSH', F), o('Créatinine, rapport albuminurie/créatininurie', F), o('PAL, bilirubine', F), o('ASAT, ALAT, CPK', F, { note: 'Avant une statine.' })], lettre: [], avoid: [] };
    if (c.bio('ldl') && c.bio('ldl').value > 2) r.lettre.push(o('Spécialiste : hypercholestérolémie familiale', F, { note: 'LDL supérieur à 2 g/L.' }));
    r.avoid.push({ text: 'Pas de complément alimentaire hypocholestérolémiant sans évaluation cardiovasculaire.', source: F });
    return r;
  });

  /* ---------- Anémie et carences ---------- */
  ord('anemie', function (c) {
    const r = { bio: [o('NFS avec réticulocytes', F), o('Ferritine avec CRP', F), o('Coefficient de saturation de la transferrine', H), o('Créatinine', F, { note: 'Facteur de risque d\'insuffisance rénale.' }), o('Vitamines B9 et B12', F, { note: 'Sujet âgé.' })], imagerie: [], lettre: [] };
    r.bio.push(o('Sérologie cœliaque : IgA totales et anticorps anti-transglutaminase IgA', F, { note: 'Carence martiale chronique ou anémie inexpliquée.' }), o('Électrophorèse de l\'hémoglobine', F, { note: 'Ferritine normale chez un sujet originaire d\'Asie, d\'Afrique ou de Méditerranée, avant endoscopie.' }), o('ECBU, bandelette urinaire', F));
    if (c.male || (c.female && c.years >= 50) || c.menopause) r.lettre.push(o('Gastro-entérologie : fibroscopie gastrique et coloscopie', F, { note: 'Homme ou femme ménopausée avec anémie ferriprive : endoscopies rapides.' }));
    if (c.female && c.childbearing) r.lettre.push(o('Examen gynécologique', F, { note: 'Recherche de ménorragies.' }));
    return r;
  });
  rx('carence-b12', [
    { when: function (c) { return c.adult; },
      label: 'Cyanocobalamine (vitamine B12) 1 000 µg injectable', sub: 'cyanocobalamine', strength: '1 000 µg', posoInput: '1 injection par jour pendant 1 semaine puis 1 par semaine pendant 4 semaines puis 1 par mois', text: '1 injection intramusculaire de 1 mg selon le schéma d\'attaque puis d\'entretien',
      note: 'Carence confirmée, surtout si manifestations neurologiques ou maladie de Biermer. Une voie orale à forte dose est possible en l\'absence de signe neurologique.', src: H },
  ]);
  ord('carence-b12', function () {
    return {
      bio: [o('Anticorps anti-facteur intrinsèque', F, { note: 'En l\'absence de cause évidente de carence.' }), o('Folates sériques', F), o('Ferritine', F), o('Sérologie cœliaque', F, { note: 'Aucune cause retrouvée.' }), o('Sérologie Helicobacter pylori', F), o('NFS avec VGM', H)],
      lettre: [o('Gastro-entérologie : endoscopie œsogastroduodénale', F, { note: 'Suspicion de gastrite auto-immune ou signes digestifs.' })]
    };
  });
  rx('vitamine-d', [
    { when: function (c) { return c.adult; },
      label: 'Colécalciférol (vitamine D3) 100 000 UI', sub: 'colécalciférol', strength: '100 000 UI', posoInput: '1 ampoule tous les 15 jours pendant 2 mois', text: '1 ampoule buvable tous les 15 jours, 4 ampoules au total',
      note: 'Correction d\'une carence (taux < 30 nmol/L) ou d\'un déficit, puis apport d\'entretien de 800 à 1 000 UI/j. Cible > 50 nmol/L, > 75 nmol/L après 65 ans ou en cas de chutes.', src: F },
    { when: function (c) { return c.child && c.years < 18; },
      label: 'Colécalciférol 400 à 800 UI par jour', sub: 'colécalciférol', strength: '400 UI', posoInput: '1 x 1/j', text: '400 à 800 UI par jour pendant toute la croissance', note: 'Supplémentation systématique de l\'enfant.', src: F },
  ]);
  ord('vitamine-d', function () {
    return { bio: [o('25-OH vitamine D', F, { note: 'Dosage initial seulement pour certaines pathologies (ostéoporose, malabsorption, insuffisance rénale, sujet âgé chuteur). Contrôle à 3 mois après la correction.' }), o('Calcémie, phosphorémie', H)], avoid: [{ text: 'Pas de dosage systématique de la vitamine D chez le sujet sain.', source: F }] };
  });

  /* ---------- AVC ---------- */
  ord('avc', function () {
    return {
      lettre: [o('SAMU 15 : filière AVC', F, { urgency: 'urgent', note: 'Déficit neurologique brutal : appel immédiat, heure de début des symptômes à noter.' }), o('Cardiologie et neurologie vasculaire', F, { note: 'Bilan post-AVC, Holter-ECG implantable si AVC ischémique sans cause retrouvée.' })],
      imagerie: [o('Électrocardiogramme', F)],
      avoid: [{ text: 'Ne pas administrer d\'aspirine ni d\'antihypertenseur avant l\'imagerie cérébrale.', source: H }]
    };
  });

  /* ---------- Obésité ---------- */
  ord('obesite', function (c) {
    const r = { bio: [o('NFS', F), o('ASAT, ALAT, GGT', F), o('Uricémie', F), o('Ionogramme sanguin, créatininémie avec DFG', F), o('Glycémie à jeun', F), o('Bilan lipidique', F)], imagerie: [o('Électrocardiogramme de repos', F)], lettre: [], ide: [], kine: [] };
    if (c.bmi && c.bmi >= 35) r.lettre.push(o('Nutritionniste : prise en charge de niveau 2', F, { note: 'IMC de 35 à 49 kg/m² avec une comorbidité ou un retentissement.' }));
    if (c.bmi && c.bmi >= 50) r.lettre.push(o('Centre spécialisé de l\'obésité : niveau 3', F, { note: 'IMC supérieur ou égal à 50 kg/m².' }));
    r.lettre.push(o('Diététicien', H, { note: 'Accompagnement diététique.' }));
    r.kine.push(o('Activité physique adaptée', H, { note: 'Prescription d\'activité physique adaptée selon l\'état cardiorespiratoire.' }));
    return r;
  });

  return C;
});
