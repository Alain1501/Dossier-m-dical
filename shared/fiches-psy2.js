/*
 * Fiches de la bibliothèque transformées en conduites à tenir : psychiatrie, addictologie, sommeil.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesPsy2) return C;
  C._fichesPsy2 = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const dfg = function (c) { return c.egfr ? c.egfr.value : null; };
  const lab = function (c, code, months) { const r = c.bio(code); return r && r.months != null && r.months <= months ? r : null; };
  const kg = function (c) { return c.weight ? c.weight.value : null; };
  const opioid = function (c) { return c.takes('opioide'); };

  /* ================== TROUBLE BIPOLAIRE, LITHIUM ================== */
  C.fiche({
    id: 'bipolaire', label: 'Trouble bipolaire, lithium', lib: R + 'trouble-bipolaire',
    match: [/bipolaire/, /manie/, /hypomanie/, /lithium/, /lithemie/, /thymoregulateur/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.takes('lithium') && (c.takes('ains') || c.takes('iec') || c.takes('ara2') || c.takes('thiazidique') || c.takes('diuretique-anse')); }, title: 'Interaction avec le lithium', text: 'AINS, IEC, sartan et diurétiques augmentent la lithémie (risque d\'intoxication) : éviter ou surveiller la lithémie rapprochée.', key: 'ddi' },
      { sev: 'warning', when: function (c) { return c.takes('lithium') && dfg(c) != null && dfg(c) < 60; }, title: 'Lithium et insuffisance rénale', text: function (c) { return 'DFG ' + Math.round(dfg(c)) + ' : risque d\'accumulation, avis du psychiatre pour adapter ou arrêter le lithium.'; }, key: 'rein' },
      { sev: 'warning', when: function (c) { return c.takes('lithium') && !lab(c, 'tsh', 12); }, title: 'Lithium : TSH non récente', text: 'Hypothyroïdie fréquente (20 %) sous lithium : TSH au moins une fois par an.', key: 'tsh' },
      { sev: 'warning', when: function (c) { return c.takes('lithium') && !lab(c, 'creat', 12) && !lab(c, 'dfg', 12); }, title: 'Lithium : fonction rénale non récente', text: 'Créatininémie et calcémie au moins tous les 6 mois à 1 an sous lithium.', key: 'creat' },
      { sev: 'info', when: function (c) { return c.takes('lithium') && c.childbearing && !c.pregnant; }, title: 'Lithium et contraception', text: 'Risque tératogène : contraception efficace et avis spécialisé avant tout projet de grossesse.', key: 'contra' },
    ],
    steps: [
      { phase: 'urgence', title: 'Épisode maniaque ou mixte', key: 'manie', text: 'Urgence psychiatrique. Rechercher des symptômes maniaques devant toute dépression atypique (avant 25 ans, post-partum, 3 épisodes ou plus, réponse atypique aux antidépresseurs).' },
      { phase: 'suivi', title: 'Surveillance du lithium', key: 'suivi', when: function (c) { return c.takes('lithium'); }, text: 'Lithémie tous les 6 mois (trimestrielle la première année ou si fragilité, interaction, doute sur l\'observance), cible 0,6 à 0,8 mEq/L, une semaine après chaque changement de dose. Avec créatininémie, TSH, calcémie. Effets : prise de poids, polyurie, tremblement, hypothyroïdie, hyperparathyroïdie, maladie rénale.', exam: ['Lithémie', 'Créatininémie', 'TSH', 'Calcémie'] },
      { phase: 'orientation', title: 'Prise en charge spécialisée et droits', key: 'spe', text: 'Traitement thymorégulateur équilibré par le psychiatre, suivi au moins annuel. Psychothérapie, évaluation cardiovasculaire renforcée. ALD n° 23, MDPH et mesure de protection à discuter selon le retentissement.' },
    ],
  });

  /* ================== ALCOOL ================== */
  function sevrageHospit(c) {
    const r = [];
    if (c.has('epilepsie')) r.push('antécédent de crise convulsive');
    if (c.takes('benzodiazepine')) r.push('benzodiazépines associées');
    if (c.has('cirrhose')) r.push('hépatopathie');
    if (c.has('bpco') || c.has('saos')) r.push('insuffisance respiratoire possible');
    if (c.bmi && c.bmi >= 30) r.push('obésité');
    if (c.years >= 75) r.push('âge ≥ 75 ans');
    if (c.pregnant) r.push('grossesse');
    return r;
  }
  C.fiche({
    id: 'alcool', label: 'Alcool, mésusage et sevrage', lib: R + 'sevrage-alcool',
    match: [/alcool/, /sevrage alcoolique/, /ethylisme/, /alcoolisme/, /audit/, /delirium/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('ethylisme') && (c.takes('metformine') || c.takes('paracetamol') || c.takes('benzodiazepine')); }, title: 'Alcool et traitements', text: 'Metformine (acidose lactique), paracétamol (hépatotoxicité, 3 g/j au maximum) et benzodiazépines (sédation) : prudence.', key: 'ddi' },
      { sev: 'danger', when: function (c) { return opioid(c) && mt(c, /naltrexone|nalmefene|alcool/); }, title: 'Opioïde et naltrexone ou nalméfène', text: 'Association contre-indiquée (sevrage opioïde, perte d\'efficacité des antalgiques) : ne pas prescrire.', key: 'opioide' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Repérage', key: 'audit', text: 'Score AUDIT-C, consommation moyenne par jour (1 verre standard = 10 g, seuil de mésusage 10 verres par semaine), ivresses ≥ 6 verres, autres toxiques, tabac, cannabis. Alcool zéro pendant la grossesse. Intervention brève, agenda de consommation.' },
      { phase: 'examens', title: 'Bilan', key: 'bilan', text: 'NFS (VGM), GGT, ASAT, ALAT, TP, glycémie, bilan lipidique ; fibrose hépatique non invasive. VGM et GGT à 3, 6 et 12 mois pour le suivi.', exam: ['NFS', 'Gamma-GT', 'ASAT, ALAT', 'TP/INR'] },
      { phase: 'orientation', title: 'Sevrage ambulatoire ou hospitalier', key: 'sevrage', text: function (c) { const h = sevrageHospit(c); return h.length ? 'Sevrage hospitalier à discuter : ' + h.join(', ') + '. Autres indications : isolement ou précarité, syndrome de Korsakoff ou Gayet-Wernicke, syndrome de sevrage important, échecs ambulatoires, comorbidité psychiatrique, demande de l\'entourage.' : 'Sevrage le plus souvent ambulatoire avec suivi médical rapproché. Adresser aux urgences en cas de complication somatique sévère, de crise suicidaire ou d\'agitation avec agressivité.'; } },
      { phase: 'traitement', title: 'Maintien de l\'abstinence', key: 'mai', text: function (c) { return 'Acamprosate ou naltrexone en première intention' + (c.has('cirrhose') ? ' (avis spécialisé en cas d\'insuffisance hépatocellulaire ; baclofène 30 mg/j au maximum en cas de cirrhose)' : '') + '. Réduction de consommation : nalméfène 18 mg à la demande après 15 jours d\'essai de réduction spontanée.'; } },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.takes('benzodiazepine') && !c.has('cirrhose') && !c.has('bpco') && !c.has('saos') && !(c.senior) && !c.pregnant && mt(c, /sevrage alcoolique|sevrage d.?alcool/) && sevrageHospit(c).length === 0; },
        label: 'Diazépam 5 mg (sevrage alcoolique ambulatoire)', sub: 'diazepam', strength: '5 mg', posoInput: '2-2-2-2 à J1 puis 1-1-1-1 à J2 et J3', text: 'Jour 1 : 2 comprimés 4 fois par jour (matin, midi, soir, coucher), jours 2 et 3 : 1 comprimé 4 fois par jour, puis arrêt ou décroissance selon les signes de sevrage (durée maximale 5 à 10 jours)',
        note: 'Sevrage ambulatoire sans critère d\'hospitalisation. Doses adaptées aux symptômes et réduites chez l\'adolescent. À partir de 75 ans ou en cas de cirrhose : oxazépam ou lorazépam avec dose réduite de 30 à 50 %. Pas de conduite de véhicule.' },
      { when: function (c) { return c.adult && !c.pregnant && mt(c, /sevrage alcoolique|sevrage d.?alcool/); },
        label: 'Thiamine (vitamine B1) 500 mg', kind: 'free', text: '500 mg par jour pendant 5 jours puis 250 mg par jour pendant 14 jours (sans malnutrition)',
        note: 'Carence en thiamine fréquente (30 à 80 %). Envisager vitamines B6, PP, C, acide folique, zinc, magnésium quelques jours.' },
      { when: function (c) { return c.adult && !c.pregnant && !opioid(c) && mt(c, /abstinence|maintien.*alcool|envie de boire|craving|alcool/) && !mt(c, /sevrage/) && (c.has('ethylisme') || mt(c, /alcool/)) && (dfg(c) == null || dfg(c) >= 60); },
        label: 'Acamprosate 333 mg', sub: 'acamprosate', strength: '333 mg', posoInput: function (c) { return kg(c) && kg(c) < 60 ? '2 cp le matin, 1 midi, 1 soir' : '2 cp x 3/j'; }, text: function (c) { return kg(c) && kg(c) < 60 ? '4 comprimés par jour en 3 prises (2 le matin, 1 midi, 1 le soir)' : '6 comprimés par jour en 3 prises (2 matin, midi et soir), pendant les repas'; },
        note: 'Introduit dès que possible après le sevrage. Contre-indiqué si DFG < 30 ; DFG 30-60 : dose réduite. Alternative : naltrexone 50 mg par jour (contre-indiquée avec un opioïde).' },
    ],
  });

  /* ================== BOULIMIE ================== */
  C.fiche({
    id: 'boulimie', label: 'Boulimie, hyperphagie, troubles alimentaires', lib: R + 'boulimie-hyperphagie',
    match: [/boulimie/, /hyperphagie/, /tca\b/, /trouble.* alimentaire/, /vomissements provoques/, /scoff/],
    alerts: [
      { sev: 'danger', when: function (c) { const k = c.bio('k'); return k && k.value != null && k.value < 3 && k.months <= 3; }, title: 'Hypokaliémie majeure : hospitalisation', text: 'Une kaliémie sous 3 mmol/L chez un patient boulimique impose l\'hospitalisation.', key: 'k' },
    ],
    steps: [
      { phase: 'examens', title: 'Bilan systématique', key: 'bilan', text: 'Poids et IMC, tension, ionogramme sanguin (potassium), glycémie, créatininémie, ECG si hypokaliémie, bilan dentaire. Questionnaire SCOFF.', exam: ['Ionogramme sanguin', 'Créatininémie', 'Glycémie à jeun', 'ECG'] },
      { phase: 'orientation', title: 'Hospitalisation si besoin', key: 'hospit', text: 'Hypokaliémie majeure, état de mal boulimique ou risque suicidaire. Sinon prise en charge ambulatoire pluridisciplinaire (psychiatre, psychologue, diététicien) avec traitement concomitant de l\'obésité.' },
    ],
  });

  /* ================== JAMBES SANS REPOS ================== */
  C.fiche({
    id: 'sjsr', label: 'Syndrome des jambes sans repos', lib: R + 'syndrome-jambes-sans-repos',
    match: [/jambes sans repos/, /sjsr/, /impatiences/, /ekbom/, /besoin de bouger les jambes/],
    alerts: [
      { sev: 'info', when: function (c) { return c.takes('isrs') || c.takes('antidepresseur-autre') || c.takes('antipsychotique') || c.takes('lithium') || c.takes('antihistaminique'); }, title: 'Médicament aggravant les jambes sans repos', text: 'Antidépresseurs, neuroleptiques, lithium et antihistaminiques sédatifs aggravent le syndrome : substituer si possible.', key: 'iatro' },
    ],
    steps: [
      { phase: 'examens', title: 'Ferritinémie', key: 'ferr', bio: { code: 'ferr', months: 6, label: 'Ferritinémie' }, text: 'Cible > 75 µg/L. En dessous, supplémentation en fer pendant 3 mois puis contrôle.', exam: ['Ferritine', 'NFS', 'Créatininémie'] },
      { phase: 'traitement', title: 'Mesures', key: 'ttt', text: 'Hygiène de sommeil, pas d\'alcool, tabac ni café le soir, activité intellectuelle minutieuse. Traitement spécifique réservé au médecin du sommeil (score IRLS ≥ 11 ou retentissement).' },
    ],
    rx: [
      { when: function (c) { const f = lab(c, 'ferr', 12); return c.adult && !c.pregnant && f && f.value != null && f.value < 75 && !c.takes('fer') && mt(c, /jambes sans repos|sjsr|impatiences|ekbom/); },
        label: 'Fer oral (sulfate ferreux 80 mg de fer)', kind: 'free', text: '1 comprimé par jour à jeun ou un jour sur deux pendant 3 mois, contrôle de la ferritine à la fin',
        note: function (c) { const f = lab(c, 'ferr', 12); return 'Ferritine ' + String(Math.round(f.value)).replace('.', ',') + ' µg/L, cible > 75. Voie intraveineuse en hôpital de jour si échec ou mauvaise tolérance.'; } },
    ],
  });

  /* ================== TDAH ================== */
  C.fiche({
    id: 'tdah', label: 'TDAH (déficit de l\'attention)', lib: R + 'trouble-deficit-attention-tdah',
    match: [/tdah/, /deficit de l.?attention/, /hyperactivite/, /inattention/, /trouble de l.?attention/],
    steps: [
      { phase: 'orientation', title: 'Évaluation spécialisée', key: 'spe', text: 'Toute suspicion de TDAH est adressée au spécialiste (pédopsychiatre, psychiatre, neuropédiatre). Début avant 12 ans, symptômes depuis plus de 6 mois avec retentissement dans au moins deux milieux. Échelles ADHD-RS, SNAP-IV, avis des enseignants.' },
      { phase: 'conseils', title: 'Prise en charge non médicamenteuse', key: 'nm', text: 'Psychoéducation, entraînement aux habiletés parentales, thérapies comportementales, aménagements scolaires (PAP, PPRE, PAI), activité physique. Traitement médicamenteux (méthylphénidate) initié par le spécialiste ; prescription initiale hospitalière. Dossier MDPH si besoin.' },
    ],
  });

  /* ================== ANTIPSYCHOTIQUES : suivi somatique ================== */
  C.fiche({
    id: 'schizophrenie', label: 'Schizophrénie, psychose, suivi somatique', lib: R + 'schizophrenie',
    libLabel: 'Psychiaclic (lien externe de la fiche)',
    match: [/schizophrenie/, /psychose/, /antipsychotique/, /neuroleptique/, /clozapine/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('antipsychotique') && !lab(c, 'glyc', 12) && !lab(c, 'hba1c', 12); }, title: 'Antipsychotique : glycémie non récente', text: 'Surveillance métabolique (poids, tour de taille, glycémie, bilan lipidique) à l\'instauration puis au moins annuellement.', key: 'glyc' },
      { sev: 'warning', when: function (c) { return c.takes('antipsychotique') && !lab(c, 'ldl', 12) && !lab(c, 'chol', 12); }, title: 'Antipsychotique : bilan lipidique non récent', text: 'Bilan lipidique annuel (prise de poids, dyslipidémie, risque cardiovasculaire majoré).', key: 'lipides' },
      { sev: 'info', when: function (c) { return c.takes('antipsychotique') && (c.takes('antiarythmique-ci') || c.takes('amiodarone') || c.takes('digoxine')); }, title: 'Allongement du QT possible', text: 'Antipsychotique et médicament allongeant le QT : ECG avant et après introduction.', key: 'qt' },
    ],
    steps: [
      { phase: 'suivi', title: 'Suivi somatique du patient sous antipsychotique', key: 'somatique', when: function (c) { return c.takes('antipsychotique'); }, text: 'Poids, IMC, tour de taille, pression artérielle, glycémie et bilan lipidique annuels, ECG selon le produit, prolactine si symptômes, tabac, sédentarité, dépistages organisés (cancers), vaccinations. Hors fiche : recommandations générales de surveillance métabolique.' },
      { phase: 'orientation', title: 'Droits et suivi spécialisé', key: 'droits', text: 'Suivi psychiatrique régulier. ALD n° 23, MDPH (AAH, RQTH), mesure de protection juridique si besoin.' },
    ],
  });

  return C;
});
