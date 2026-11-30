/*
 * Fiches de la bibliothèque transformées en conduites à tenir : néphrologie, ionogramme, métabolisme.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesMetabo) return C;
  C._fichesMetabo = true;
  const R = 'recommandations/';
  const H = C.fh, fmt = H.fmt, lab = H.lab, dfg = H.dfg;

  const stage = function (d) { return d >= 90 ? '1' : d >= 60 ? '2' : d >= 45 ? '3A' : d >= 30 ? '3B' : d >= 15 ? '4' : '5'; };
  const nephrotox = function (c) {
    const out = [];
    if (c.takes('ains')) out.push('AINS (' + c.drugName('ains') + ')');
    if (c.takes('lithium')) out.push('lithium');
    if (c.takes('methotrexate')) out.push('méthotrexate (dose à adapter)');
    if (c.takes('metformine') && dfg(c) != null && dfg(c) < 30) out.push('metformine (contre-indiquée sous 30)');
    return out;
  };

  /* ================== INSUFFISANCE RÉNALE CHRONIQUE ================== */
  C.fiche({
    id: 'irc', label: 'Insuffisance rénale chronique, DFG bas, créatinine élevée', lib: R + 'insuffisance-renale-chronique',
    match: [/insuffisance renale/, /\birc\b/, /\bmrc\b/, /creatinine/, /\bdfg\b/, /albuminurie/, /proteinurie/, /nephropathie/],
    alerts: [
      { sev: 'warning', when: function (c) { return nephrotox(c).length > 0; }, title: 'Traitement à revoir en cas de maladie rénale', text: function (c) { return nephrotox(c).join(' ; ') + '.'; }, key: 'nephrotox' },
      { sev: 'warning', when: function (c) { const d = dfg(c); return d != null && d < 45; }, title: function (c) { return 'DFG ' + Math.round(dfg(c)) + ' : avis néphrologique'; }, text: 'Avis néphrologique si DFG < 45 (20 chez le sujet âgé), albuminurie, étiologie autre que diabète ou hypertension, hypertension non contrôlée, traitement à marge thérapeutique étroite.', key: 'nephro' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Cause et néphrotoxiques', key: 'q', text: 'Antécédents rénaux personnels et familiaux, diabète, hypertension, tabac. Exposition : AINS, aminosides, produits de contraste iodés, chimiothérapie, plomb, mercure, silice, phytothérapie. Résultats antérieurs de créatininémie et d\'analyses urinaires.' },
      { phase: 'examens', title: function (c) { const d = dfg(c); return d != null ? 'DFG ' + Math.round(d) + ' (stade ' + stage(d) + ') : à confirmer à 3 mois' : 'Créatininémie et DFG (CKD-EPI)'; }, key: 'dfg', text: 'Maladie rénale chronique : DFG < 60 ou marqueur d\'atteinte rénale pendant plus de 3 mois. Stades : 3A 45-59, 3B 30-44, 4 15-29, 5 < 15.', exam: ['Créatinine', 'Ionogramme sanguin'] },
      { phase: 'examens', title: 'Rapport albuminurie/créatininurie', key: 'acr', bio: { code: 'acr', months: 6, label: 'Albuminurie' }, text: 'Sur échantillon du matin à jeun, à confirmer. Stades : A1 < 30 mg/g (3 mg/mmol), A2 30-300 mg/g, A3 > 300 mg/g. Faux positifs : infection urinaire, fièvre, insuffisance cardiaque, sport intense, menstruations, AINS.', exam: ['Rapport albuminurie/créatininurie', 'ECBU', 'Bandelette urinaire'] },
      { phase: 'examens', title: 'Échographie rénale', key: 'echo', when: function (c) { const d = dfg(c); return d != null && d < 60; }, text: 'Rechercher uropathie obstructive, asymétrie, polykystose.', exam: ['Échographie rénale et des voies urinaires'] },
      { phase: 'traitement', title: 'Néphroprotection', key: 'np', text: 'Arrêt du tabac, éviter les néphrotoxiques, tension cible < 120/90, LDL < 0,7 voire 0,55 g/L, IEC ou sartan à dose maximale tolérée, souvent iSGLT2, vaccinations, activité physique. Toute maladie rénale chronique est à risque cardiovasculaire au moins élevé.' },
      { phase: 'traitement', title: 'Adapter les doses des médicaments au DFG', key: 'adapt', text: 'Antibiotiques, antidiabétiques, anticoagulants, colchicine, gabapentinoïdes, etc. Voir la fiche d\'adaptation des antibiotiques à la fonction rénale.' },
      { phase: 'orientation', title: 'Suivi néphrologique immédiat', key: 'urgent', text: 'Glomérulonéphrite rapidement progressive, insuffisance rénale aiguë. Rapide : lithiase, hydronéphrose, tumeur, hypertension réfractaire, syndrome néphrotique, œdèmes, hématurie.' },
    ],
    rx: [
      { when: function (c) { const a = lab(c, 'acr', 12); const d = dfg(c); return !c.child && !c.takes('iec') && !c.takes('ara2') && !c.takes('arni') && !c.pregnant && !c.childbearing && (a && a.value >= 3 || (c.has('hta') && d != null && d < 60)) && !(lab(c, 'k', 6) && lab(c, 'k', 6).value > 5.5) && !(d != null && d < 15); },
        label: 'Ramipril 2,5 mg', sub: 'ramipril', strength: '2,5 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé par jour, à augmenter jusqu\'à la dose maximale tolérée',
        note: function (c) { const a = lab(c, 'acr', 12); return (a ? 'Albuminurie ' + fmt(a.value) + ' mg/mmol. ' : '') + 'Créatinine et kaliémie 1 à 2 semaines après chaque changement de dose ; tolérer une baisse initiale du DFG limitée.'; } },
      { when: function (c) { const d = dfg(c); const a = lab(c, 'acr', 12); return !c.child && !c.takes('isglt2') && d != null && d >= 20 && d < 60 && (a && a.value >= 3 || c.has('dt2') || c.has('ic')) && !c.has('dt1'); },
        label: 'Dapagliflozine 10 mg', sub: 'dapagliflozine', strength: '10 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé par jour le matin',
        note: function (c) { return 'DFG ' + Math.round(dfg(c)) + ' : iSGLT2 fréquemment indiqué en maladie rénale chronique (diabète, albuminurie, insuffisance cardiaque). Baisse initiale attendue du DFG ; suspendre en cas de déshydratation ou de maladie aiguë.'; } },
    ],
  });

  /* ================== HYPERKALIÉMIE ================== */
  C.fiche({
    id: 'hyperkaliemie', label: 'Hyperkaliémie', lib: R + 'hyperkaliemie',
    match: [/hyperkal/, /potassium (eleve|haut)/, /kaliemie (elevee|haute)/],
    alerts: [
      { sev: 'danger', when: function (c) { const k = lab(c, 'k', 1); return k && k.value >= 6.5; }, title: 'Hyperkaliémie sévère : urgence vitale', text: 'Kaliémie ≥ 6,5 mmol/L, symptômes ou ECG anormal : appeler le 15.', key: 'severe', dedupe: 'k-severe' },
      { sev: 'warning', when: function (c) { return c.takes('iec') || c.takes('ara2') || c.takes('antialdo') || c.takes('ains'); }, title: 'Médicament hyperkaliémiant', text: function (c) { return ['iec', 'ara2', 'antialdo', 'ains'].filter(function (x) { return c.takes(x); }).map(function (x) { return c.drugName(x); }).join(', ') + '. Éviter le triméthoprime ; éducation au saut de prise en cas de déshydratation.'; }, key: 'drug' },
    ],
    steps: [
      { phase: 'examens', title: 'ECG et contrôle de la kaliémie', key: 'ecg', text: 'Symptômes (palpitations, paresthésies, faiblesse, paralysie ascendante) ou ECG anormal : urgence. Bilan urgent dès 5,5 mmol/L en cas de situation aiguë, d\'insuffisance d\'organe ou de traitement à risque. Suspicion de pseudohyperkaliémie : contrôle sous 3 jours (24 h si 6 à 6,4).', exam: ['Ionogramme sanguin', 'Créatinine', 'ECG'] },
      { phase: 'traitement', title: 'Mesures dès 5,5 mmol/L', key: 'mes', text: 'Réévaluer les traitements (IEC/ARA2 : maintenir la dose maximale si possible, spironolactone à éviter si kaliémie de base > 5, éviter les AINS), favoriser thiazidique ou diurétique de l\'anse, iSGLT2 selon le terrain, réduire les apports (fruits, sels de régime au KCl), avis diététique.' },
      { phase: 'suivi', title: 'Surveillance', key: 'suivi', text: 'IEC/ARA2 : kaliémie 1 à 2 semaines après chaque changement de dose. Spironolactone : 1 semaine après, puis mensuelle le premier trimestre puis trimestrielle. Maladie rénale, insuffisance cardiaque ou diabète : au moins 2 à 4 fois par an.' },
    ],
    rx: [
      { when: function (c) { const k = lab(c, 'k', 3); return k && k.value >= 5.5 && k.value < 6.5 && !c.child; },
        label: 'Polystyrène sulfonate de sodium (chélateur du potassium)', kind: 'free', text: '1 cuillère-mesure 1 à 4 fois par jour',
        note: function (c) { const k = lab(c, 'k', 3); return 'Kaliémie ' + fmt(k.value) + ' mmol/L. Après correction de la cause et des traitements. Patiromer ou cyclosilicate de zirconium en alternative.'; } },
    ],
  });

  /* ================== HYPOKALIÉMIE ================== */
  C.fiche({
    id: 'hypokaliemie', label: 'Hypokaliémie', lib: R + 'hypokaliemie',
    match: [/hypokal/, /potassium bas/, /kaliemie basse/],
    alerts: [
      { sev: 'danger', when: function (c) { const k = lab(c, 'k', 1); return k && k.value < 3 || (k && k.value < 3.5 && (c.takes('digoxine') || c.has('ic') || c.has('coronaropathie'))); }, title: 'Hypokaliémie à risque rythmique : urgence', text: 'Kaliémie < 3 mmol/L, ou < 3,5 avec digoxine, insuffisance cardiaque ou coronaropathie, ou symptômes ou ECG anormal : appeler le 15.', key: 'urg', dedupe: 'k-urg' },
      { sev: 'warning', when: function (c) { return c.takes('thiazidique') || c.takes('diuretique-anse') || c.takes('corticoide') || c.takes('digoxine'); }, title: 'Médicament en cause possible', text: function (c) { return ['thiazidique', 'diuretique-anse', 'corticoide', 'digoxine'].filter(function (x) { return c.takes(x); }).map(function (x) { return c.drugName(x); }).join(', ') + '. Diurétique : réduire ou arrêter, ou associer un traitement hyperkaliémiant (IEC, sartan, bêtabloquant, anti-aldostérone).'; }, key: 'drug' },
    ],
    steps: [
      { phase: 'examens', title: 'ECG, magnésémie, créatinine', key: 'ecg', text: 'ECG immédiat. Bilan étiologique (rénine, aldostérone, kaliurèse) après correction.', exam: ['ECG', 'Magnésium', 'Créatinine', 'Ionogramme sanguin'] },
      { phase: 'traitement', title: 'Correction hors urgence', key: 'corr', text: 'Traitement avant tout étiologique : diarrhées, diurétiques, laxatifs. Apports riches en potassium (fruits, légumes, légumineuses, viande). Si cardiopathie : maintenir la kaliémie > 4 mmol/L. Surveillance rapprochée de la kaliémie.' },
    ],
    rx: [
      { when: function (c) { const k = lab(c, 'k', 1); return k && k.value >= 3 && k.value < 3.5 && !c.takes('digoxine') && !c.has('ic') && !c.has('coronaropathie') && !(dfg(c) != null && dfg(c) < 30); },
        label: 'Chlorure de potassium', kind: 'free', text: 'Comprimé de KCl (Diffu-K ou Kaleorid LP 600 mg) : 1 comprimé 2 à 3 fois par jour pendant les repas',
        note: function (c) { const k = lab(c, 'k', 1); return 'Kaliémie ' + fmt(k.value) + ' mmol/L, sans signe de gravité ni cardiopathie. Si diurétique : 20 mmol/j en entretien. Contrôle de la kaliémie à quelques jours.'; } },
    ],
  });

  /* ================== HYPONATRÉMIE ================== */
  C.fiche({
    id: 'hyponatremie', label: 'Hyponatrémie', lib: R + 'hyponatremie',
    match: [/hyponatr/, /natremie (basse|faible)/, /sodium bas/],
    when: function (c) { return !c.child; },
    alerts: [
      { sev: 'danger', when: function (c) { const n = lab(c, 'na', 1); return n && n.value < 125; }, title: 'Natrémie < 125 mmol/L : urgence', text: 'Avis spécialisé urgent. Ne pas corriger vite (myélinolyse centro-pontine).', key: 'urg', dedupe: 'na-urg' },
      { sev: 'warning', when: function (c) { return c.takes('thiazidique') || c.takes('isrs') || c.takes('antipsychotique') || c.takes('antiepileptique') || c.takes('antidepresseur-autre'); }, title: 'Cause médicamenteuse probable', text: function (c) { return ['thiazidique', 'isrs', 'antipsychotique', 'antiepileptique', 'antidepresseur-autre'].filter(function (x) { return c.takes(x); }).map(function (x) { return c.drugName(x); }).join(', ') + '. Arrêt ou substitution pendant 2 semaines avec contrôles de la natrémie.'; }, key: 'drug' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Signes de gravité', key: 'q', text: 'Natrémie < 125, installation en moins de 48 h, vomissements, somnolence, convulsions : urgence. Chercher nausées, céphalées, chutes, troubles cognitifs, potomanie (bière, thé).' },
      { phase: 'examens', title: 'Ionogramme, glycémie, osmolalité', key: 'bio', text: 'Natrémie corrigée de la glycémie et osmolalité plasmatique ; osmolalité et sodium urinaires ; cortisol si suspicion d\'insuffisance surrénale ; TSH.', exam: ['Ionogramme sanguin', 'Glycémie', 'Osmolalité plasmatique', 'Osmolalité et sodium urinaires', 'TSH'] },
      { phase: 'traitement', title: 'Conduite en cas d\'hyponatrémie légère asymptomatique', key: 'ttt', text: 'Surveillance clinique et de la natrémie, ou arrêt du traitement suspect pendant 2 semaines. Restriction hydrique 500-750 mL/j. Le sel ne corrige pas l\'hyponatrémie (trouble du bilan de l\'eau).' },
      { phase: 'suivi', title: 'Ionogramme au moins annuel sous traitement à risque', key: 'suivi', text: 'Diurétique thiazidique surtout. Avis endocrinologique et néphrologique si inexpliquée ou persistante.' },
    ],
  });

  return C;
});
