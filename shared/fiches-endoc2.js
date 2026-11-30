/*
 * Fiches de la bibliothèque transformées en conduites à tenir : hématologie, endocrinologie, gynécologie (suite).
 * Inclut des règles de diagnostic à partir du laboratoire (neutropénie, saturation de la transferrine, LDL très élevé).
 * Seuils issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesEndoc2) return C;
  C._fichesEndoc2 = true;
  const R = 'recommandations/';
  const mt = function (c, re) { return re.test(c.motifText || ''); };
  const fmt = function (v) { return String(Math.round(v * 100) / 100).replace('.', ','); };

  /* ---------- Diagnostic à partir du laboratoire ---------- */
  C.addRule({
    id: 'bio-diag2', lib: null,
    run: function (ctx, K) {
      const recent = function (code, months) { const r = ctx.bio(code); return r && r.months != null && r.months <= (months || 12) ? r : null; };
      const src = function (r) { return r.label + ' du ' + C.frDate(r.date); };
      const pnn = recent('pnn', 6);
      if (pnn && pnn.value != null && pnn.value < 1.5) {
        const other = (recent('hb', 6) && recent('hb', 6).value < (ctx.female ? 12 : 13)) || (recent('plq', 6) && recent('plq', 6).value < 150);
        K.alert(pnn.value < 0.5 || other ? 'danger' : 'warning', 'Neutropénie : ' + fmt(pnn.value) + ' G/L',
          other ? 'Neutropénie associée à une anémie ou une thrombopénie : avis hématologique urgent (hémopathie, aplasie).' :
            'Infection sévère associée : urgence et avis hématologique urgent. Pathologie associée : avis non urgent. Découverte fortuite ou contexte viral : contrôle à 3-4 semaines, bilan complémentaire si persistance à 2-3 mois.',
          { because: src(pnn), key: 'diag-pnn', lib: R + 'neutropenie', libLabel: 'Neutropénie' });
      }
      const ldl = recent('ldl', 12);
      if (ldl && ldl.value != null && ldl.value >= 1.9 && (ldl.value >= 4 || ctx.family['coronaropathie'] || ctx.family['hypercholesterolemie'])) {
        K.alert(ldl.value >= 4 ? 'warning' : 'info', 'LDL cholestérol ' + fmt(ldl.value) + ' g/L : hypercholestérolémie familiale à évoquer',
          (ldl.value >= 4 ? 'LDL ≥ 4 g/L : diagnostic en centre de référence (CEDRA). ' : '') + 'Rechercher une hérédité cardiovasculaire précoce, des xanthomes, un arc cornéen. Bilan : lipides de confirmation, créatinine, albuminurie, bilan hépatique, TSH, cardiologue. Statine de forte intensité (cible LDL < 0,7 g/L) et dépistage des apparentés.',
          { because: src(ldl), key: 'diag-hf', lib: R + 'hypercholesterolemie-familiale', libLabel: 'Hypercholestérolémie familiale' });
      }
      const cst = recent('cst', 12), fe = recent('ferr', 12);
      if (cst && cst.value != null && cst.value > (ctx.female ? 45 : 50) && !(fe && fe.value > (ctx.female ? 200 : 300))) {
        K.alert('warning', 'Saturation de la transferrine ' + fmt(cst.value) + ' %', 'Supérieure à 45 % chez la femme et 50 % chez l\'homme : contrôle à jeun le matin, ferritine, avis hépato-gastroentérologique puis conseil génétique si confirmée (hémochromatose).',
          { because: src(cst), key: 'diag-cst', lib: R + 'hemochromatose', libLabel: 'Hémochromatose' });
      }
      const cort = recent('cort', 12);
      if (cort && cort.value != null && cort.value < 100 && recent('na', 6) && recent('na', 6).value < 135) {
        K.alert('danger', 'Cortisol bas avec hyponatrémie', 'Insuffisance surrénale à évoquer : ACTH, avis endocrinologique urgent, hydrocortisone à débuter rapidement si confirmée.', { because: src(cort), key: 'diag-surr', lib: R + 'insuffisance-surrenale', libLabel: 'Insuffisance surrénale' });
      }
    },
  });

  /* ================== MGUS ================== */
  C.fiche({
    id: 'mgus', label: 'Gammapathie monoclonale (MGUS)', lib: R + 'gammapathie-monoclonale-mgus',
    match: [/gammapathie/, /\bmgus\b/, /pic monoclonal/, /immunoglobuline monoclonale/],
    alerts: [{ sev: 'warning', when: function (c) { const r = c.bio('ca'); return r && r.value > 2.6; }, title: 'Hypercalcémie avec pic monoclonal', text: 'Rechercher un myélome : avis hématologique semi-urgent.', key: 'ca' }],
    steps: [
      { phase: 'examens', title: 'Bilan initial', key: 'bilan', text: 'Examen clinique, créatinine, protéinurie, calcémie corrigée, immunofixation, électrophorèse des protéines urinaires, NFS. Consultation d\'hématologie en cas d\'anomalie.', exam: ['Créatininémie', 'Calcémie', 'Immunofixation', 'NFS', 'Protéinurie'] },
      { phase: 'suivi', title: 'Surveillance', key: 'suivi', text: 'En l\'absence de signe d\'alerte : surveillance clinico-biologique à 3 voire 6 mois puis au moins annuelle.' },
    ],
    rx: [],
  });

  /* ================== HYPERPARATHYROÏDIE ================== */
  C.fiche({
    id: 'hyperparathyroidie', label: 'Hyperparathyroïdie primaire', lib: R + 'hyperparathyroidie-primaire',
    match: [/hyperparathyroidie/, /pth elevee/, /hypercalcemie/],
    alerts: [{ sev: 'info', when: function (c) { return c.takes('thiazidique') || c.takes('lithium') || c.takes('bisphosphonate'); }, title: 'Médicament modifiant le bilan phosphocalcique', text: 'Diurétique thiazidique, lithium et dénosumab ou biphosphonates faussent l\'interprétation du bilan.', key: 'med' }],
    steps: [{ phase: 'examens', title: 'Bilan', key: 'bilan', text: 'Calcémie, albuminémie, phosphorémie, PTH, 25-OH vitamine D, créatinine, calciurie des 24 heures. Interprétable en l\'absence de carence en calcium et en vitamine D et d\'insuffisance rénale. Puis endocrinologue.', exam: ['Calcémie', 'Phosphorémie', 'PTH', 'Vitamine D', 'Créatininémie', 'Calciurie des 24 heures'] }],
    rx: [],
  });

  /* ================== POLYGLOBULIE ================== */
  C.fiche({
    id: 'polyglobulie', label: 'Polyglobulie', lib: R + 'polyglobulie',
    match: [/polyglobulie/, /maladie de vaquez/, /hematocrite elevee/],
    alerts: [{ sev: 'info', when: function (c) { return c.smoker || c.has('saos') || c.has('bpco'); }, title: 'Cause fréquente de polyglobulie secondaire', text: 'Tabagisme, apnées du sommeil, BPCO.', key: 'sec' }],
    steps: [{ phase: 'examens', title: 'Bilan', key: 'bilan', text: 'NFS, frottis sanguin, ferritinémie, bilan rénal et hépatique, calcémie, EPO. Hématologue si persistance. Après 50 ans, évoquer une maladie de Vaquez (JAK2).', exam: ['NFS', 'Ferritinémie', 'Créatininémie', 'Bilan hépatique', 'Calcémie', 'EPO'] }],
    rx: [],
  });

  /* ================== HÉMOCHROMATOSE ================== */
  C.fiche({
    id: 'hemochromatose', label: 'Hémochromatose génétique', lib: R + 'hemochromatose',
    match: [/hemochromatose/, /surcharge en fer/],
    alerts: [],
    steps: [
      { phase: 'traitement', title: 'Saignées', key: 'saignees', text: 'Saignées thérapeutiques pour une ferritine cible ≤ 50 µg/L, dépistage des apparentés du premier degré, suivi spécialisé, hépatoprotection (pas d\'alcool).' },
      { phase: 'administratif', title: 'ALD', key: 'ald', text: 'ALD n°17 (hémochromatose) selon la forme.' },
    ],
    rx: [],
  });

  /* ================== INSUFFISANCE SURRÉNALE ================== */
  C.fiche({
    id: 'insuffisance-surrenale', label: 'Insuffisance surrénale', lib: R + 'insuffisance-surrenale',
    match: [/insuffisance surrenal/, /maladie d.?addison/, /cortisol bas/],
    alerts: [
      { sev: 'danger', when: function (c) { return true; }, title: 'Insuffisance surrénale : risque de décompensation', text: 'Fatigue, anorexie, hypotension, hyponatrémie, hyperkaliémie : cortisol à 8 heures et ACTH, traitement substitutif par hydrocortisone à débuter rapidement si confirmée. Éducation du patient aux situations à risque.', key: 'hc' },
    ],
    steps: [{ phase: 'examens', title: 'Cortisol à 8 heures', key: 'bilan', text: 'Cortisol à 8 heures, ACTH, ionogramme sanguin, glycémie.', exam: ['Cortisol 8 heures', 'ACTH', 'Ionogramme sanguin'] }],
    rx: [],
  });

  /* ================== HYPERCHOLESTÉROLÉMIE FAMILIALE ================== */
  C.fiche({
    id: 'hf', label: 'Hypercholestérolémie familiale', lib: R + 'hypercholesterolemie-familiale',
    match: [/hypercholesterolemie familiale/, /xanthomes?/, /xanthelasma/],
    alerts: [],
    steps: [{ phase: 'traitement', title: 'Prise en charge', key: 'ttt', text: 'Suivi pluridisciplinaire à vie, statine de forte intensité pour un LDL < 0,7 g/L, réduction d\'au moins 50 %, ézétimibe puis anti-PCSK9 si nécessaire. Dépistage des apparentés.' }],
    rx: [],
  });

  /* ================== GYNÉCOLOGIE, SUITE ================== */
  C.fiche({
    id: 'allaitement', label: 'Allaitement', lib: R + 'allaitement',
    match: [/allaitement/, /allaite/],
    when: function (c) { return c.female; },
    alerts: [{ sev: 'warning', when: function (c) { return c.breastfeeding && (c.takes('benzodiazepine') || c.takes('codeine') || c.takes('lithium') || c.takes('amiodarone')); }, title: 'Médicament et allaitement', text: 'Vérifier chaque médicament sur le CRAT (lecrat.fr).', key: 'crat' }],
    steps: [{ phase: 'conseils', title: 'Recommandations', key: 'reco', text: 'Allaitement maternel exclusif à la demande pendant 4 à 6 mois. Café 2 à 3 tasses par jour, alcool déconseillé, arrêt du tabac. Contrôler tous les médicaments sur le CRAT.' }],
    rx: [],
  });

  C.fiche({
    id: 'post-partum', label: 'Post-partum', lib: R + 'post-partum',
    match: [/post.?partum/, /apres l.?accouchement/, /accouchement recent/, /suites de couches/],
    when: function (c) { return c.female; },
    alerts: [{ sev: 'warning', when: function (c) { return mt(c, /tristesse|deprim|pleurs|baby blues|idees noires/); }, title: 'Dépression du post-partum à rechercher', text: 'PHQ-2 ou échelle EPDS systématique.', key: 'dpp' }],
    steps: [
      { phase: 'suivi', title: 'Consultation post-natale', key: 'cs', text: 'Consultation entre 6 et 8 semaines après l\'accouchement. Dépistage de la dépression postnatale (PHQ-2 ou EPDS).' },
      { phase: 'conseils', title: 'Contraception et vaccins', key: 'contra', text: 'Contraception possible dans les 21 jours (implant) ou DIU à la consultation post-natale. Rappel dTcaPolio de l\'entourage si dernier rappel > 10 ans, grippe si nourrisson vulnérable, rubéole et varicelle selon les sérologies.' },
      { phase: 'prevention', title: 'Après césarienne', key: 'cesar', text: 'Contention veineuse 7 à 14 jours, héparine si risque thromboembolique élevé.', when: function (c) { return c.hadPast('cesarienne') || mt(c, /cesarienne/); } },
    ],
    rx: [],
  });

  C.fiche({
    id: 'amenorrhee', label: 'Aménorrhée', lib: R + 'amenorrhee',
    match: [/amenorrhee/, /absence de regles/, /regles absentes/, /retard de regles/],
    when: function (c) { return c.female; },
    alerts: [{ sev: 'info', when: function (c) { return c.childbearing; }, title: 'Éliminer une grossesse', text: 'Test de grossesse (β-hCG) en premier. Aménorrhée explorée sauf grossesse, lactation et ménopause.', key: 'grossesse' }],
    steps: [{ phase: 'examens', title: 'Bilan', key: 'bilan', text: 'β-hCG, œstradiol, FSH, LH, prolactine, TSH, échographie pelvienne. IRM hypothalamo-hypophysaire si gonadotrophines basses. Rechercher carence nutritionnelle, sport intensif, SOPK.', exam: ['β-hCG', 'Œstradiol', 'FSH', 'LH', 'Prolactine', 'TSH', 'Échographie pelvienne'] }],
    rx: [],
  });

  C.fiche({
    id: 'fausse-couche', label: 'Fausse couche spontanée précoce', lib: R + 'fausse-couche-spontanee-precoce',
    match: [/fausse couche/, /avortement spontane/, /saignements? .*grossesse/, /grossesse non evolutive/],
    when: function (c) { return c.female && c.childbearing; },
    alerts: [{ sev: 'danger', title: 'Saignements ou douleurs en début de grossesse', text: 'Sans grossesse intra-utérine connue, éliminer une grossesse extra-utérine : prise en charge urgente (voire SAMU).', key: 'geu' }],
    steps: [{ phase: 'examens', title: 'Bilan', key: 'bilan', text: 'β-hCG, groupe sanguin, échographie pelvienne endovaginale. Prise en charge expectative, médicale (mifépristone, misoprostol) ou chirurgicale, avec soutien psychologique et prévention de l\'allo-immunisation rhésus.', exam: ['β-hCG', 'Groupe sanguin', 'Échographie pelvienne'] }],
    rx: [],
  });

  C.fiche({
    id: 'infertilite', label: 'Infertilité du couple', lib: R + 'infertilite-couple',
    match: [/infertilite/, /pas de grossesse/, /desir de grossesse.*(un an|12 mois)/, /sterilite/],
    alerts: [{ sev: 'info', when: function (c) { return c.female && c.years >= 35; }, title: 'Femme de 35 ans et plus', text: 'Le bilan est débuté dès 6 mois sans grossesse.', key: 'age35' }],
    steps: [
      { phase: 'examens', title: 'Bilan de la femme', key: 'femme', text: 'TSH, sérologies IST, prélèvement vaginal, échographie pelvienne endovaginale à J2-J3. FSH, LH, œstradiol, AMH si baisse de la réserve ovarienne.', when: function (c) { return c.female; }, exam: ['TSH', 'Sérologies IST', 'Échographie pelvienne'] },
      { phase: 'examens', title: 'Bilan de l\'homme', key: 'homme', text: 'Spermogramme, spermocytogramme, spermoculture, sérologies IST.', exam: ['Spermogramme', 'Spermocytogramme'] },
      { phase: 'conseils', title: 'Mesures', key: 'mesures', text: 'Arrêt du tabac, régime méditerranéen, poids. Centre d\'assistance médicale à la procréation.' },
    ],
    rx: [],
  });

  return C;
});
