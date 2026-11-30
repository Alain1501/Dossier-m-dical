/*
 * Fiches de la bibliothèque transformées en conduites à tenir : pneumologie, ORL allergique, sommeil.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesResp) return C;
  C._fichesResp = true;
  const R = 'recommandations/';

  /* ================== BPCO ================== */
  C.fiche({
    id: 'bpco', label: 'BPCO, bronchite chronique, tabagisme et toux', lib: R + 'bronchopneumopathie-chronique-obstructive',
    match: [/bpco/, /bronchite chronique/, /emphyseme/, /spirometrie/, /exacerbation/, /broncho.?pneumopathie/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('bpco') && c.smoker; }, title: 'BPCO et tabagisme actif', text: 'Le sevrage tabagique est le facteur principal de ralentissement du déclin du VEMS : à proposer à chaque consultation.', key: 'tab' },
      { sev: 'info', when: function (c) { return c.has('bpco') && c.takes('bbloquant'); }, title: 'Bêtabloquant et BPCO', text: 'La BPCO n\'est pas une contre-indication aux bêtabloquants (cardiosélectifs).', key: 'bb' },
      { sev: 'warning', when: function (c) { return c.has('bpco') && c.takes('benzodiazepine'); }, title: 'Benzodiazépine et BPCO', text: 'Risque de dépression respiratoire : réévaluer la prescription.', key: 'bzd' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Tabagisme, expositions, dyspnée', key: 'q', text: 'Paquets-années (≥ 20), expositions professionnelles et domestiques (chauffage bois/charbon), toux chronique, expectorations, infections respiratoires récidivantes. Dyspnée selon l\'échelle mMRC, questionnaire CAT.' },
      { phase: 'examens', title: 'Spirométrie avec test de réversibilité', key: 'spiro', text: 'Diagnostic : VEMS/CV < 0,7 non réversible. Compléter par NFS (éosinophilie), glycémie, lipides, radiographie thoracique, consultations pneumologique et cardiologique.', exam: ['Spirométrie (EFR) avec test de réversibilité', 'NFS', 'Radiographie thoracique'] },
      { phase: 'traitement', title: 'Mesures générales', key: 'gen', text: 'Sevrage tabagique, vaccinations (Covid-19, grippe, pneumocoque, VRS après 65 ans), activité physique, réhabilitation respiratoire, prévention cardiovasculaire, équilibre nutritionnel.' },
      { phase: 'traitement', title: 'Bronchodilatateurs selon la sévérité', key: 'bd', text: 'Bronchodilatateur de courte durée en cas de gêne. Dyspnée ou exacerbation : bronchodilatateur de longue durée (LABA ou LAMA), puis bithérapie LABA + LAMA ; corticoïdes inhalés guidés par les exacerbations et l\'éosinophilie (trithérapie). Vérifier la technique d\'inhalation.' },
      { phase: 'suivi', title: 'Suivi', key: 'suivi', text: 'Tous les 1 à 3 mois après chaque modification, puis 1 à 4 fois par an. Spirométrie annuelle, nombre d\'exacerbations et d\'hospitalisations, SpO₂, ECG et NT-proBNP annuels, ostéodensitométrie tous les 3-5 ans.' },
    ],
    rx: [
      { when: function (c) { return !c.child && (c.has('bpco') || /bpco|bronchite chronique|emphyseme|exacerbation/.test(c.motifText || '')) && !c.takes('bronchodilatateur'); },
        label: 'Salbutamol 100 µg (bronchodilatateur de courte durée)', sub: 'salbutamol', strength: '100', posoInput: '2 bouffées si gêne',
        text: '1 à 2 bouffées en cas de gêne respiratoire, à renouveler au besoin', note: 'Bronchodilatateur de courte durée à disposition. Dyspnée ou exacerbation persistantes : bronchodilatateur de longue durée (LABA ou LAMA).' },
    ],
  });

  /* ================== RHINITE ALLERGIQUE ================== */
  C.fiche({
    id: 'rhinite-allergique', label: 'Rhinite allergique, rhume des foins', lib: R + 'rhinite-allergique',
    match: [/rhinite/, /rhume des foins/, /allergie (aux )?(pollens|acariens)/, /eternuements/, /nez qui coule/, /pollinose/],
    alerts: [
      { sev: 'info', when: function (c) { return c.has('asthme'); }, title: 'Asthme associé', text: 'Un asthme est fréquemment associé à la rhinite allergique : évaluer le contrôle de l\'asthme (avis pneumologique en cas de suspicion).', key: 'asthme' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Fréquence et sévérité (classification ARIA)', key: 'q', text: 'Intermittente ou persistante ; modérée à sévère si symptômes gênants, sommeil perturbé, activités scolaires, professionnelles ou de loisirs perturbées. Rechercher asthme, dermatite atopique, conjonctivite allergique.' },
      { phase: 'examens', title: 'Tests cutanés (prick-tests)', key: 'prick', text: 'Hors rhinite saisonnière typique, le bilan comprend des prick-tests aux pneumallergènes.', exam: ['Prick-tests aux pneumallergènes'] },
      { phase: 'conseils', title: 'Éviction de l\'allergène et lavage du nez', key: 'evic', text: 'Éviction ciblée de l\'allergène identifié, désobstruction rhino-pharyngée. Carte des pollens en saison.' },
      { phase: 'traitement', title: 'Stratégie médicamenteuse', key: 'ttt', text: 'Légère à modérée : antihistaminique H1 oral de 2e ou 3e génération (cétirizine, loratadine). Modérée à sévère ou obstruction nasale prédominante : corticoïde nasal, dose doublée si contrôle insuffisant chez l\'adulte. Non contrôlée : associer corticoïde et antihistaminique nasaux. Éviter les corticoïdes oraux. Chez l\'enfant de 1 à 3 ans : antihistaminique oral seul.' },
    ],
    rx: [
      { when: function (c) { return c.adult && !c.takes('antihistaminique') && !c.pregnant; },
        label: 'Cétirizine 10 mg', sub: 'cetirizine', strength: '10 mg', posoInput: '1 x 1/j pendant 1 mois', text: '1 comprimé par jour, de préférence le soir',
        note: function (c) { return 'Rhinite légère à modérée. Somnolence possible' + (c.senior ? ' (sujet âgé : prudence, risque de chute)' : '') + '.'; } },
      { when: function (c) { return c.adult && !c.takes('corticonasal') && !c.pregnant; },
        label: 'Corticoïde nasal (béclométasone)', kind: 'free', text: '1 pulvérisation dans chaque narine 2 fois par jour (dose à doubler chez l\'adulte si contrôle insuffisant)',
        note: 'Rhinite modérée à sévère ou obstruction nasale prédominante. Pulvériser avec la main opposée, ne pas se moucher immédiatement. Efficacité équivalente entre corticoïdes nasaux.' },
    ],
  });

  /* ================== APNÉES DU SOMMEIL ================== */
  C.fiche({
    id: 'saos', label: 'Apnées du sommeil, ronflements', lib: R + 'syndrome-apnees-obstructives-sommeil',
    match: [/apnee/, /saos/, /sahos/, /ronflement/, /somnolence/, /ppc\b/, /sommeil non reparateur/],
    alerts: [
      { sev: 'info', when: function (c) { return c.bmi && c.bmi >= 40 || c.has('dt2') || c.has('fa') || c.has('coronaropathie') || c.has('avc'); }, title: 'Dépistage des apnées justifié', text: 'Obésité grade 3, diabète, fibrillation atriale ou maladie cardiovasculaire : dépistage systématique.', key: 'depist' },
      { sev: 'warning', when: function (c) { return c.takes('benzodiazepine'); }, title: 'Benzodiazépine', text: 'Aggravent les apnées : réduire la consommation d\'hypnotiques.', key: 'bzd' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Questionnaire STOP-BANG', key: 'sb', text: 'Sommeil non réparateur, somnolence, fatigue, hypertension non contrôlée, reflux nocturne, nycturie, céphalées matinales, ronflements.' },
      { phase: 'examens', title: 'Polygraphie ventilatoire', key: 'pg', text: 'Polysomnographie si probabilité forte et polygraphie normale.', exam: ['Polygraphie ventilatoire nocturne'] },
      { phase: 'orientation', title: 'Prise en charge spécialisée', key: 'spe', text: 'Pression positive continue ou orthèse d\'avancée mandibulaire (centre du sommeil). PPC remboursée si utilisée au moins 4 h par nuit ; renouvellement possible par le médecin traitant à 3 ans.' },
      { phase: 'conseils', title: 'Mesures générales', key: 'gen', text: 'Correction du surpoids, activité physique, arrêt du tabac, réduction de l\'alcool et des hypnotiques, dormir sur le côté si apnées positionnelles, traitement d\'une rhinite associée. Dépister anxiété et dépression (PHQ-4).' },
    ],
  });

  return C;
});
