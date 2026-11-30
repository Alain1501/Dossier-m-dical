/*
 * Fiches de la bibliothèque transformées en conduites à tenir : endocrinologie, lipides, hématologie, métabolisme.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 * Unités du dossier : TSH mUI/L, vitamine D ng/mL (1 ng/mL = 2,5 nmol/L), B12 pmol/L (180 pg/mL = 133 pmol/L),
 * acide urique µmol/L (50 mg/L = 297 µmol/L), LDL g/L, ferritine µg/L.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesEndo) return C;
  C._fichesEndo = true;
  const R = 'recommandations/';
  const H = C.fh, fmt = H.fmt, lab = H.lab, dfg = H.dfg;
  const nearestLT4 = function (ug) {
    const doses = [25, 50, 75, 88, 100, 112, 125, 137, 150, 175, 200];
    return doses.reduce(function (b, d) { return Math.abs(d - ug) < Math.abs(b - ug) ? d : b; }, doses[0]);
  };

  /* ================== HYPOTHYROÏDIE ================== */
  const lt4Start = function (ctx) {
    const w = ctx.weight && ctx.weight.value;
    const fragile = ctx.years >= 65 || ctx.has('coronaropathie') || ctx.has('ic') || ctx.has('fa');
    if (ctx.child) return { txt: '2 µg/kg/j chez l\'enfant', dose: null };
    if (ctx.has('coronaropathie') || ctx.has('ic') || ctx.has('fa')) return { txt: 'cardiopathie : 12,5 à 25 µg/j, augmentation prudente (surveillance clinique et ECG)', dose: 25 };
    if (ctx.years >= 65) return { txt: 'sujet âgé : 1,1 à 1,3 µg/kg/j' + (w ? ' (soit ' + Math.round(w * 1.1) + ' à ' + Math.round(w * 1.3) + ' µg/j)' : ''), dose: w ? nearestLT4(w * 1.2) : 25 };
    if (w) return { txt: '1,6 µg/kg/j × ' + fmt(w) + ' kg = ' + Math.round(w * 1.6) + ' µg/j', dose: nearestLT4(w * 1.6) };
    return { txt: '1,6 µg/kg/j (poids non noté dans le dossier : à peser)', dose: 50 };
  };
  C.fiche({
    id: 'hypothyroidie', label: 'Hypothyroïdie, TSH, thyroïde', lib: R + 'hypothyroidie',
    match: [/hypothyro/, /\btsh\b/, /thyroid/, /levothyrox/, /hashimoto/, /goitre/],
    when: function (c) { return !/hyperthyro|basedow|thyrotoxic|tsh (basse|effondree)/.test(c.motifText || ''); },
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('avk'); }, title: 'Lévothyroxine et AVK', text: 'La lévothyroxine modifie l\'INR chez les patients sous AVK : contrôler l\'INR après toute modification de dose.', key: 'avk' },
      { sev: 'warning', when: function (c) { return c.takes('amiodarone') || c.takes('lithium'); }, title: 'Médicament thyréotoxique ou goitrigène', text: 'Amiodarone ou lithium au traitement : cause iatrogène possible de dysthyroïdie.', key: 'iatro' },
      { sev: 'warning', when: function (c) { return c.pregnant; }, title: 'Grossesse', text: 'Les besoins en lévothyroxine augmentent pendant la grossesse. Avis endocrinologique et critères de TSH propres à la grossesse (voir la fiche).', key: 'gross' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Symptômes et causes', text: 'Fatigue, frilosité, constipation, prise de poids, ralentissement, dépilation. Antécédents auto-immuns (maladie cœliaque), post-partum, irradiation cervicale, trisomie 21, traitements (amiodarone, lithium, interféron, inhibiteurs de tyrosine kinase). Ne jamais débuter un traitement sans dosage préalable de la TSH.', key: 'q' },
      { phase: 'examen', title: 'Palpation de la thyroïde', text: 'Goitre ferme, hétérogène ou atrophique. Nodule ou goitre : avis endocrinologique.', key: 'ex' },
      { phase: 'examens', title: 'TSH puis T4 libre', bio: { code: 'tsh', months: 2, label: 'TSH' }, text: 'Le diagnostic est biologique. Hypothyroïdie avérée : TSH > 10 mUI/L (> 20 à partir de 65 ans) et T4L sous l\'intervalle du laboratoire. TSH isolée élevée avec T4L normale : hypothyroïdie fruste, à contrôler à 6 semaines.', key: 'tsh', exam: ['TSH'] },
      { phase: 'examens', title: 'T4 libre', bio: { code: 't4l', months: 2, label: 'T4 libre' }, text: 'À comparer à l\'intervalle du laboratoire.', key: 't4l', exam: ['T4 libre'] },
      { phase: 'examens', title: 'Anticorps anti-TPO', text: 'Utiles en cas d\'hypothyroïdie fruste (aident à décider du traitement) ou de suspicion de Hashimoto.', key: 'tpo', when: function (c) { const t = lab(c, 'tsh', 3); return t && t.value > 4; }, exam: ['Anticorps anti-TPO'] },
      { phase: 'examens', title: 'Retentissement : bilan lipidique et hémoglobine', text: 'L\'hypothyroïdie peut donner une hypercholestérolémie, une anémie normocytaire, une hyponatrémie, une élévation des CPK.', key: 'ret', when: function (c) { const t = lab(c, 'tsh', 3); return t && t.value > 4; } },
      { phase: 'traitement', title: function (c) { const t = lab(c, 'tsh', 3); return t && t.value > (c.years >= 65 ? 20 : 10) ? 'TSH ' + fmt(t.value) + ' : lévothyroxine indiquée si la T4L est basse' : 'Indication de lévothyroxine à poser selon la TSH et la T4L'; }, key: 'indic', text: function (c) { return c.years >= 65 ? 'Après 65 ans : débuter si TSH > 20 mUI/L à 2 reprises, jamais si < 10. Avis endocrinologique entre 10 et 20 mUI/L.' : 'TSH > 10 mUI/L avec T4L basse : traitement substitutif. TSH entre la limite haute et 10 : voir la conduite pour l\'hypothyroïdie fruste.'; } },
      { phase: 'conseils', title: 'Modalités de prise de la lévothyroxine', key: 'conseil', text: 'Prise unique le matin à jeun, 20 à 30 minutes avant toute prise orale. Délai d\'au moins 2 heures avant calcium, fer ou topiques digestifs. Mentionner « non substituable » sur l\'ordonnance.' },
      { phase: 'suivi', title: 'Titration puis surveillance', key: 'suivi', text: 'Paliers de 12 µg toutes les 6 à 8 semaines selon la TSH et la clinique (cible dans l\'intervalle du laboratoire ; chez le sujet de plus de 65 ans, valeurs hautes de l\'intervalle et toujours > 1 mUI/L). Patient équilibré après 2 TSH consécutives dans l\'intervalle, à 3 mois d\'écart. Puis TSH à 6 mois et une fois par an. Si TSH déséquilibrée : vérifier d\'abord le mode de prise. Pas de dosage de T4L ni d\'anticorps en suivi.' },
      { phase: 'orientation', title: 'Avis endocrinologique', key: 'avis', text: 'Au diagnostic, en cas de comorbidité (coronaropathie, auto-immunité), nodule ou goitre, grossesse ou désir de grossesse, 65 ans et plus avec TSH entre 10 et 20, symptômes persistants ou mauvaise tolérance.' },
    ],
    rx: [
      {
        when: function (c) { if (c.takes('levothyroxine') || c.child) return false; const t = lab(c, 'tsh', 3); return t && t.value > (c.years >= 65 ? 20 : 10); },
        label: function (c) { const s = lt4Start(c); return 'Lévothyroxine ' + (s.dose || 25) + ' µg'; },
        text: function (c) { const s = lt4Start(c); return '1 comprimé le matin à jeun, ' + s.txt; },
        sub: 'levothyroxine', strength: function (c) { return (lt4Start(c).dose || 25) + ' µg'; }, posoInput: '1 x 1/j pendant 3 mois',
        note: function (c) { const t = lab(c, 'tsh', 3); return 'TSH ' + fmt(t.value) + ' mUI/L du ' + C.frDate(t.date) + '. Confirmer que la T4L est sous l\'intervalle du laboratoire. TSH à 6-8 semaines.' + (c.years >= 65 ? ' Avis endocrinologique conseillé entre 10 et 20 mUI/L.' : ''); },
      },
      {
        when: function (c) { if (!c.takes('levothyroxine')) return false; const t = lab(c, 'tsh', 6); return t && t.value > 4.5; },
        label: 'Augmenter la lévothyroxine de 12 µg', kind: 'info',
        text: function (c) { const t = lab(c, 'tsh', 6); return 'TSH ' + fmt(t.value) + ' mUI/L sous lévothyroxine : vérifier la prise (à jeun, à distance du fer et du calcium) avant d\'augmenter par palier de 12 µg.'; },
      },
      {
        when: function (c) { if (!c.takes('levothyroxine')) return false; const t = lab(c, 'tsh', 6); return t && t.value < 0.4; },
        label: 'Surdosage possible en lévothyroxine', kind: 'info',
        text: function (c) { const t = lab(c, 'tsh', 6); return 'TSH ' + fmt(t.value) + ' mUI/L : rechercher tachycardie, palpitations, insomnie ; envisager de diminuer la dose' + (c.years >= 65 ? ' (risque de fibrillation atriale et d\'ostéoporose)' : '') + '.'; },
      },
    ],
  });

  C.fiche({
    id: 'hypothyroidie-fruste', label: 'TSH élevée isolée (hypothyroïdie fruste)', lib: R + 'hypothyroidie-fruste',
    match: [/hypothyroidie fruste/, /tsh (un peu )?(elevee|haute|augmentee)/, /tsh limite/],
    steps: [
      { phase: 'examens', title: 'Contrôle de la TSH et de la T4L à 6 semaines', text: 'TSH entre 4 et 10 mUI/L : renouveler TSH + T4L à 6 semaines avant de conclure. Après 60 ans, la limite supérieure de TSH est la décennie du patient (8 mUI/L de 80 à 89 ans).', exam: ['TSH', 'T4 libre'], key: 'ctl' },
      { phase: 'examens', title: 'Anticorps anti-TPO', text: 'Un résultat positif oriente vers le traitement.', exam: ['Anticorps anti-TPO'], key: 'tpo' },
      { phase: 'traitement', title: 'Indications à la lévothyroxine', key: 'indic', text: 'TSH > 10 mUI/L (> 20 après 65 ans, avis entre 10 et 20), anticorps anti-TPO positifs, signes cliniques, goitre, maladie cardiovasculaire ou facteurs de risque cardiovasculaire. Débuter à 25-50 µg/j (demi-dose si sujet de plus de 65 ans fragile), paliers de 12 µg toutes les 6-8 semaines.' },
      { phase: 'suivi', title: 'Sans traitement : surveillance de la TSH', key: 'suivi', text: 'À 1 an puis tous les 2-3 ans. Après 65 ans : à 3-6 mois, 6 mois plus tard, puis annuelle. Annuelle en cas d\'antécédent de traitement thyroïdien chirurgical ou radioactif. Si aucune amélioration clinique malgré une TSH normalisée sur 3-4 mois, l\'arrêt peut se discuter.' },
    ],
    alerts: [
      { sev: 'info', when: function (c) { return c.has('coronaropathie') || c.has('ic') || c.has('avc') || c.has('hta') || c.has('dt2') || c.has('dyslipidemie'); }, title: 'Facteur de risque cardiovasculaire noté', text: 'Un antécédent ou un facteur de risque cardiovasculaire fait partie des indications au traitement par lévothyroxine.', key: 'cv' },
    ],
    rx: [{
      when: function (c) { if (c.takes('levothyroxine') || c.child) return false; const t = lab(c, 'tsh', 3); if (!t) return false; const seuil = c.years >= 65 ? 20 : 10; return t.value > seuil && !c.pregnant; },
      label: function (c) { return 'Lévothyroxine ' + (c.years >= 65 ? 25 : 50) + ' µg'; },
      text: function (c) { return '1 comprimé le matin à jeun (25 à 50 µg/j pour débuter' + (c.years >= 65 ? ', demi-dose si fragile' : '') + '), paliers de 12 µg toutes les 6 à 8 semaines'; },
      sub: 'levothyroxine', strength: function (c) { return (c.years >= 65 ? 25 : 50) + ' µg'; }, posoInput: '1 x 1/j pendant 3 mois',
      note: function (c) { const t = lab(c, 'tsh', 3); return 'TSH ' + fmt(t.value) + ' mUI/L : au-dessus du seuil de traitement de la fiche. T4L à vérifier.'; },
    }],
  });

  /* ================== HYPERTHYROÏDIE ================== */
  C.fiche({
    id: 'hyperthyroidie', label: 'Hyperthyroïdie, TSH basse', lib: R + 'hyperthyroidie',
    match: [/hyperthyro/, /basedow/, /thyrotoxic/, /tsh (basse|effondree)/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.takes('amiodarone'); }, title: 'Amiodarone au traitement', text: 'Dysthyroïdie sous amiodarone : avis endocrinologique et cardiologique.', key: 'amio' },
      { sev: 'warning', when: function (c) { return c.childbearing || c.pregnant; }, title: 'Femme en âge de procréer', text: 'Contraception efficace pendant le traitement par antithyroïdiens de synthèse (risque fœtal) ; grossesse ou projet de grossesse : avis spécialisé.', key: 'gross' },
      { sev: 'warning', when: function (c) { return c.has('asthme') || c.has('bpco'); }, title: 'Bêtabloquant non cardiosélectif', text: 'Asthme ou BPCO noté : le propranolol est déconseillé, choisir un cardiosélectif (bisoprolol) avec prudence.', key: 'bb' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Signes de thyrotoxicose', text: 'Tachycardie, palpitations, nervosité, amaigrissement, thermophobie, diarrhée. Rechercher une dépression inexpliquée chez le sujet âgé. Injection récente de produit de contraste iodé ou amiodarone.', key: 'q' },
      { phase: 'examen', title: 'Pouls, tension, thyroïde, yeux', text: 'Fréquence cardiaque, tremblement, goitre, orbitopathie (maladie de Basedow). Rechercher une fibrillation atriale.', key: 'ex' },
      { phase: 'examens', title: 'TSH puis T4L et T3L', bio: { code: 'tsh', months: 1, label: 'TSH' }, text: 'TSH effondrée (< 0,1 mUI/L) avec T4L élevée : hyperthyroïdie avérée. TSH entre 0,1 et 0,4 à 2 reprises avec T4L et T3L normales : hyperthyroïdie fruste.', exam: ['TSH'], key: 'bilan' },
      { phase: 'examens', title: 'T4 libre et T3 libre', bio: { code: 't4l', months: 1, label: 'T4 libre' }, text: 'T3L utile si TSH basse avec T4L normale.', exam: ['T4 libre', 'T3 libre'], key: 't4l' },
      { phase: 'examens', title: 'Anticorps anti-récepteur de la TSH (TRAK)', text: 'Seuls anticorps à doser. Si TRAK négatifs : échographie thyroïdienne et scintigraphie.', exam: ['Anticorps anti-récepteur de la TSH (TRAK)'], key: 'trak', when: function (c) { const t = lab(c, 'tsh', 3); return !t || t.value < 0.1; } },
      { phase: 'examens', title: 'ECG et NFS avant antithyroïdien', text: 'Bilan de départ avant ATS : NFS et bilan hépatique ; ECG si palpitations.', key: 'ecg', when: function (c) { const t = lab(c, 'tsh', 3); return t && t.value < 0.1; } },
      { phase: 'traitement', title: 'Mesures générales', text: 'Repos, bêtabloquant non cardiosélectif (propranolol 20-40 mg 4 fois par jour), arrêt du tabac. Les antithyroïdiens de synthèse (carbimazole 20-40 mg/j ou thiamazole 15-30 mg/j) sont débutés sur avis endocrinologique, pour 12 à 18 mois.', key: 'ttt' },
      { phase: 'orientation', title: 'Avis endocrinologique avec bilan de moins de 3 mois', text: 'Hyperthyroïdie avérée, enfant, projet de grossesse ou grossesse, patient sous amiodarone, discussion de traitement radical. Hyperthyroïdie fruste persistante : adresser au spécialiste.', key: 'avis' },
      { phase: 'suivi', title: 'Hyperthyroïdie fruste sans traitement', text: 'TSH tous les 6 à 12 mois. Traitement envisagé avant 65 ans si cardiopathie ou facteur de risque cardiovasculaire, ostéoporose, périménopause sans traitement ; après 65 ans si TSH sous 0,1 mUI/L.', key: 'fruste' },
    ],
    rx: [{
      when: function (c) { return !c.child && !c.takes('bbloquant') && !c.has('asthme') && !c.has('bpco') && (function () { const t = lab(c, 'tsh', 3); return t && t.value < 0.1; })(); },
      label: 'Propranolol 40 mg', sub: 'propranolol', strength: '40 mg', posoInput: '1 x 2/j pendant 1 mois',
      text: 'Symptomatique en attendant l\'avis spécialisé (la fiche indique 20 à 40 mg quatre fois par jour)',
      note: function (c) { const t = lab(c, 'tsh', 3); return 'TSH ' + fmt(t.value) + ' mUI/L. Contre-indiqué en cas d\'asthme ou de BPCO ; prudence en cas d\'insuffisance cardiaque.'; },
    }],
  });

  /* ================== DYSLIPIDÉMIE ET STATINES ================== */
  const riskLevel = function (c) {
    const secondary = c.has('coronaropathie') || c.has('avc') || c.has('aomi');
    if (c.has('coronaropathie') && c.has('aomi')) return { n: 5, label: 'extrême', target: 0.4, sec: true };
    if (secondary) return { n: 4, label: 'très élevé (prévention secondaire)', target: 0.55, sec: true };
    const d = dfg(c);
    const alb = lab(c, 'acr', 12);
    if (d != null && d < 30) return { n: 4, label: 'très élevé (insuffisance rénale sévère)', target: 0.55, sec: false };
    if (c.has('dt1') || c.has('dt2')) {
      if ((alb && alb.value >= 3) || c.has('retinopathie')) return { n: 4, label: 'très élevé (diabète compliqué)', target: 0.55, sec: false };
      return { n: 3, label: 'élevé (diabète)', target: 0.7, sec: false };
    }
    if (d != null && d < 45) return { n: 3, label: 'élevé (insuffisance rénale modérée)', target: 0.7, sec: false };
    const ldl = lab(c, 'ldl', 24);
    if (ldl && ldl.value > 1.9) return { n: 3, label: 'élevé (LDL > 1,9 g/L)', target: 0.7, sec: false };
    return null;
  };
  C.fiche({
    id: 'dyslipidemie', label: 'Cholestérol, dyslipidémie, statine', lib: R + 'dyslipidemie',
    match: [/cholesterol/, /dyslipid/, /\bldl\b/, /lipid/, /statine/, /hypercholest/, /triglycerid/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('statine') && c.takes('antibiotique') && /clarithro|erythro/.test(C.norm(c.drugName('antibiotique'))); }, title: 'Statine et macrolide', text: 'Risque de rhabdomyolyse : suspendre la statine pendant le macrolide.', key: 'macro' },
      { sev: 'warning', when: function (c) { return c.has('hypothyroidie') && !c.takes('levothyroxine'); }, title: 'Hypothyroïdie non traitée', text: 'Cause secondaire d\'hypercholestérolémie à corriger avant de conclure.', key: 'hypo' },
      { sev: 'info', when: function (c) { return c.takes('contraceptif'); }, title: 'Contraception œstroprogestative', text: 'Les œstrogènes augmentent les triglycérides et peuvent majorer l\'effet des statines.', key: 'co' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Facteurs de risque et causes secondaires', key: 'q', text: 'Tabac, hypertension, diabète, hérédité cardiovasculaire, hypercholestérolémie familiale, maladie rénale, goutte, VIH. Causes secondaires : hypothyroïdie, cholestase, syndrome néphrotique, alcool, œstrogènes, corticoïdes, rétinoïdes, diurétiques, bêtabloquants.' },
      { phase: 'examen', title: 'PA, poids, IMC, pouls périphériques, tendons', key: 'ex', text: 'Examen des tendons (xanthomes) et de l\'iris si hypercholestérolémie familiale suspectée. Dépister les apnées du sommeil en cas de maladie cardiovasculaire.' },
      { phase: 'examens', title: 'Bilan lipidique (non à jeun)', bio: { code: 'ldl', months: 12, label: 'Bilan lipidique' }, key: 'ldl', text: 'LDL recommandé au moins une fois dans la vie, dès 40 ans ou en cas de facteur de risque ; à jeun seulement en cas de syndrome métabolique, diabète ou hypertriglycéridémie.', exam: ['Bilan lipidique (cholestérol total, HDL, LDL, triglycérides)'] },
      { phase: 'examens', title: 'TSH, glycémie, créatinine, ASAT/ALAT, CPK selon le contexte', key: 'sec', text: 'Rechercher une cause secondaire avant traitement. ASAT avant de débuter une statine.', exam: ['TSH', 'Glycémie à jeun', 'Créatinine', 'ASAT, ALAT'] },
      { phase: 'traitement', title: function (c) { const r = riskLevel(c); return r ? 'Risque cardiovasculaire ' + r.label + ' : cible de LDL < ' + fmt(r.target) + ' g/L' : 'Déterminer le risque cardiovasculaire (SCORE2)'; }, key: 'risque', text: function (c) { const r = riskLevel(c); const l = lab(c, 'ldl', 24); const base = r ? (r.sec ? 'Statine de haute intensité systématique quel que soit le LDL, réduction d\'au moins 50 %' : 'Statine de haute intensité si LDL ≥ ' + (r.n >= 4 ? '0,7' : '1') + ' g/L, réduction d\'au moins 50 %') + '. ' : 'Sans maladie cardiovasculaire, diabète ni insuffisance rénale : calculer le SCORE2 (< 2 % faible : LDL cible < 1,16 g/L ; 2 à 10 % : < 1 g/L ; 10 à 20 % : < 0,7 g/L ; ≥ 20 % : < 0,55 g/L). '; return base + (l ? 'Dernier LDL : ' + fmt(l.value) + ' g/L (' + C.frDate(l.date) + ').' : 'Aucun LDL dans le dossier.'); } },
      { phase: 'conseils', title: 'Mesures hygiéno-diététiques', key: 'mhd', text: 'Arrêt du tabac, alimentation, activité physique, perte de poids, limitation de l\'alcool. Pamplemousse à éviter sous statine.' },
      { phase: 'suivi', title: 'Contrôle 8 semaines après chaque changement de dose', key: 'suivi', text: 'ASAT et LDL à 8 semaines (4 à 12) après chaque changement, puis annuellement. Cible non atteinte avec risque élevé : ajouter l\'ézétimibe. Suivi cardiologique systématique si risque élevé.' },
    ],
    rx: [
      {
        when: function (c) { if (c.takes('statine') || c.child || c.pregnant) return false; const r = riskLevel(c); const l = lab(c, 'ldl', 24); if (!r) return false; if (r.sec) return true; return !!(l && l.value >= (r.n >= 4 ? 0.7 : 1)); },
        label: function (c) { const r = riskLevel(c); return (r.sec ? 'Atorvastatine 40 mg' : 'Atorvastatine 40 mg'); },
        text: '1 comprimé par jour, le soir (statine de haute intensité : atorvastatine 40-80 mg ou rosuvastatine 20-40 mg)',
        sub: 'atorvastatine', strength: '40 mg', posoInput: '1 x 1/j pendant 3 mois',
        note: function (c) { const r = riskLevel(c); const l = lab(c, 'ldl', 24); const d = dfg(c); return 'Risque cardiovasculaire ' + r.label + ', cible de LDL < ' + fmt(r.target) + ' g/L' + (l ? ' (LDL ' + fmt(l.value) + ' g/L)' : '') + '. ' + (d != null && d < 30 ? 'Insuffisance rénale sévère : l\'atorvastatine reste possible (élimination hépatique). ' : '') + (c.takes('contraceptif') ? 'Contraception œstroprogestative : concentrations d\'œstrogènes augmentées. ' : '') + 'ASAT avant, puis ASAT et LDL à 8 semaines.'; },
      },
      {
        when: function (c) { if (!c.takes('statine')) return false; const r = riskLevel(c); const l = lab(c, 'ldl', 12); return r && r.n >= 3 && l && l.value >= r.target && !c.takes('ezetimibe'); },
        label: 'Ajouter l\'ézétimibe 10 mg', sub: 'ezetimibe', strength: '10 mg', posoInput: '1 x 1/j pendant 3 mois',
        text: '1 comprimé par jour, en association à la statine',
        note: function (c) { const r = riskLevel(c); const l = lab(c, 'ldl', 12); return 'LDL ' + fmt(l.value) + ' g/L sous statine, cible < ' + fmt(r.target) + ' g/L. Existe en association fixe avec l\'atorvastatine ou la rosuvastatine. Anti-PCSK9 sur avis cardiologique si risque très élevé.'; },
      },
    ],
  });

  /* ================== ANÉMIE ET CARENCE EN FER ================== */
  C.fiche({
    id: 'anemie', label: 'Anémie, carence en fer, ferritine basse', lib: R + 'anemie-ferriprive',
    match: [/anemie/, /carence (martiale|en fer)/, /ferritine/, /\bfer\b/, /pale/, /hemoglobine basse/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('ains') || c.takes('avk') || c.takes('aod') || c.takes('antiagregant'); }, title: 'Traitement pouvant saigner', text: 'AINS, antiagrégant ou anticoagulant au long cours : cause possible de saignement occulte.', key: 'saign' },
      { sev: 'info', when: function (c) { return c.takes('ipp') || c.takes('metformine'); }, title: 'IPP ou metformine', text: 'Peuvent diminuer l\'absorption du fer ou de la vitamine B12 : doser la B12 si l\'anémie n\'est pas microcytaire.', key: 'abs' },
      { sev: 'warning', when: function (c) { return c.has('irc') || c.has('ic'); }, title: 'Insuffisance cardiaque ou rénale', text: 'La supplémentation en fer est spécifique dans ce contexte : avis spécialisé.', key: 'spec' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Pertes sanguines et signes', key: 'q', text: 'Gynécologiques (règles abondantes, grossesse, contraception), digestives (dyspepsie, saignements, hémorroïdes), épistaxis, hématurie. Régime alimentaire, thé, dons du sang, chirurgie gastrique ou bariatrique. Dyspnée, fatigue, vertiges, perlèche, glossite, koïlonychie, pagophagie, jambes sans repos.' },
      { phase: 'examens', title: 'NFS et ferritine', key: 'nfs', bio: { code: 'ferr', months: 3, label: 'Ferritine' }, text: 'Anémie : hémoglobine < 12 g/dL chez la femme (11 si grossesse), < 13 g/dL chez l\'homme. Carence martiale : ferritine < 45 µg/L (30 pendant la grossesse). Ferritine augmentée en cas d\'inflammation : CRP associée.', exam: ['NFS', 'Ferritine', 'CRP'] },
      { phase: 'examens', title: 'Bilan étiologique de la carence martiale', key: 'etio', text: 'BU et ECBU ; examen gynécologique ; sérologie cœliaque (IgA totales et IgA anti-transglutaminase) si carence chronique ou anémie inexpliquée ; électrophorèse de l\'hémoglobine en cas de microcytose avec ferritine normale.', exam: ['ECBU', 'IgA totales et IgA anti-transglutaminase'] },
      { phase: 'examens', title: 'Fibroscopie et coloscopie', key: 'endo', when: function (c) { return c.male || c.years >= 50 || c.menopause; }, text: function (c) { return (c.male ? 'Homme' : 'Femme de 50 ans et plus ou ménopausée') + ' avec carence martiale : endoscopies digestives haute et basse pour éliminer une cause tumorale (une cause digestive est retrouvée dans 1 à 10 % des cas). Débuter le fer pendant le bilan, sauf coloscopie dans les 2 semaines.'; } },
      { phase: 'suivi', title: 'Surveillance après traitement', key: 'suivi', text: 'Hémoglobine à 1 mois, mensuelle jusqu\'à correction, puis trimestrielle pendant 1 an, semestrielle pendant 2-3 ans. Remontée de l\'hémoglobine < 2 g/dL à 1 mois : fer un jour sur deux ou fer intraveineux, dosage de B9 et B12.' },
    ],
    rx: [{
      when: function (c) { if (c.takes('fer')) return false; const f = lab(c, 'ferr', 6); return f && f.value < 45 && !c.has('ic') && !c.has('irc'); },
      label: 'Fer par voie orale (50 à 100 mg de fer élément)', sub: 'fer', strength: '80', posoInput: '1 x 1/j pendant 3 mois',
      text: '1 comprimé de 50 à 100 mg de fer élément par jour, à distance des repas, jusqu\'à 3 mois après la normalisation de l\'hémoglobine',
      note: function (c) { const f = lab(c, 'ferr', 6); const hb = lab(c, 'hb', 6); return 'Ferritine ' + fmt(f.value) + ' µg/L' + (hb ? ', hémoglobine ' + fmt(hb.value) + ' g/dL' : '') + '. Mauvaise tolérance : un jour sur deux, puis sirop, puis voie intraveineuse. Inefficace en cas de maladie inflammatoire de l\'intestin. Vitamine C favorise l\'absorption.'; },
    }],
  });

  /* ================== VITAMINE B12 ================== */
  C.fiche({
    id: 'carence-b12', label: 'Carence en vitamine B12', lib: R + 'carence-vitamine-b12',
    match: [/b12/, /biermer/, /cobalamine/, /macrocyt/, /paresthesie/, /fourmillement/],
    when: function () { return true; },
    alerts: [
      { sev: 'info', when: function (c) { return c.takes('metformine') || c.takes('ipp'); }, title: 'Traitement favorisant la carence en B12', text: function (c) { return 'Sous ' + [c.takes('metformine') ? 'metformine' : '', c.takes('ipp') ? 'IPP' : ''].filter(Boolean).join(' et ') + ' : doser la vitamine B12 devant fatigue, anémie ou signes neurologiques.'; }, key: 'drug' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Signes et facteurs de risque', key: 'q', text: 'Fatigue inexpliquée, glossite, paresthésies, troubles de la marche, troubles cognitifs, dépression ou anxiété, vision floue. Régime végétarien ou vegan, gastrectomie ou chirurgie bariatrique, résection iléale, maladie cœliaque, auto-immunité thyroïdienne, diabète de type 1, protoxyde d\'azote.' },
      { phase: 'examens', title: 'Dosage de la vitamine B12', key: 'b12', bio: { code: 'b12', months: 6, label: 'Vitamine B12' }, text: 'Carence affirmée sous 180 pg/mL (133 pmol/L), peu probable au-delà de 350 pg/mL (258 pmol/L). Entre les deux : homocystéine ou acide méthylmalonique et B9 selon les symptômes.', exam: ['Vitamine B12', 'Folates (B9)', 'NFS'] },
      { phase: 'orientation', title: 'Facteur intrinsèque et avis gastro-entérologique', key: 'gastro', text: 'Si aucun facteur de risque ou échec de la supplémentation.' },
      { phase: 'suivi', title: 'Réévaluation à 3 mois', key: 'suivi', text: 'Signes, symptômes et doses réellement prises (1 mois si grossesse ou allaitement). Supplémentation à vie sauf si la cause est résolue.' },
    ],
    rx: [
      {
        when: function (c) { const b = lab(c, 'b12', 12); return b && b.value < 133 && !c.has('gastrectomie') && !c.takes('metformine') && !c.takes('ipp'); },
        label: 'Vitamine B12 par voie orale', kind: 'free',
        text: '250 µg par jour pendant 15 à 30 jours, puis 250 µg tous les 10 jours au long cours (carence d\'apports)',
        note: function (c) { const b = lab(c, 'b12', 12); return 'B12 ' + fmt(b.value) + ' pmol/L (carence sous 133). Voie intramusculaire si malabsorption (Biermer, gastrectomie, résection iléale), symptômes sévères ou échec oral.'; },
      },
      {
        when: function (c) { const b = lab(c, 'b12', 12); return b && b.value < 133 && (c.takes('metformine') || c.takes('ipp')); },
        label: 'Vitamine B12 : traitement d\'entretien oral de 1 à 2 mg par jour', kind: 'free',
        text: 'Cause médicamenteuse (metformine ou IPP) : entretien oral 1 à 2 mg/j possible ; ou 1 ampoule de 1000 µg IM par jour pour 10 ampoules puis 1 par mois si malabsorption.',
        note: function (c) { const b = lab(c, 'b12', 12); return 'B12 ' + fmt(b.value) + ' pmol/L. Réévaluer l\'indication de l\'IPP.'; },
      },
    ],
  });

  /* ================== VITAMINE D ================== */
  C.fiche({
    id: 'vitamine-d', label: 'Vitamine D', lib: R + 'vitamine-d',
    match: [/vitamine d/, /\bvit d\b/, /25 ?oh/, /rachitisme/, /osteomalacie/],
    steps: [
      { phase: 'examens', title: 'Dosage de la 25-OH vitamine D, seulement pour certaines pathologies', key: 'dos', bio: { code: 'vitd', months: 6, label: 'Vitamine D' }, text: 'Cible ≥ 50 nmol/L (20 ng/mL) chez l\'adulte ; ≥ 75 nmol/L (30 ng/mL) à partir de 65 ans, en cas de chutes ou de pathologie à risque. Carence < 30 nmol/L (12 ng/mL). Ne pas supplémenter au-delà de 150 nmol/L (60 ng/mL).', exam: ['25-OH vitamine D'] },
      { phase: 'conseils', title: 'Calcium et vitamine D', key: 'ca', text: 'Une supplémentation en calcium est nécessaire en cas de comorbidité. Vitamine D mieux absorbée pendant les repas.' },
      { phase: 'traitement', title: 'Enfant : supplémentation quotidienne', key: 'enfant', when: function (c) { return c.child; }, text: '400 à 800 UI par jour pendant toute la croissance.' },
    ],
    rx: [{
      when: function (c) { if (c.child) return false; const v = lab(c, 'vitd', 12); const cible = c.years >= 65 || c.has('osteoporose') || c.has('chutes') ? 30 : 20; return v && v.value < cible; },
      label: 'Vitamine D3 50 000 UI (correction)', sub: 'cholecalciferol', strength: '50 000', posoInput: '1 x 1/semaine pendant 8 semaines',
      text: function (c) { const v = lab(c, 'vitd', 12); return v.value < 20 ? '1 ampoule ou capsule de 50 000 UI par semaine pendant 8 semaines' : '1 ampoule ou capsule de 50 000 UI par semaine pendant 4 semaines'; },
      note: function (c) { const v = lab(c, 'vitd', 12); const cible = c.years >= 65 || c.has('osteoporose') || c.has('chutes') ? '75 nmol/L (30 ng/mL)' : '50 nmol/L (20 ng/mL)'; return 'Vitamine D ' + fmt(v.value) + ' ng/mL (' + Math.round(v.value * 2.5) + ' nmol/L), cible ' + cible + '. Puis entretien : 50 000 UI par mois pendant 3 à 6 mois, nouveau dosage 1 semaine après la fin ; chez l\'ostéoporotique 800 à 1000 UI par jour. Prise pendant le repas. Apports calciques ≥ 1 g/j.'; },
    }],
  });

  /* ================== GOUTTE ================== */
  const colchOk = function (c) { const d = dfg(c); return !(d != null && d < 30) && !c.takes('statine') ; };
  C.fiche({
    id: 'goutte', label: 'Goutte, crise d\'arthrite du gros orteil, hyperuricémie', lib: R + 'goutte', noTitle: true,
    match: [/goutte/, /hyperuricemie (avec|et) (goutte|crise)/, /crise d.?acide urique/, /gros orteil/, /podagre/, /arthrite (aigue|du pied)/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.takes('thiazidique') || c.takes('diuretique-anse'); }, title: 'Diurétique hyperuricémiant', text: 'Substituer le diurétique si possible.', key: 'diur' },
      { sev: 'danger', when: function (c) { return c.takes('statine'); }, title: 'Colchicine et statine', text: 'Association à risque (toxicité musculaire et neurologique) : réduire la dose de colchicine et surveiller, ou préférer une autre option.', key: 'statine' },
      { sev: 'danger', when: function (c) { return c.takes('ains') ? false : (dfg(c) != null && dfg(c) < 30); }, title: 'Insuffisance rénale sévère', text: 'Colchicine contre-indiquée et AINS à éviter ; corticoïdes ou infiltration à privilégier.', key: 'irc' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Début brutal, articulation, antécédents de crise', key: 'q', text: 'Monoarthrite aiguë (gros orteil, genou, cheville) souvent nocturne. Alcool (bière), viandes, abats, sodas, médicaments (diurétiques), insuffisance rénale.' },
      { phase: 'examen', title: 'Articulation, tophus', key: 'ex', text: 'Chaleur, rougeur, tophus (oreille, olécrâne, tendon d\'Achille). Éliminer une arthrite septique : fièvre, articulation unique très inflammatoire (ponction si doute).' },
      { phase: 'examens', title: 'Uricémie, ferritine, fonction rénale, bilan métabolique', key: 'bio', text: 'Uricémie (cible sous 50 mg/L soit 297 µmol/L sous traitement), créatinine, bilan glucido-lipidique, radiographies des articulations atteintes.', exam: ['Acide urique', 'Créatinine', 'Ferritine', 'Glycémie', 'Bilan lipidique'] },
      { phase: 'traitement', title: 'Mesures générales de la crise', key: 'crise', text: 'Repos, glaçage 10-15 minutes 3 fois par jour, paracétamol, hydratation 2-3 L/j. Traitement dès les premiers symptômes (moins de 12 heures). Infiltration de corticoïde à privilégier si monoarthrite d\'une grosse articulation.' },
      { phase: 'conseils', title: 'Régime pauvre en purines', key: 'regime', text: 'Perte de poids, arrêt de la bière, réduction alcool, sodas, jus, viandes et abats, crustacés ; contrôle des facteurs de risque cardiovasculaire.' },
      { phase: 'traitement', title: 'Traitement de fond (allopurinol)', key: 'fond', text: 'Dès le diagnostic de goutte symptomatique, cible d\'uricémie < 50 mg/L. Allopurinol débuté ≤ 100 mg/j (dose plus basse si DFG réduit), sous couverture de colchicine 0,5 à 1 mg/j pendant 3 à 6 mois. Demi-dose chez les patients d\'origine vietnamienne ou Han (risque de toxidermie grave). Peut être débuté pendant la crise.' },
    ],
    rx: [
      {
        when: function (c) { return !c.child && colchOk(c) && !c.takes('colchicine'); },
        label: 'Colchicine 1 mg', kind: 'free',
        text: '1 mg dès le début de la crise puis 0,5 mg une heure après, puis 0,5 mg 2 à 3 fois par jour les jours suivants (3 à 5 jours). Arrêter ou réduire en cas de diarrhée.',
        note: function (c) { return 'Réduire la dose chez le sujet âgé ou insuffisant rénal' + (c.years >= 75 ? ' (patient âgé de ' + c.years + ' ans)' : '') + '. Contre-indiquée avec ciclosporine, clarithromycine, vérapamil, kétoconazole.'; },
      },
      {
        when: function (c) { return !c.child && !c.takes('ains') && !c.takes('avk') && !c.takes('aod') && !c.has('ic') && !c.has('coronaropathie') && !c.has('irc') && !c.has('ulcere') && !(dfg(c) != null && dfg(c) < 60) && !c.pregnant; },
        label: 'Naproxène 500 mg', sub: 'naproxene', strength: '500 mg', posoInput: '1 x 2/j pendant 5 jours',
        text: 'Naproxène 750 mg puis 250 mg 3 fois par jour (7 jours au maximum) selon la fiche, à adapter à la présentation disponible',
        note: 'AINS possible en première ligne : à éviter si maladie cardiovasculaire, rénale ou ulcère, et avec anticoagulant.',
      },
      {
        when: function (c) { return !c.child && !c.has('dt1') && !c.has('dt2') && !c.takes('ains'); },
        label: 'Prednisone 20 mg', sub: 'prednisone', strength: '20 mg', posoInput: '1,5 x 1/j pendant 4 jours',
        text: '30 mg (1,5 comprimé de 20 mg) par jour pendant 3 à 5 jours',
        note: 'Ne pas associer aux AINS. Ne pas utiliser si diabète ou hypertension déséquilibrés.',
      },
      {
        when: function (c) { if (c.takes('allopurinol') || c.child) return false; const u = lab(c, 'urate', 6); return u && u.value > 297 && c.has('goutte'); },
        label: 'Allopurinol 100 mg', sub: 'allopurinol', strength: '100 mg', posoInput: '1 x 1/j pendant 3 mois',
        text: function (c) { const d = dfg(c); return '1 comprimé par jour (≤ 100 mg/j pour débuter' + (d != null && d < 60 ? ', DFG ' + Math.round(d) + ' : dose initiale réduite' : '') + '), augmentation progressive jusqu\'à l\'uricémie cible'; },
        note: function (c) { const u = lab(c, 'urate', 6); return 'Uricémie ' + Math.round(u.value) + ' µmol/L (cible < 297). Associer colchicine 0,5 à 1 mg/j pendant 3 à 6 mois. Toxidermie grave possible, surtout chez les patients vietnamiens ou Han (demi-dose).'; },
      },
    ],
  });

  return C;
});
