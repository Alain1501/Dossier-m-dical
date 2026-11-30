/*
 * Suivi et alertes du dossier. Chaque règle s'appuie sur une fiche de la bibliothèque (champ lib).
 * Les rythmes et seuils sont ceux des fiches ; ils sont rappelés dans le texte affiché pour pouvoir être vérifiés.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'));
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C) return null;

  const R = 'recommandations/';
  const fmtN = function (v) { return String(Math.round(v * 100) / 100).replace('.', ','); };

  /* Le plus récent résultat parmi plusieurs analyses. */
  function latestOf(ctx, codes) {
    let best = null;
    codes.forEach(function (c) { const r = ctx.bio(c); if (r && (!best || r.date > best.date)) best = r; });
    return best;
  }
  function dfgEntry(ctx) {
    if (!ctx.egfr) return null;
    return { date: ctx.egfr.date, months: ctx.egfr.months, label: 'DFG ' + Math.round(ctx.egfr.value) };
  }

  /*
   * Vérifie une liste d'analyses à renouveler.
   * spec : { label, codes|fn, months, exam }
   * Renvoie { missing: [textes], exams: [examens] }
   */
  function overdueList(ctx, specs) {
    const missing = [], exams = [];
    specs.forEach(function (s) {
      let last;
      if (s.fn) last = s.fn(ctx); else last = latestOf(ctx, s.codes);
      if (!last) { missing.push(s.label + ' : aucun résultat dans le dossier'); exams.push(s.exam || s.label); }
      else if (last.months != null && last.months >= s.months) { missing.push(s.label + ' : dernier il y a ' + C.agoText(last.months)); exams.push(s.exam || s.label); }
    });
    return { missing: missing, exams: exams };
  }

  /* ---------- Diabète de type 2 ---------- */
  function hba1cTarget(ctx) {
    let t = 7, why = 'cible générale (SFD 2025)';
    if (ctx.egfr && ctx.egfr.value <= 29) { t = 8; why = 'insuffisance rénale sévère (DFG ≤ 29)'; }
    else if (ctx.years != null && ctx.years >= 75) { t = 8; why = '75 ans ou plus, à 7 % si en bonne santé, 8 % si fragile'; }
    if (ctx.pregnant) { t = 6.5; why = 'grossesse'; }
    return { value: t, why: why };
  }

  C.addRule({
    id: 'diabete-t2', lib: R + 'diabete-type-2', libLabel: 'Diabète de type 2',
    run: function (ctx, K) {
      const onT2Drug = ctx.takes('metformine') || ctx.takes('sulfamide') || ctx.takes('glinide') || ctx.takes('isglt2') || ctx.takes('glp1') || ctx.takes('idpp4');
      if (!(ctx.has('dt2') || onT2Drug)) return;
      const src = ctx.condLabel('dt2') || ('traitement : ' + [ctx.drugName('metformine'), ctx.drugName('sulfamide'), ctx.drugName('isglt2'), ctx.drugName('glp1'), ctx.drugName('idpp4')].filter(Boolean).join(', '));
      const hb = ctx.bio('hba1c');
      if (!hb || hb.months >= 6) {
        K.due('HbA1c à renouveler', 'Surveillance de l’HbA1c tous les 3 à 6 mois. Dernière HbA1c : ' + ctx.describeBio('hba1c') + '.', { exam: ['HbA1c'], because: src, key: 'hba1c', severity: !hb || hb.months >= 9 ? 'warning' : 'info' });
      }
      if (hb && hb.value != null && hb.months < 12) {
        const tg = hba1cTarget(ctx);
        if (hb.value > tg.value + 0.4) {
          const high = hb.value >= 9;
          K.alert(high ? 'warning' : 'info', 'HbA1c au-dessus de la cible : ' + fmtN(hb.value) + ' %',
            'Cible : ' + fmtN(tg.value) + ' % (' + tg.why + '), à personnaliser. Réévaluer l’observance, le mode de vie et le traitement 3 à 6 mois après chaque modification.' +
            (hb.value >= 10 ? ' Avis endocrinologique souhaitable si HbA1c ≥ 10 %.' : hb.value > 9 ? ' Indication au suivi endocrinologique si HbA1c initiale > 9 %.' : ''),
            { because: 'HbA1c du ' + C.frDate(hb.date), key: 'hba1c-high' });
        }
      }
      // Bilan annuel
      const specs = [
        { label: 'Créatinine et DFG', fn: dfgEntry, months: 12, exam: 'Créatinine et DFG' },
        { label: 'Rapport albuminurie/créatininurie', codes: ['acr'], months: 12, exam: 'Rapport albuminurie/créatininurie' },
        { label: 'Bilan lipidique', codes: ['ldl', 'chol', 'tg'], months: 12, exam: 'Bilan lipidique (LDL, HDL, cholestérol total, triglycérides)' },
        { label: 'ALAT', codes: ['alat'], months: 12, exam: 'ALAT, ASAT, GGT' },
      ];
      if (ctx.has('hta') || ctx.takes('iec') || ctx.takes('ara2')) specs.push({ label: 'Ionogramme sanguin', codes: ['k', 'na'], months: 12, exam: 'Ionogramme sanguin' });
      const od = overdueList(ctx, specs);
      if (od.missing.length) {
        K.due('Bilan annuel du diabétique incomplet', od.missing.join(' ; ') + '.', { exam: od.exams, because: src, key: 'bilan-annuel' });
      }
      // Rétinopathie
      const eye = ctx.lastScreening(/retinopath|fond d oeil|ophtalm/);
      const eyeM = eye ? ctx.monthsSince(eye.date) : null;
      if (!eye || eyeM >= 12) {
        K.due('Dépistage de la rétinopathie diabétique', 'Dépistage annuel, tous les 2 ans si pas d’insuline et équilibre tensionnel et glycémique optimaux. ' + (eye ? 'Dernier : il y a ' + C.agoText(eyeM) + '.' : 'Aucun noté dans le dossier.'), { exam: ['Fond d’œil ou rétinographie'], because: src, key: 'retino', severity: !eye || eyeM >= 24 ? 'warning' : 'info' });
      }
      // Vitamine B12 sous metformine
      (ctx.drugs.metformine || []).forEach(function (t) {
        if (t.start) {
          const m = ctx.monthsSince(t.start);
          if (m != null && m >= 48 && ctx.bioDue('b12', 24)) K.due('Vitamine B12 sous metformine', 'Metformine depuis plus de 4 ans : doser la vitamine B12 et la surveiller régulièrement.', { exam: ['Vitamine B12'], because: 'metformine depuis ' + C.agoText(m), key: 'b12' });
        }
      });
      // Statine
      if (ctx.years >= 40 && !ctx.takes('statine')) {
        K.due('Pas de statine notée', 'Le diabétique est souvent à haut risque cardiovasculaire : définir le risque et la cible de LDL (souvent < 0,7 g/L), statine de haute intensité à discuter.', { because: src + ', aucune statine dans les traitements', key: 'statine-diab', severity: 'info' });
      }
      // Examen du pied et dépistage de la neuropathie
      K.due('Examen annuel des pieds et de la neuropathie', 'Réflexes ostéo-tendineux, diapason, monofilament, grade podologique, recherche d’une hypotension orthostatique.', { because: src, key: 'pied', severity: 'info' });
    },
  });

  C.addRule({
    id: 'diabete-t1', lib: R + 'diabete-type-1', libLabel: 'Diabète de type 1',
    run: function (ctx, K) {
      if (!ctx.has('dt1')) return;
      const hb = ctx.bio('hba1c');
      if (!hb || hb.months >= 4) K.due('HbA1c à renouveler', 'Diabète de type 1 : HbA1c tous les 3 mois. Dernière : ' + ctx.describeBio('hba1c') + '.', { exam: ['HbA1c'], because: ctx.condLabel('dt1'), key: 'hba1c1' });
      const od = overdueList(ctx, [
        { label: 'Créatinine et DFG', fn: dfgEntry, months: 12, exam: 'Créatinine et DFG' },
        { label: 'Rapport albuminurie/créatininurie', codes: ['acr'], months: 12, exam: 'Rapport albuminurie/créatininurie' },
        { label: 'Bilan lipidique', codes: ['ldl', 'chol'], months: 12, exam: 'Bilan lipidique' },
        { label: 'TSH', codes: ['tsh'], months: 12, exam: 'TSH' },
      ]);
      if (od.missing.length) K.due('Bilan annuel du diabète de type 1 incomplet', od.missing.join(' ; ') + '.', { exam: od.exams, because: ctx.condLabel('dt1'), key: 'bilan-annuel-1' });
    },
  });

  /* ---------- Hypertension artérielle ---------- */
  C.addRule({
    id: 'hta', lib: R + 'hypertension-arterielle', libLabel: 'Hypertension artérielle',
    run: function (ctx, K) {
      const onDrug = ctx.takes('iec') || ctx.takes('ara2') || ctx.takes('thiazidique') || ctx.takes('icalcique') || ctx.takes('arni');
      if (!(ctx.has('hta') || onDrug)) return;
      const src = ctx.condLabel('hta') || ('traitement : ' + [ctx.drugName('iec'), ctx.drugName('ara2'), ctx.drugName('thiazidique'), ctx.drugName('icalcique')].filter(Boolean).join(', '));
      const od = overdueList(ctx, [
        { label: 'Créatinine et DFG', fn: dfgEntry, months: 12, exam: 'Créatinine et DFG' },
        { label: 'Ionogramme sanguin', codes: ['k', 'na'], months: 12, exam: 'Ionogramme sanguin' },
        { label: 'Rapport albuminurie/créatininurie', codes: ['acr'], months: 12, exam: 'Rapport albuminurie/créatininurie' },
        { label: 'Bilan lipidique', codes: ['ldl', 'chol'], months: 12, exam: 'Bilan lipidique' },
        { label: 'Glycémie', codes: ['glyc', 'hba1c'], months: 12, exam: 'Glycémie à jeun' },
      ]);
      if (od.missing.length) K.due('Bilan annuel de l’hypertension incomplet', od.missing.join(' ; ') + '. Dépistage des complications : ionogramme, créatinine, DFG, rapport albuminurie/créatininurie, ECG.', { exam: od.exams, because: src, key: 'bilan-hta' });
      // Pression artérielle
      const sbp = ctx.sbp, dbp = ctx.dbp;
      if (!sbp || ctx.monthsSince(sbp.date) >= 12) {
        K.due('Pression artérielle à mesurer', 'Dernière mesure : ' + (sbp ? C.frDate(sbp.date) : 'aucune dans le dossier') + '. Mesure standardisée au cabinet ou automesure.', { because: src, key: 'pa-due', severity: 'info' });
      } else if (sbp.value >= 140 || (dbp && dbp.value >= 90)) {
        K.alert('warning', 'Pression artérielle non contrôlée : ' + sbp.value + '/' + (dbp ? dbp.value : '?') + ' mmHg',
          'Seuil d’hypertension 140/90 mmHg au cabinet (135/85 en automesure). Cible 120-129 / 70-79 mmHg avant 80 ans, à atteindre sous 3 mois. Vérifier l’observance, les automesures, les traitements hypertenseurs (AINS, décongestionnants, corticoïdes).',
          { because: 'mesure du ' + C.frDate(sbp.date), key: 'pa-high' });
      }
      if (ctx.years != null && ctx.years < 40 && ctx.has('hta')) K.info('Hypertension avant 40 ans', 'Évoquer d’abord un syndrome d’apnées du sommeil, puis une hypertension secondaire (avis hypertensiologue).', { because: ctx.condLabel('hta'), key: 'hta-jeune' });
    },
  });

  /* ---------- Statine, lipides ---------- */
  C.addRule({
    id: 'lipides', lib: R + 'statines', libLabel: 'Statines',
    run: function (ctx, K) {
      if (ctx.takes('statine')) {
        const l = latestOf(ctx, ['ldl', 'chol']);
        if (!l || l.months >= 12) K.due('Bilan lipidique à renouveler', 'Sous statine : LDL surveillé chaque année après atteinte de la cible. Dernier bilan : ' + (l ? 'il y a ' + C.agoText(l.months) : 'aucun dans le dossier') + '.', { exam: ['Bilan lipidique (LDL, HDL, cholestérol total, triglycérides)', 'ALAT'], because: 'traitement : ' + ctx.drugName('statine'), key: 'lipides-statine' });
        const al = ctx.bio('alat');
        if (al && al.refHigh && al.value >= 3 * al.refHigh && al.months < 3) K.alert('warning', 'ALAT ≥ 3 fois la normale sous statine', 'Suspendre ou réduire la statine et recontrôler les ALAT à 4-6 semaines.', { because: 'ALAT ' + ctx.describeBio('alat'), key: 'alat-statine' });
        const cp = ctx.bio('cpk');
        if (cp && cp.refHigh && cp.value > 4 * cp.refHigh && cp.months < 3) K.alert('warning', 'CPK > 4 fois la normale sous statine', 'CPK > 10 N : suspendre la statine, créatininémie, CPK toutes les 2 semaines. CPK 4-10 N symptomatique : suspendre. Asymptomatique : poursuivre en contrôlant à 2-6 semaines.', { because: 'CPK ' + ctx.describeBio('cpk'), key: 'cpk-statine' });
      }
      // Prévention secondaire sans statine
      const sec = ctx.has('coronaropathie') || ctx.has('avc') || ctx.has('aomi');
      if (sec && !ctx.takes('statine')) {
        K.due('Prévention secondaire : pas de statine notée', 'Maladie cardiovasculaire (risque très élevé) : réduction du LDL ≥ 50 % et cible de LDL < 0,55 g/L (< 0,4 g/L si risque extrême), statine systématique ± ézétimibe.', { because: (ctx.condLabel('coronaropathie') || ctx.condLabel('avc') || ctx.condLabel('aomi')), lib: R + 'dyslipidemie', libLabel: 'Dyslipidémie', key: 'sec-statine', severity: 'warning' });
      }
      if (sec) {
        const ldl = ctx.bio('ldl');
        if (ldl && ldl.value != null && ldl.value >= 0.55 && ldl.months < 12) K.alert('info', 'LDL au-dessus de la cible de prévention secondaire : ' + fmtN(ldl.value) + ' g/L', 'Cible < 0,55 g/L et réduction ≥ 50 % (très haut risque). Intensifier : dose maximale tolérée, puis ézétimibe, avis cardiologique si non atteinte.', { because: 'LDL du ' + C.frDate(ldl.date), lib: R + 'dyslipidemie', libLabel: 'Dyslipidémie', key: 'ldl-sec' });
      }
    },
  });

  /* ---------- Thyroïde ---------- */
  C.addRule({
    id: 'thyroide', lib: R + 'hypothyroidie', libLabel: 'Hypothyroïdie',
    run: function (ctx, K) {
      if (ctx.takes('levothyroxine') || ctx.has('hypothyroidie')) {
        const t = ctx.bio('tsh');
        if (!t || t.months >= 12) K.due('TSH à renouveler', 'Surveillance annuelle de la TSH sous lévothyroxine. Dernière TSH : ' + ctx.describeBio('tsh') + '.', { exam: ['TSH'], because: ctx.drugName('levothyroxine') ? 'traitement : ' + ctx.drugName('levothyroxine') : ctx.condLabel('hypothyroidie'), key: 'tsh' });
        else if (t.flag === 'high' || t.flag === 'low') {
          K.alert('warning', 'TSH hors de l’intervalle du laboratoire : ' + fmtN(t.value) + (t.unit ? ' ' + t.unit : ''), 'Objectif : TSH dans l’intervalle du laboratoire et disparition des signes cliniques. Adaptation par paliers de 12 µg toutes les 6 à 12 semaines. Chez les plus de 65 ans, viser les valeurs hautes de l’intervalle, toujours > 1 mUI/L. Vérifier l’observance et la prise à distance des repas, du calcium et du fer.', { because: 'TSH du ' + C.frDate(t.date), key: 'tsh-hors' });
        }
      }
      if (ctx.takes('antithyroidien')) {
        const n = ctx.bio('pnn');
        if (!n || n.months >= 1) K.info('Antithyroïdien de synthèse', 'Surveillance : NFS (agranulocytose) en cas de fièvre ou d’angine, bilan hépatique, T4 libre et TSH.', { because: 'traitement : ' + ctx.drugName('antithyroidien'), lib: R + 'hyperthyroidie', libLabel: 'Hyperthyroïdie', key: 'atsd' });
      }
    },
  });

  /* ---------- Anticoagulants ---------- */
  C.addRule({
    id: 'anticoagulants', lib: R + 'avk', libLabel: 'Antivitamines K',
    run: function (ctx, K) {
      if (ctx.takes('avk')) {
        const inr = ctx.bio('inr');
        if (!inr) K.due('Aucun INR dans le dossier', 'Traitement équilibré : INR mensuel (2-3 INR par semaine en début de traitement).', { exam: ['INR'], because: 'traitement : ' + ctx.drugName('avk'), key: 'inr' });
        else if (inr.months >= 1) K.due('INR à contrôler', 'INR mensuel si traitement équilibré. Dernier INR : ' + ctx.describeBio('inr') + '.', { exam: ['INR'], because: 'traitement : ' + ctx.drugName('avk'), key: 'inr', severity: inr.months >= 2 ? 'warning' : 'info' });
        else if (inr.value >= 4 && inr.months < 1) K.alert('warning', 'INR élevé : ' + fmtN(inr.value), 'INR < 4 : surveiller, nouvel INR à 1-2 semaines. INR ≥ 4 : se référer à la conduite à tenir de la fiche (vitamine K selon le niveau et les saignements).', { because: 'INR du ' + C.frDate(inr.date), key: 'inr-haut', severity: inr.value >= 6 ? 'danger' : 'warning' });
      }
      if (ctx.takes('aod')) {
        const d = dfgEntry(ctx);
        if (!d || d.months >= 12) K.due('Fonction rénale à contrôler sous anticoagulant oral direct', 'Créatinine et DFG au moins une fois par an (plus souvent si DFG < 60, en cas de déshydratation ou d’infection). Dernier DFG : ' + (ctx.egfr ? Math.round(ctx.egfr.value) + ', il y a ' + C.agoText(ctx.egfr.months) : 'aucun') + '.', { exam: ['Créatinine et DFG', 'NFS', 'ALAT'], because: 'traitement : ' + ctx.drugName('aod'), lib: R + 'fibrillation-atriale', libLabel: 'Fibrillation atriale', key: 'aod-dfg' });
        if (ctx.egfr && ctx.egfr.value < 30 && ctx.egfr.months < 6) K.alert('warning', 'DFG < 30 sous anticoagulant oral direct : ' + Math.round(ctx.egfr.value), 'Les AOD sont recommandés pour un DFG ≥ 30 ; entre 15 et 29 un inhibiteur du facteur Xa est préféré aux AVK ; sous 15 individualiser. Vérifier la posologie.', { because: 'DFG du ' + C.frDate(ctx.egfr.date), lib: R + 'fibrillation-atriale', libLabel: 'Fibrillation atriale', key: 'aod-dfg-bas' });
      }
    },
  });

  /* ---------- Maladie rénale chronique et médicaments à adapter ---------- */
  function stageMRC(v) { return v >= 90 ? 'G1' : v >= 60 ? 'G2' : v >= 45 ? 'G3a' : v >= 30 ? 'G3b' : v >= 15 ? 'G4' : 'G5'; }

  C.addRule({
    id: 'rein', lib: R + 'insuffisance-renale-chronique', libLabel: 'Maladie rénale chronique',
    run: function (ctx, K) {
      const e = ctx.egfr;
      if (e && e.value < 60 && e.months < 12) {
        const firstOnly = !ctx.has('irc') && Object.keys(ctx.bioAll).length && (function () {
          const reps = (ctx.patient.biology || []).filter(function (r) { return (r.results || []).some(function (x) { return x.code === 'dfg' || x.code === 'creat'; }); });
          return reps.length < 2;
        })();
        K.alert(e.value < 30 ? 'warning' : 'info', 'DFG abaissé : ' + Math.round(e.value) + ' mL/min/1,73 m² (stade ' + stageMRC(e.value) + ')',
          (firstOnly ? 'Une anomalie isolée ne suffit pas : recontrôler à 3 mois dans le même laboratoire (la persistance affirme la maladie rénale chronique). ' : '') +
          'Adapter les médicaments à élimination rénale, éviter les néphrotoxiques (AINS, produits de contraste), vérifier le rapport albuminurie/créatininurie.' +
          (e.value < 45 ? ' Suivi néphrologique si DFG < 45 ou déclin rapide.' : ''),
          { because: 'DFG ' + (e.method === 'laboratoire' ? 'du laboratoire' : 'calculé (' + e.method + ')') + ' du ' + C.frDate(e.date), key: 'dfg-bas' });
        if (ctx.bioDue('acr', 12)) K.due('Rapport albuminurie/créatininurie à doser', 'Indispensable avec le DFG pour classer la maladie rénale chronique et le risque de progression.', { exam: ['Rapport albuminurie/créatininurie'], because: 'DFG abaissé', key: 'acr-mrc' });
      }
      // Metformine
      if (ctx.takes('metformine') && e && e.months < 12) {
        const t = ctx.drugName('metformine');
        if (e.value < 30) K.alert('danger', 'Metformine contre-indiquée : DFG ' + Math.round(e.value), 'Metformine contre-indiquée sous 30 mL/min : à arrêter et substituer (iDPP4, iSGLT2 ou AR GLP-1 selon le contexte).', { because: 'traitement : ' + t + ' ; DFG du ' + C.frDate(e.date), lib: R + 'diabete-type-2', libLabel: 'Diabète de type 2', key: 'metf-30' });
        else if (e.value < 45) K.alert('warning', 'Metformine : dose maximale 1 g/j (DFG ' + Math.round(e.value) + ')', 'DFG 30-44 : maximum 1 g/j ; contrôler la fonction rénale tous les 3 mois.', { because: 'traitement : ' + t + ' ; DFG du ' + C.frDate(e.date), lib: R + 'diabete-type-2', libLabel: 'Diabète de type 2', key: 'metf-45' });
        else if (e.value < 60) K.alert('info', 'Metformine : dose maximale 2 g/j (DFG ' + Math.round(e.value) + ')', 'DFG 45-59 : maximum 2 g/j.', { because: 'traitement : ' + t + ' ; DFG du ' + C.frDate(e.date), lib: R + 'diabete-type-2', libLabel: 'Diabète de type 2', key: 'metf-60' });
      }
      // Diabète et maladie rénale : iSGLT2
      if (e && e.value < 60 && e.months < 12 && ctx.has('dt2') && !ctx.takes('isglt2')) {
        K.due('Diabète avec maladie rénale : inhibiteur du SGLT2', 'Si maladie rénale chronique : iSGLT2 systématique (et suivi néphrologique si DFG < 45).', { because: 'diabète de type 2, DFG ' + Math.round(e.value), lib: R + 'diabete-type-2', libLabel: 'Diabète de type 2', key: 'isglt2-mrc', severity: 'info' });
      }
    },
  });

  /* ---------- AINS ---------- */
  /* Raisons de limiter ou d'éviter les AINS pour ce patient (utilisé aussi par les conduites par motif). */
  function ainsReasons(ctx) {
    const why = [];
    if (ctx.egfr && ctx.egfr.value < 60) why.push('DFG ' + Math.round(ctx.egfr.value));
    else if (ctx.has('irc')) why.push('maladie rénale chronique');
    if (ctx.has('ic')) why.push('insuffisance cardiaque');
    if (ctx.has('dt2') || ctx.has('dt1')) why.push('diabète (AINS à éviter, ESC 2022)');
    if (ctx.has('hta')) why.push('hypertension artérielle');
    if (ctx.takes('avk') || ctx.takes('aod')) why.push('anticoagulant : risque hémorragique');
    if (ctx.takes('antiagregant')) why.push('antiagrégant : risque hémorragique');
    if (ctx.takes('corticoide')) why.push('corticoïde : risque digestif');
    if (ctx.has('ulcere')) why.push('antécédent d’ulcère ou d’hémorragie digestive');
    if (ctx.has('coronaropathie') || ctx.has('avc')) why.push('maladie cardiovasculaire');
    if ((ctx.takes('iec') || ctx.takes('ara2')) && (ctx.takes('thiazidique') || ctx.takes('diuretique-anse') || ctx.takes('antialdo'))) why.push('IEC ou sartan + diurétique : risque d’insuffisance rénale aiguë');
    if (ctx.years >= 75) why.push('âge ≥ 75 ans');
    if (ctx.pregnant) why.push('grossesse');
    if (ctx.takes('lithium')) why.push('lithium');
    return why;
  }
  C.ainsReasons = ainsReasons;

  C.addRule({
    id: 'ains', lib: R + 'insuffisance-renale-chronique', libLabel: 'Maladie rénale chronique',
    run: function (ctx, K) {
      if (!ctx.takes('ains')) return;
      const why = ainsReasons(ctx);
      if (!why.length) return;
      const grave = ctx.takes('avk') || ctx.takes('aod') || (ctx.egfr && ctx.egfr.value < 30) || ctx.has('ic') || ctx.pregnant;
      K.alert(grave ? 'danger' : 'warning', 'AINS au long cours à réévaluer : ' + ctx.drugName('ains'),
        'Facteur(s) de risque : ' + why.join(' ; ') + '. Privilégier le paracétamol ; si un AINS reste indispensable : dose minimale et durée la plus courte, protection digestive si besoin, surveillance de la créatinine et de la pression artérielle.',
        { because: 'traitement : ' + ctx.drugName('ains'), key: 'ains-risque', dedupe: 'ains' });
    },
  });

  /* ---------- Résultats de biologie à commenter ---------- */
  function recent(r, months) { return r && r.months != null && r.months <= months; }

  C.addRule({
    id: 'bio-resultats', lib: null,
    run: function (ctx, K) {
      const old = function (r) { return r.months > 3 ? ' (résultat de ' + C.agoText(r.months) + ', à recontrôler)' : ''; };
      const sevDown = function (r, s) { return r.months > 3 && s === 'danger' ? 'warning' : s; };
      // Potassium
      const k = ctx.bio('k');
      if (k && k.value != null && k.months <= 12) {
        const onRaas = ctx.takes('iec') || ctx.takes('ara2') || ctx.takes('antialdo') || ctx.takes('arni');
        if (k.value >= 6.5) K.alert(sevDown(k, 'danger'), 'Hyperkaliémie sévère : ' + fmtN(k.value) + ' mmol/L' + old(k), 'À partir de 6,5 mmol/L ou avec symptômes ou ECG anormal : urgence vitale, appel du 15. Ne pas attendre.', { because: 'kaliémie du ' + C.frDate(k.date), lib: R + 'hyperkaliemie', libLabel: 'Hyperkaliémie', key: 'k-haut', dedupe: 'k' });
        else if (k.value >= 5.5) K.alert(sevDown(k, 'danger'), 'Hyperkaliémie : ' + fmtN(k.value) + ' mmol/L' + old(k), 'Dès 5,5 mmol/L : contrôle rapide de la kaliémie (sous 3 jours, 24 heures si ≥ 6), ECG si insuffisance d’organe ou diabète avec traitement à risque, réduire les apports et le traitement hyperkaliémiant' + (onRaas ? ' (' + [ctx.drugName('iec'), ctx.drugName('ara2'), ctx.drugName('antialdo')].filter(Boolean).join(', ') + ')' : '') + '.', { because: 'kaliémie du ' + C.frDate(k.date), lib: R + 'hyperkaliemie', libLabel: 'Hyperkaliémie', key: 'k-haut', dedupe: 'k' });
        else if (k.value >= 5.0 && onRaas) K.alert('info', 'Kaliémie à surveiller : ' + fmtN(k.value) + ' mmol/L', 'Traitement hyperkaliémiant en cours : kaliémie à recontrôler, conseils diététiques, éviter les AINS et les sels de régime.', { because: 'kaliémie du ' + C.frDate(k.date), lib: R + 'hyperkaliemie', libLabel: 'Hyperkaliémie', key: 'k-limite', dedupe: 'k' });
        else if (k.value < 3.5) K.alert(k.value < 3 ? 'warning' : 'info', 'Hypokaliémie : ' + fmtN(k.value) + ' mmol/L' + old(k), 'Rechercher la cause (diurétiques, diarrhée, vomissements, hyperaldostéronisme) ; ECG si < 3 mmol/L.', { because: 'kaliémie du ' + C.frDate(k.date), lib: R + 'hypokaliemie', libLabel: 'Hypokaliémie', key: 'k-bas', dedupe: 'k' });
      }
      // Sodium
      const na = ctx.bio('na');
      if (na && na.value != null && na.months <= 12 && na.value < 135) K.alert(na.value < 125 ? 'danger' : 'warning', 'Hyponatrémie : ' + fmtN(na.value) + ' mmol/L' + old(na), 'Rechercher la cause (diurétiques thiazidiques, antidépresseurs, déshydratation, insuffisance cardiaque ou rénale) et évaluer la tolérance.', { because: 'natrémie du ' + C.frDate(na.date), lib: R + 'hyponatremie', libLabel: 'Hyponatrémie', key: 'na-bas' });
      // Calcium
      const ca = ctx.bio('ca');
      if (ca && ca.value != null && ca.months <= 12 && ca.value > 2.6) K.alert(ca.value > 3 ? 'danger' : 'warning', 'Hypercalcémie : ' + fmtN(ca.value) + ' mmol/L' + old(ca), 'Doser la PTH, la vitamine D et la créatinine ; rechercher hyperparathyroïdie primaire ou cause maligne.', { because: 'calcémie du ' + C.frDate(ca.date), lib: R + 'hypercalcemie', libLabel: 'Hypercalcémie', key: 'ca-haut' });
      // Anémie
      const hb = ctx.bio('hb');
      if (hb && hb.value != null && hb.months <= 12) {
        const seuil = ctx.female ? (ctx.pregnant ? 11 : 12) : 13;
        if (ctx.adult && hb.value < seuil) {
          const fer = ctx.bio('ferr');
          const vgm = ctx.bio('vgm');
          let detail = 'Anémie : hémoglobine < ' + seuil + ' g/dL. Orienter selon le VGM (microcytaire, normocytaire, macrocytaire), réticulocytes, ferritine, CRP.';
          if (fer && fer.value != null && fer.value < 45) detail += ' Ferritine basse (' + fmtN(fer.value) + ') : carence martiale ; chercher la cause (saignement digestif ou gynécologique, malabsorption) avant et pendant la supplémentation.';
          if (vgm && vgm.value != null && vgm.value > 100) detail += ' VGM élevé : dosage de la vitamine B12 et des folates, alcool, TSH.';
          K.alert(hb.value < 8 ? 'danger' : 'warning', 'Anémie : hémoglobine ' + fmtN(hb.value) + ' g/dL' + old(hb), detail, { because: 'hémoglobine du ' + C.frDate(hb.date), lib: R + 'anemie', libLabel: 'Anémie', key: 'anemie', exam: (fer ? [] : ['Ferritine', 'Réticulocytes', 'CRP']) });
        }
      }
      const fer2 = ctx.bio('ferr');
      if (fer2 && fer2.value != null && fer2.months <= 12 && fer2.value < 45 && !(ctx.bio('hb') && ctx.bio('hb').value < (ctx.female ? 12 : 13))) {
        K.alert('info', 'Ferritine basse : ' + fmtN(fer2.value) + ' ng/mL' + old(fer2), 'Carence martiale (ferritine < 45 ng/mL) : rechercher la cause (règles abondantes, saignement digestif, régime, malabsorption) et supplémenter.', { because: 'ferritine du ' + C.frDate(fer2.date), lib: R + 'anemie-ferriprive', libLabel: 'Anémie ferriprive', key: 'ferritine-basse' });
      }
      // Glycémie sans diabète connu
      if (!ctx.has('dt1') && !ctx.has('dt2') && !ctx.takes('metformine') && !ctx.takes('insuline')) {
        const g = ctx.bio('glyc'), a = ctx.bio('hba1c');
        if (g && g.value != null && g.months <= 12 && g.value >= 1.26) K.alert('warning', 'Glycémie à jeun ≥ 1,26 g/L : ' + fmtN(g.value) + ' g/L' + old(g), 'Le diabète est confirmé par 2 glycémies à jeun ≥ 1,26 g/L dans le mois (ou glycémie ≥ 2 g/L avec symptômes). Contrôler la glycémie à jeun et chercher les symptômes et les facteurs de risque.', { because: 'glycémie du ' + C.frDate(g.date) + ', pas de diabète noté', lib: R + 'diabete-type-2', libLabel: 'Diabète de type 2', key: 'glyc-haute', exam: ['Glycémie à jeun (contrôle)'], dedupe: 'glyc' });
        else if (a && a.value != null && a.months <= 12 && a.value >= 6.5) K.alert('warning', 'HbA1c ≥ 6,5 % : ' + fmtN(a.value) + ' %' + old(a), 'Seuil diagnostique du diabète ; en France le diagnostic repose sur la glycémie : confirmer par une glycémie à jeun.', { because: 'HbA1c du ' + C.frDate(a.date) + ', pas de diabète noté', lib: R + 'diabete-type-2', libLabel: 'Diabète de type 2', key: 'hba1c-haute', exam: ['Glycémie à jeun'], dedupe: 'glyc' });
        else if (g && g.value != null && g.months <= 12 && g.value >= 1.0) K.alert('info', 'Prédiabète possible : glycémie à jeun ' + fmtN(g.value) + ' g/L' + old(g), 'Prédiabète : glycémie à jeun 1,00-1,25 g/L. Contrôle de la glycémie tous les ans, conseils de mode de vie (la perte d’un kilo réduit de 43 % le risque de diabète).', { because: 'glycémie du ' + C.frDate(g.date), lib: R + 'diabete-type-2', libLabel: 'Diabète de type 2', key: 'prediabete', dedupe: 'glyc' });
      }
      // Thyroïde sans traitement
      const t = ctx.bio('tsh');
      if (t && t.value != null && t.months <= 12 && !ctx.takes('levothyroxine') && !ctx.takes('antithyroidien') && (t.flag === 'high' || t.flag === 'low')) {
        K.alert('info', t.flag === 'high' ? 'TSH élevée : ' + fmtN(t.value) + ' mUI/L' + old(t) : 'TSH basse : ' + fmtN(t.value) + ' mUI/L' + old(t),
          t.flag === 'high' ? 'TSH supérieure à la borne mais < 10 mUI/L : contrôler TSH et T4 libre 6 semaines plus tard avant de traiter. Hypothyroïdie avérée si TSH > 10 (20 après 65 ans) avec T4 libre basse.' : 'TSH basse : doser la T4 libre et la T3 libre ; rechercher une hyperthyroïdie ou un traitement interférent.',
          { because: 'TSH du ' + C.frDate(t.date), lib: t.flag === 'high' ? R + 'hypothyroidie' : R + 'hyperthyroidie', libLabel: t.flag === 'high' ? 'Hypothyroïdie' : 'Hyperthyroïdie', key: 'tsh-anormale', exam: ['T4 libre'] });
      }
      // Transaminases, GGT
      ['asat', 'alat'].forEach(function (code) {
        const r = ctx.bio(code);
        if (r && r.value != null && r.refHigh && r.months <= 12 && r.value >= 3 * r.refHigh && !ctx.takes('statine')) K.alert('warning', r.label + ' ≥ 3 fois la normale : ' + fmtN(r.value) + old(r), 'Rechercher une cause médicamenteuse, alcoolique, virale (hépatites B et C), métabolique (stéatopathie) ; contrôler à 4-6 semaines.', { because: r.label + ' du ' + C.frDate(r.date), key: 'transa-' + code, dedupe: 'transa' });
      });
      const gg = ctx.bio('ggt');
      if (gg && gg.value != null && gg.refHigh && gg.months <= 12 && gg.value > gg.refHigh) K.alert('info', 'GGT augmentées : ' + fmtN(gg.value) + old(gg), 'Rechercher alcool, médicaments, stéatopathie métabolique, cholestase ; compléter par ASAT, ALAT, phosphatases alcalines, bilirubine, échographie.', { because: 'GGT du ' + C.frDate(gg.date), lib: R + 'augmentation-gamma-gt', libLabel: 'Augmentation des GGT', key: 'ggt' });
      // PSA
      const psa = ctx.bio('psa');
      if (psa && psa.value != null && psa.months <= 12 && psa.flag === 'high') K.alert('info', 'PSA élevé : ' + fmtN(psa.value) + ' ng/mL' + old(psa), 'Contrôle après élimination des causes transitoires (infection, éjaculation, sondage, effort à vélo), toucher rectal, avis urologique selon la valeur et l’évolution.', { because: 'PSA du ' + C.frDate(psa.date), lib: R + 'cancer-prostate', libLabel: 'Cancer de la prostate', key: 'psa' });
      // Triglycérides très élevés
      const tg = ctx.bio('tg');
      if (tg && tg.value != null && tg.months <= 12 && tg.value >= 5) K.alert('warning', 'Hypertriglycéridémie sévère : ' + fmtN(tg.value) + ' g/L' + old(tg), 'Risque de pancréatite aiguë à partir de 5 g/L : rechercher une cause secondaire (diabète déséquilibré, alcool, médicaments, hypothyroïdie) et traiter.', { because: 'triglycérides du ' + C.frDate(tg.date), lib: R + 'hypertriglyceridemie', libLabel: 'Hypertriglycéridémie', key: 'tg-haut' });
      // Vitamine D
      const vd = ctx.bio('vitd');
      if (vd && vd.value != null && vd.months <= 24 && ((vd.unit || '').toLowerCase().indexOf('ng') >= 0 ? vd.value * 2.496 : vd.value) < 50 && (ctx.senior || ctx.menopause)) K.alert('info', 'Vitamine D basse : ' + fmtN(vd.value) + ' ' + (vd.unit || ''), 'Cible ≥ 50 nmol/L (20 ng/mL), ≥ 75 nmol/L pour les plus de 65 ans et la ménopause : supplémentation.', { because: 'vitamine D du ' + C.frDate(vd.date), lib: R + 'vitamine-d', libLabel: 'Vitamine D', key: 'vitd' });
      // Uricémie
      const ur = ctx.bio('urate');
      if (ur && ur.value != null && ur.months <= 12 && ctx.has('goutte') && ur.value >= 50) K.alert('info', 'Uricémie au-dessus de la cible : ' + fmtN(ur.value) + ' mg/L', 'Cible < 50 mg/L dans la goutte : adapter le traitement hypo-uricémiant.', { because: 'uricémie du ' + C.frDate(ur.date), lib: R + 'goutte', libLabel: 'Goutte', key: 'urate' });
    },
  });

  /* ---------- Dépistages ---------- */
  C.addRule({
    id: 'depistages', lib: R + 'bilan-prevention', libLabel: 'Prévention',
    run: function (ctx, K) {
      if (!ctx.adult) return;
      // Cancer colorectal : 50-74 ans, test immunologique tous les 2 ans
      if (ctx.years >= 50 && ctx.years <= 74) {
        const t = ctx.lastScreening(/colorectal|colon|colo|sang dans les selles|test immunologique|tif\b/);
        const m = t ? ctx.monthsSince(t.date) : null;
        const colo = ctx.lastScreening(/coloscop/);
        const cm = colo ? ctx.monthsSince(colo.date) : null;
        if (!(cm != null && cm < 60) && (!t || m >= 24)) {
          const risque = ctx.family.ccr || ctx.hadPast('cancer');
          K.due('Dépistage du cancer colorectal', 'Test immunologique fécal tous les 2 ans de 50 à 74 ans (risque moyen, sans coloscopie dans les 5 ans). ' + (t ? 'Dernier : il y a ' + C.agoText(m) + '.' : 'Aucun noté dans le dossier.') + (ctx.family.ccr ? ' Antécédent familial : risque élevé possible, coloscopie à discuter.' : ''), { lib: R + 'cancer-colorectal', libLabel: 'Cancer colorectal', because: 'âge ' + ctx.years + ' ans', key: 'ccr', severity: 'info' });
        }
      }
      // Cancer du sein : 50-74 ans
      if (ctx.female && ctx.years >= 50 && ctx.years <= 74) {
        const gy = ctx.patient.gyneco || {};
        let last = gy.lastMammography || '';
        const s = ctx.lastScreening(/sein|mammograph/);
        if (s && (!last || s.date > last)) last = s.date;
        const m = last ? ctx.monthsSince(last) : null;
        if (!last || m >= 24) K.due('Dépistage du cancer du sein', 'Mammographie tous les 2 ans de 50 à 74 ans (dépistage organisé). ' + (last ? 'Dernière : il y a ' + C.agoText(m) + '.' : 'Aucune notée dans le dossier.'), { lib: R + 'cancer-sein', libLabel: 'Cancer du sein', because: 'femme de ' + ctx.years + ' ans', key: 'sein', severity: 'info', exam: ['Mammographie'] });
      }
      // Cancer du col : 25-65 ans
      if (ctx.female && ctx.years >= 25 && ctx.years <= 65) {
        const gy = ctx.patient.gyneco || {};
        let last = gy.lastSmear || '';
        const s = ctx.lastScreening(/col de l|frottis|hpv|cervico/);
        if (s && (!last || s.date > last)) last = s.date;
        const m = last ? ctx.monthsSince(last) : null;
        const interval = ctx.years < 30 ? 36 : 60;
        if (!last || m >= interval) K.due('Dépistage du cancer du col de l’utérus', ctx.years < 30 ? 'Frottis à 25 et 26 ans puis tous les 3 ans jusqu’à 29 ans.' : 'À partir de 30 ans : frottis avec test HPV haut risque tous les 5 ans.' + ' ' + (last ? 'Dernier : il y a ' + C.agoText(m) + '.' : 'Aucun noté dans le dossier.'), { lib: R + 'cancer-col-uterus', libLabel: 'Cancer du col de l’utérus', because: 'femme de ' + ctx.years + ' ans', key: 'col', severity: 'info' });
      }
      // Anévrysme de l'aorte abdominale
      if ((ctx.male && ctx.years >= 65 && (ctx.smoker || ctx.exSmoker)) || (ctx.male && ctx.years >= 75) || (ctx.female && ctx.years >= 75) || (ctx.years >= 50 && ctx.family.aaa) || ctx.has('aomi')) {
        const s = ctx.lastScreening(/aort|anevrysme|aaa/);
        if (!s) K.due('Dépistage de l’anévrysme de l’aorte abdominale', 'Échodoppler aortique unique : homme de plus de 65 ans ayant fumé, plus de 75 ans, plus de 50 ans avec antécédent familial du premier degré, artériopathie des membres inférieurs.', { lib: R + 'anevrysme-aorte-abdominale', libLabel: 'Anévrysme de l’aorte abdominale', because: 'âge ' + ctx.years + ' ans' + (ctx.smoker || ctx.exSmoker ? ', tabagisme' : ''), key: 'aaa', severity: 'info', exam: ['Échodoppler de l’aorte abdominale'] });
      }
      // Tabac
      if (ctx.smoker) K.due('Tabagisme actif : proposer l’arrêt', 'Conseil minimal à chaque consultation, substituts nicotiniques remboursés, accompagnement (Tabac info service 3989).', { lib: R + 'arret-tabac', libLabel: 'Arrêt du tabac', because: 'fumeur actuel' + (ctx.lifestyle.tobaccoPackYears ? ' (' + ctx.lifestyle.tobaccoPackYears + ' paquets-années)' : ''), key: 'tabac', severity: 'info' });
      // Alcool
      const alc = Number(ctx.lifestyle.alcoholWeekly);
      if (alc >= 10) K.due('Consommation d’alcool à risque', 'Plus de 10 verres par semaine (seuil de mésusage) : repérage (AUDIT-C), intervention brève' + (alc >= 14 && ctx.years >= 40 ? ' ; test de fibrose hépatique si score pathologique' : '') + '.', { lib: R + 'sevrage-alcool', libLabel: 'Mésusage de l’alcool', because: alc + ' verres par semaine', key: 'alcool', severity: 'info' });
    },
  });

  /* ---------- Vaccinations ---------- */
  C.addRule({
    id: 'vaccins', lib: R + 'vaccination', libLabel: 'Vaccination',
    run: function (ctx, K) {
      if (!ctx.adult) return;
      const birth = ctx.patient.identity.birthDate;
      const risk = ctx.anyCond(['dt1', 'dt2', 'bpco', 'asthme', 'ic', 'irc', 'cirrhose', 'immunodepression', 'asplenie', 'vih', 'cancer']) || ctx.takes('corticoide');
      const riskText = ctx.anyCond(['dt1', 'dt2', 'bpco', 'asthme', 'ic', 'irc', 'cirrhose', 'immunodepression', 'asplenie', 'vih', 'cancer']) ? ['dt1', 'dt2', 'bpco', 'asthme', 'ic', 'irc', 'cirrhose', 'immunodepression', 'asplenie', 'vih', 'cancer'].filter(ctx.has).map(function (t) { return ctx.conds[t].label; }).join(', ') : 'traitement par corticoïde';
      const hasAny = ctx.vaccines.length > 0;
      // Diphtérie-tétanos-poliomyélite : 25, 45, 65 ans puis tous les 10 ans
      const dueAges = [25, 45, 65, 75, 85, 95];
      let cur = 0;
      dueAges.forEach(function (a) { if (ctx.years >= a) cur = a; });
      if (cur) {
        const v = ctx.lastVaccine(/dtcap|dtp|dtc|tetanos|diphter|polio|boostrix|repevax|revaxis/);
        const dueDate = (function () { const p = LIB_parse(birth); return (p.y + cur) + '-' + String(p.m).padStart(2, '0') + '-' + String(p.d).padStart(2, '0'); })();
        if (!v) { if (hasAny) K.due('Rappel dTcaPolio', 'Rappels à 25, 45 et 65 ans puis tous les 10 ans. Aucun vaccin dTP noté : vérifier le carnet.', { lib: R + 'vaccination', libLabel: 'Vaccination', because: 'âge ' + ctx.years + ' ans', key: 'dtp', severity: 'info' }); }
        else if (v.date < shiftDate(dueDate, -6)) K.due('Rappel dTcaPolio à faire', 'Rappel recommandé à ' + cur + ' ans. Dernier vaccin : ' + C.frDate(v.date) + '.', { lib: R + 'vaccination', libLabel: 'Vaccination', because: 'âge ' + ctx.years + ' ans', key: 'dtp', severity: 'info' });
      }
      // Grippe : chaque automne, à partir de 65 ans ou à risque
      const month = Number(ctx.today.slice(5, 7));
      if ((ctx.senior || risk) && (month >= 9 || month <= 2)) {
        const y = month >= 9 ? Number(ctx.today.slice(0, 4)) : Number(ctx.today.slice(0, 4)) - 1;
        const v = ctx.lastVaccine(/grippe|influenza/);
        if (!v || v.date < y + '-09-01') K.due('Vaccination antigrippale de la saison', 'Annuelle, dès 65 ans et pour les personnes à risque. ' + (v ? 'Dernière : ' + C.frDate(v.date) + '.' : 'Aucune notée.'), { lib: R + 'vaccination', libLabel: 'Vaccination', because: ctx.senior ? 'âge ' + ctx.years + ' ans' : riskText, key: 'grippe', severity: 'info' });
      }
      if (ctx.senior || risk) {
        if (!ctx.lastVaccine(/pneumo|prevenar|capvaxive|pneumovax/) && hasAny) K.due('Vaccination antipneumococcique', 'Recommandée à partir de 65 ans et en cas de facteur de risque (asplénie, BPCO, cancer, diabète…).', { lib: R + 'vaccination', libLabel: 'Vaccination', because: ctx.senior ? 'âge ' + ctx.years + ' ans' : riskText, key: 'pneumo', severity: 'info' });
      }
      if (ctx.senior && !ctx.lastVaccine(/zona|shingrix/) && hasAny) K.due('Vaccination contre le zona', 'Recommandée à partir de 65 ans (vaccin recombinant).', { lib: R + 'vaccination', libLabel: 'Vaccination', because: 'âge ' + ctx.years + ' ans', key: 'zona', severity: 'info' });
      if (ctx.years >= 75 && !ctx.lastVaccine(/vrs|syncytial|arexvy|abrysvo|mresvia/) && hasAny) K.due('Vaccination contre le VRS', 'Recommandée à partir de 75 ans.', { lib: R + 'vaccination', libLabel: 'Vaccination', because: 'âge ' + ctx.years + ' ans', key: 'vrs', severity: 'info' });
    },
  });
  function LIB_parse(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? { y: +m[1], m: +m[2], d: +m[3] } : { y: 1900, m: 1, d: 1 }; }
  function shiftDate(iso, months) {
    const p = LIB_parse(iso); let t = p.y * 12 + (p.m - 1) + months; const y = Math.floor(t / 12), m = (t % 12) + 1;
    return y + '-' + String(m).padStart(2, '0') + '-' + String(Math.min(p.d, 28)).padStart(2, '0');
  }

  /* ---------- Grossesse et médicaments ---------- */
  C.addRule({
    id: 'grossesse-medicaments', lib: R + 'grossesse', libLabel: 'Grossesse',
    run: function (ctx, K) {
      if (!ctx.pregnant) return;
      const bad = [['iec', 'IEC'], ['ara2', 'sartan'], ['arni', 'sacubitril-valsartan'], ['statine', 'statine'], ['avk', 'antivitamine K'], ['methotrexate', 'méthotrexate'], ['lithium', 'lithium'], ['antiepileptique', 'antiépileptique (valproate surtout)'], ['bisphosphonate', 'bisphosphonate'], ['antidiabetique', '']].filter(function (b) { return b[1] && ctx.takes(b[0]); });
      bad.forEach(function (b) { K.alert('danger', 'Grossesse en cours : ' + b[1] + ' à réévaluer', 'Traitement en cours : ' + ctx.drugName(b[0]) + '. Contre-indiqué ou déconseillé pendant la grossesse : avis spécialisé et adaptation du traitement sans attendre.', { because: 'grossesse notée dans le dossier', key: 'gross-' + b[0] }); });
      if (ctx.takes('ains')) K.alert('warning', 'Grossesse en cours : AINS', 'AINS contre-indiqués à partir du 6e mois (24 semaines d’aménorrhée) et à éviter avant.', { because: 'grossesse notée dans le dossier', key: 'gross-ains' });
    },
  });

  /* ---------- Médicaments à risque selon l'âge ---------- */
  C.addRule({
    id: 'sujet-age', lib: R + 'benzodiazepines', libLabel: 'Benzodiazépines',
    run: function (ctx, K) {
      if (ctx.years < 65) return;
      if (ctx.takes('benzodiazepine')) K.alert('info', 'Benzodiazépine ou apparenté chez un patient de ' + ctx.years + ' ans', 'Risque de chutes, de troubles cognitifs et de somnolence : durée limitée, arrêt progressif à proposer. Traitement : ' + ctx.drugName('benzodiazepine') + '.', { because: 'âge ' + ctx.years + ' ans', key: 'bzd-age' });
      if (ctx.takes('anticholinergique') && (ctx.has('demence') || ctx.years >= 75)) K.alert('info', 'Médicament anticholinergique chez un sujet âgé', 'Risque de confusion, de rétention urinaire et de chutes : ' + ctx.drugName('anticholinergique') + '. Réévaluer l’indication.', { because: 'âge ' + ctx.years + ' ans', key: 'anticho' });
      if (ctx.treatments.length >= 5) K.info('Polymédication : ' + ctx.treatments.length + ' traitements en cours', 'Revue de médication à envisager (interactions, doublons, indications persistantes, médicaments inappropriés du sujet âgé).', { because: 'âge ' + ctx.years + ' ans', key: 'polymed', lib: null });
    },
  });

  /* ---------- Traitements non reconnus ---------- */
  C.addRule({
    id: 'traitements-non-reconnus', lib: null,
    run: function (ctx, K) {
      if (ctx.unknownDrugs.length && ctx.treatments.length) {
        const names = ctx.unknownDrugs.map(function (t) { return t.drug; }).filter(Boolean);
        if (names.length) K.info('Traitements non analysés : ' + names.join(', '), 'Ces médicaments ne sont pas rattachés à une classe connue (saisie libre ou nom commercial). Choisissez-les dans la liste officielle (onglet Traitements) pour qu’ils soient pris en compte dans les alertes.', { key: 'non-reconnus' });
      }
    },
  });

  return C;
});
