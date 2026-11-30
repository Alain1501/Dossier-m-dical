/*
 * Fiches de la bibliothèque transformées en conduites à tenir : cardiologie, vasculaire, nutrition.
 * Seuils et doses issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-fiche'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.fiche || C._fichesCardio) return C;
  C._fichesCardio = true;
  const R = 'recommandations/';
  const H = C.fh, fmt = H.fmt, lab = H.lab, dfg = H.dfg;
  const sbpHigh = function (c) { return c.sbp && c.sbp.value >= 130; };
  const kHigh = function (c) { const k = lab(c, 'k', 6); return k && k.value > 5; };

  /* ================== INSUFFISANCE CARDIAQUE ================== */
  C.fiche({
    id: 'insuffisance-cardiaque', label: 'Insuffisance cardiaque, dyspnée d\'effort, œdèmes', lib: R + 'insuffisance-cardiaque-chronique',
    match: [/insuffisance cardiaque/, /\bic\b/, /oedemes? (des )?(chevilles|jambes|membres)/, /\boap\b/, /nt.?pro.?bnp/, /\bbnp\b/, /orthopnee/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.takes('ains'); }, title: 'AINS et insuffisance cardiaque', text: 'Les AINS et anti-COX2 sont contre-indiqués dans l\'insuffisance cardiaque à fraction d\'éjection diminuée.', key: 'ains' },
      { sev: 'danger', when: function (c) { return c.takes('antiarythmique-ci'); }, title: 'Antiarythmique à risque', text: 'Sotalol, flécaïne, diltiazem et vérapamil sont contre-indiqués dans l\'insuffisance cardiaque à fraction d\'éjection diminuée.', key: 'aa' },
      { sev: 'warning', when: function (c) { return kHigh(c) && (c.takes('iec') || c.takes('ara2') || c.takes('antialdo')); }, title: 'Hyperkaliémie sous IEC, sartan ou anti-aldostérone', text: function (c) { const k = lab(c, 'k', 6); return 'Potassium ' + fmt(k.value) + ' mmol/L. ECG dès 5,5 mmol/L ; hospitalisation si hyperkaliémie menaçante.'; }, key: 'k' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Dyspnée, fatigue, œdèmes, orthopnée', key: 'q', text: 'Évoquer l\'insuffisance cardiaque devant fatigue, dyspnée, œdèmes des chevilles, ou signes non spécifiques chez la personne âgée. Éliminer BPCO, apnées du sommeil, anémie.' },
      { phase: 'examens', title: 'ECG et NT-proBNP', key: 'bnp', bio: { code: 'bnp', months: 3, label: 'NT-proBNP' }, text: 'Bilan initial : ECG, NT-proBNP, biologie complète (NFS, ionogramme, créatinine, ferritine, glycémie, TSH) puis consultation de cardiologie avec échographie.', exam: ['NT-proBNP', 'ECG', 'NFS', 'Ionogramme sanguin', 'Créatinine', 'Ferritine'] },
      { phase: 'traitement', title: 'Traitement de fond (fraction d\'éjection diminuée)', key: 'ttt', text: 'IEC (ou valsartan/sacubitril) à dose maximale, bêtabloquant à dose maximale en maintenant la fréquence ≥ 50/min, anti-aldostérone, dapagliflozine ou empagliflozine 10 mg/j systématique. Fraction d\'éjection préservée : iSGLT2 et diurétique symptomatique, contrôle des facteurs de risque.' },
      { phase: 'suivi', title: 'Surveillance et éducation', key: 'suivi', text: 'Poids 1 à 2 fois par semaine (3-4 si NYHA 3-4), tension, adaptation du diurétique. Sel normal (< 10 g/j). Ferritine > 100 ng/mL.' },
      { phase: 'orientation', title: 'Hospitalisation', key: 'hosp', text: 'Dyspnée avec cyanose, œdèmes majeurs, fibrillation atriale, bradycardie < 50/min mal tolérée, hypotension mal tolérée, angor, hyponatrémie ou hyperkaliémie menaçante, anémie, insuffisance rénale qui s\'aggrave.' },
    ],
    rx: [
      { when: function (c) { return !c.child && !c.takes('isglt2') && !c.takes('arni') && (dfg(c) == null || dfg(c) >= 20) && !c.has('dt1') && c.has('ic'); },
        label: 'Dapagliflozine 10 mg', sub: 'dapagliflozine', strength: '10 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé par jour le matin',
        note: 'Recommandé de façon systématique dans l\'insuffisance cardiaque, quelle que soit la fraction d\'éjection. Risque de mycose génitale ; suspendre en cas de maladie aiguë.' },
      { when: function (c) { return c.has('ic') && !c.takes('iec') && !c.takes('ara2') && !c.takes('arni') && !c.pregnant && !c.childbearing && !kHigh(c) && !(dfg(c) != null && dfg(c) < 30); },
        label: 'Ramipril 2,5 mg', sub: 'ramipril', strength: '2,5 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé par jour, à augmenter jusqu\'à la dose maximale tolérée',
        note: 'IEC en première intention (remplacé par valsartan/sacubitril si insuffisant ou mal toléré). Créatinine et kaliémie à 1-2 semaines.' },
      { when: function (c) { return c.has('ic') && !c.takes('bbloquant') && !c.has('asthme'); },
        label: 'Bisoprolol 1,25 mg', sub: 'bisoprolol', strength: '1,25 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé par jour, à augmenter progressivement jusqu\'à la dose maximale tolérée',
        note: 'Maintenir la fréquence cardiaque ≥ 50/min (sinon avis cardiologique).' },
      { when: function (c) { return c.has('ic') && !c.takes('antialdo') && !kHigh(c) && !(dfg(c) != null && dfg(c) < 30) && (c.takes('iec') || c.takes('ara2') || c.takes('arni')); },
        label: 'Spironolactone 25 mg', sub: 'spironolactone', strength: '25 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé par jour',
        note: function (c) { const k = lab(c, 'k', 6); return (k ? 'Potassium ' + fmt(k.value) + ' mmol/L. ' : 'Aucun potassium récent : à doser avant. ') + 'Kaliémie et créatinine à 1 semaine puis régulièrement ; hyperkaliémie avec IEC.'; } },
    ],
  });

  /* ================== FIBRILLATION ATRIALE ================== */
  C.fiche({
    id: 'fibrillation-atriale', label: 'Fibrillation atriale, palpitations irrégulières', lib: R + 'fibrillation-atriale',
    match: [/fibrillation/, /\bacfa\b/, /\bfa\b/, /arythmie complete/, /rythme irregulier/],
    alerts: [
      { sev: 'danger', when: function (c) { return c.has('fa') && !c.takes('aod') && !c.takes('avk'); }, title: 'Fibrillation atriale sans anticoagulant', text: 'FA notée sans anticoagulant au traitement : évaluer le score CHA₂DS₂-VA et le risque hémorragique ; anticoagulation à vie si indiquée.', key: 'noac', because: 'dossier du patient' },
      { sev: 'danger', when: function (c) { return (c.takes('aod') || c.takes('avk')) && c.takes('ains'); }, title: 'Anticoagulant et AINS', text: 'Association contre-indiquée.', key: 'ains' },
      { sev: 'warning', when: function (c) { return (c.takes('aod') || c.takes('avk')) && c.takes('antiagregant') && !c.has('coronaropathie'); }, title: 'Anticoagulant et antiagrégant', text: 'Aspirine ou clopidogrel contre-indiqués avec un anticoagulant (sauf post-syndrome coronarien).', key: 'aag' },
      { sev: 'warning', when: function (c) { return c.takes('aod') && /diltiazem|tildiem/.test(C.norm(c.drugName('antiarythmique-ci'))); }, title: 'AOD et diltiazem', text: 'Sur-risque hémorragique avec apixaban ou rivaroxaban.', key: 'dilt' },
      { sev: 'warning', when: function (c) { const d = dfg(c); return c.takes('aod') && d != null && d < 30; }, title: 'AOD et fonction rénale', text: function (c) { return 'DFG ' + Math.round(dfg(c)) + ' : adapter la dose (apixaban jusqu\'à 15 mL/min ; sous 15 ou dialyse avis spécialisé).'; }, key: 'rein' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Symptômes et facteurs favorisants', key: 'q', text: 'Dyspnée, fatigue, palpitations, douleur thoracique, malaise. Alcool, tabac, hypertension, diabète, apnées du sommeil, hyperthyroïdie. FA mal tolérée : appeler le SAMU.' },
      { phase: 'examens', title: 'ECG 12 dérivations', key: 'ecg', text: 'Rythme irrégulier sans onde P. Fréquence cardiaque cible < 110/min. Holter-ECG pour la FA paroxystique.', exam: ['ECG 12 dérivations'] },
      { phase: 'examens', title: 'Bilan biologique', key: 'bio', text: 'NFS, ionogramme, créatinine, TSH, bilan hépatique avant anticoagulant.', exam: ['NFS', 'Créatinine', 'TSH', 'ASAT, ALAT'] },
      { phase: 'traitement', title: function (c) { const age = c.years || 0; return 'Anticoagulation : CHA₂DS₂-VA à calculer' + (age >= 75 ? ' (âge ≥ 75 ans : 2 points)' : age >= 65 ? ' (âge 65-74 ans : 1 point)' : ''); }, key: 'chads', text: function (c) { const pts = []; if (c.has('ic')) pts.push('insuffisance cardiaque'); if (c.has('hta')) pts.push('hypertension'); if (c.has('dt1') || c.has('dt2')) pts.push('diabète'); if (c.has('avc')) pts.push('AVC/AIT (2 points)'); if (c.has('coronaropathie') || c.has('aomi')) pts.push('maladie vasculaire'); return 'Facteurs relevés dans le dossier : ' + (pts.length ? pts.join(', ') : 'aucun') + '. Les AOD sont de première intention (DFG ≥ 30) ; AVK réservés aux valves mécaniques et à la sténose mitrale modérée à sévère. Réévaluer fréquemment le risque de saignement.'; } },
      { phase: 'traitement', title: 'Contrôle de la fréquence', key: 'rate', text: 'Cible < 110/min : bêtabloquant cardiosélectif, inhibiteur calcique non dihydropyridinique (si fraction d\'éjection > 40 %) ou digoxine.' },
      { phase: 'conseils', title: 'Facteurs favorisants et éducation', key: 'conseil', text: 'Arrêt du tabac, alcool ≤ 3 verres/semaine, correction du surpoids, tension 120-129/70-79, activité physique modérée. Éducation du patient tous les 6 mois. Déclarer l\'ALD n° 5.' },
      { phase: 'orientation', title: 'Avis cardiologique rapide', key: 'avis', text: 'La découverte d\'une fibrillation atriale nécessite un avis cardiologique rapide et une anticoagulation.' },
    ],
    rx: [
      { when: function (c) { return !c.child && !c.takes('aod') && !c.takes('avk') && !c.takes('ains') && !c.takes('antiagregant') && (dfg(c) == null || dfg(c) >= 15) && c.has('fa'); },
        label: 'Apixaban 5 mg', sub: 'apixaban', strength: '5 mg', posoInput: '1 x 2/j pendant 3 mois', text: '1 comprimé matin et soir',
        note: function (c) { const crit = []; if (c.years >= 80) crit.push('âge ≥ 80 ans'); if (c.weight && c.weight.value <= 60) crit.push('poids ≤ 60 kg'); const d = dfg(c); if (d != null && d < 15) crit.push('DFG < 15'); return (crit.length ? 'Critères de dose allégée (2,5 mg) selon la fiche : ' + crit.join(', ') + '. ' : 'Aucun critère de dose allégée noté. ') + 'Indiquer seulement si le score CHA₂DS₂-VA le justifie, sans hémorragie active ni anémie inexpliquée.'; } },
    ],
  });

  /* ================== CORONAROPATHIE CHRONIQUE ================== */
  C.fiche({
    id: 'coronaropathie', label: 'Angor, coronaropathie, infarctus ancien', lib: R + 'syndrome-coronarien-chronique',
    match: [/angor/, /angine de poitrine/, /coronaropath/, /syndrome coronarien/, /infarctus/, /stent/, /\bidm\b/, /\bscc\b/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('coronaropathie') && !c.takes('antiagregant') && !c.takes('aod') && !c.takes('avk'); }, title: 'Coronaropathie sans antiagrégant', text: 'Prévention secondaire : aspirine 75-100 mg/j ou clopidogrel 75 mg/j, sauf contre-indication ou anticoagulant en cours.', key: 'aag' },
      { sev: 'warning', when: function (c) { return c.has('coronaropathie') && !c.takes('statine'); }, title: 'Coronaropathie sans statine', text: 'Statine systématique : LDL < 0,55 g/L et réduction ≥ 50 %.', key: 'stat' },
      { sev: 'danger', when: function (c) { return c.takes('ipde5') && c.takes('nitre'); }, title: 'IPDE5 et dérivé nitré', text: 'Association contre-indiquée.', key: 'nitre' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Douleur à l\'effort', key: 'q', text: 'Douleur thoracique, épigastrique, mandibulaire, entre les épaules ou irradiant au bras. Évoquer devant une dyspnée d\'effort inexpliquée. Douleur au repos prolongée : appeler le 15.' },
      { phase: 'examens', title: 'Bilan initial', key: 'bil', text: 'Biologie, ECG 12 dérivations, échocardiographie et avis cardiologique. Bilan lipidique et HbA1c.', exam: ['ECG 12 dérivations', 'Bilan lipidique', 'HbA1c', 'Créatinine'] },
      { phase: 'traitement', title: 'Traitement de fond', key: 'ttt', text: 'Statine systématique ± ézétimibe (LDL < 0,55 g/L). Aspirine 75-100 mg/j ou clopidogrel 75 mg/j. Anti-angineux de première intention : bêtabloquant ou inhibiteur calcique (fréquence cible 55-60/min). Dérivé nitré d\'action rapide si symptômes à l\'effort. IEC voire sartan après infarctus, en cas d\'insuffisance cardiaque ou de diabète.' },
      { phase: 'conseils', title: 'Hygiène de vie et réadaptation', key: 'mhd', text: 'Arrêt du tabac, alcool < 10 verres/semaine, sel limité à 5 g/j, pression artérielle < 130/80, activité physique adaptée 150 min/semaine, régime méditerranéen, réadaptation cardiaque systématique. Vaccinations grippe, Covid, pneumocoque. Déclarer l\'ALD n° 5.' },
      { phase: 'suivi', title: 'Suivi au moins tous les 6 mois', key: 'suivi', text: 'Titration à dose maximale tolérée ; jamais d\'arrêt brutal d\'un bêtabloquant.' },
    ],
    rx: [
      { when: function (c) { return c.has('coronaropathie') && !c.takes('antiagregant') && !c.takes('aod') && !c.takes('avk') && !c.takes('ains'); },
        label: 'Aspirine 75 mg', sub: 'acide acetylsalicylique', strength: '75 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 sachet ou comprimé par jour (75 à 100 mg)', note: 'Prévention secondaire ; clopidogrel 75 mg si insuffisance rénale chronique, artériopathie ou antécédent d\'AVC. IPP si risque de saignement élevé.' },
      { when: function (c) { return c.has('coronaropathie') && !c.takes('bbloquant') && !c.has('asthme') && !c.has('bpco'); },
        label: 'Bisoprolol 2,5 mg', sub: 'bisoprolol', strength: '2,5 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé par jour, titration toutes les 2 à 4 semaines (fréquence cible 55-60/min)', note: 'Anti-angineux de première intention (ou inhibiteur calcique). Ne jamais arrêter brutalement.' },
      { when: function (c) { return c.has('coronaropathie') && (c.has('ic') || c.has('dt2') || c.has('dt1') || c.has('hta')) && !c.takes('iec') && !c.takes('ara2') && !c.pregnant && !c.childbearing && !kHigh(c) && !(dfg(c) != null && dfg(c) < 30); },
        label: 'Ramipril 2,5 mg', sub: 'ramipril', strength: '2,5 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé par jour, à augmenter selon la tension', note: 'Indiqué après infarctus, en cas d\'insuffisance cardiaque, de dysfonction ventriculaire gauche ou de diabète. Créatinine et kaliémie à 1-2 semaines.' },
      { when: function (c) { return c.has('coronaropathie'); },
        label: 'Dérivé nitré d\'action rapide', kind: 'free', text: 'Spray sublingual : 1 à 2 bouffées en cas de douleur à l\'effort', note: 'Contre-indiqué avec un IPDE5.' },
    ],
  });

  /* ================== AVC ================== */
  C.fiche({
    id: 'avc', label: 'AVC, AIT, déficit neurologique brutal', lib: R + 'accident-vasculaire-cerebral',
    match: [/\bavc\b/, /\bait\b/, /accident vasculaire/, /deficit (neurologique|brutal)/, /hemiplegie/, /paralysie faciale brutale/, /aphasie/, /trouble de la parole/],
    alerts: [
      { sev: 'danger', when: function () { return true; }, title: 'Déficit neurologique brutal : urgence absolue', text: 'Appeler le 15 immédiatement, noter l\'heure de début. Thrombolyse possible jusqu\'à 4 h 30 (voire 9 h), thrombectomie parfois jusqu\'à 24 h. Allonger et surveiller le patient.', key: 'urgence', dedupe: 'avc-urgence' },
      { sev: 'danger', when: function (c) { return c.takes('aod') || c.takes('avk'); }, title: 'Anticoagulant en cours : contre-indication possible à la thrombolyse', text: function (c) { return 'À signaler au SAMU : ' + c.drugName(c.takes('aod') ? 'aod' : 'avk') + ' (AVK acceptable pour la thrombolyse si INR ≤ 1,7).'; }, key: 'anticoag' },
    ],
    steps: [
      { phase: 'examen', title: 'Protocole FAST et constantes', key: 'fast', text: 'Visage, bras, parole, temps. Constantes, SpO₂, glycémie capillaire, ECG si disponible, score NIHSS.' },
      { phase: 'orientation', title: 'Fiche pour le SAMU', key: 'samu', text: function (c) { const al = c.allergies.length ? 'allergies : ' + c.allergies.map(function (a) { return a.raw; }).join(', ') : 'aucune allergie notée'; return 'Heure de début des symptômes, identité et âge, antécédents, ' + al + ', traitements en cours' + (c.treatments.length ? ' (' + c.treatments.map(function (t) { return t.drug; }).join(', ') + ')' : '') + ', constantes, glycémie, contre-indications à la thrombolyse, personnes à contacter.'; } },
      { phase: 'traitement', title: 'Après un AVC ischémique', key: 'post', text: 'Aspirine 75-150 mg/j si non cardio-embolique, statine systématique (LDL < 0,55 g/L), IEC/ARA2 et thiazidique pour viser < 130/80 mmHg. Bilan cardiologique et neurovasculaire.' },
    ],
    rx: [
      { when: function (c) { return c.has('avc') && !c.takes('statine') && !c.child; },
        label: 'Atorvastatine 40 mg', sub: 'atorvastatine', strength: '40 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé le soir', note: 'Après AVC ou AIT : statine systématique, LDL < 0,55 g/L.' },
      { when: function (c) { return c.has('avc') && !c.takes('antiagregant') && !c.takes('aod') && !c.takes('avk') && !c.has('fa'); },
        label: 'Aspirine 75 mg', sub: 'acide acetylsalicylique', strength: '75 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 sachet ou comprimé par jour (75 à 150 mg)', note: 'AVC ischémique non cardio-embolique (hémorragie cérébrale exclue par l\'imagerie).' },
    ],
  });

  /* ================== AOMI ================== */
  C.fiche({
    id: 'aomi', label: 'Artérite des membres inférieurs, claudication', lib: R + 'arteriopathie-obliterante-membres-inferieurs',
    match: [/aomi/, /arterite/, /claudication/, /ips\b/, /artere des membres/, /douleur (du )?mollet a la marche/],
    alerts: [
      { sev: 'warning', when: function (c) { return c.has('aomi') && !c.takes('statine'); }, title: 'AOMI sans statine', text: 'Statine systématique, LDL < 0,55 g/L (0,4 si coronaropathie associée).', key: 'stat' },
      { sev: 'warning', when: function (c) { return c.has('aomi') && !c.takes('iec') && !c.takes('ara2'); }, title: 'AOMI sans IEC', text: 'IEC systématique (ou sartan).', key: 'iec' },
      { sev: 'warning', when: function (c) { return c.has('aomi') && c.smoker; }, title: 'Tabagisme actif', text: 'Sevrage tabagique indispensable.', key: 'tab' },
    ],
    steps: [
      { phase: 'examen', title: 'Pouls, IPS', key: 'ips', text: 'Index de pression systolique : dépistage ciblé après 55 ans, 50 ans avec antécédent familial ou facteur de risque, claudication, athérome, anévrysme, insuffisance rénale ou cardiaque. Rechercher aussi lésions coronaires et carotidiennes.', exam: ['Index de pression systolique (IPS)'] },
      { phase: 'traitement', title: 'Traitement de fond', key: 'ttt', text: 'Statine, IEC, clopidogrel 75 mg/j ou aspirine 75-160 mg/j si symptomatique. Rivaroxaban 2,5 mg × 2/j + aspirine 100 mg/j en cas de haut risque ischémique sans risque hémorragique élevé. Réadaptation vasculaire, marche quotidienne.' },
      { phase: 'suivi', title: 'Suivi annuel au moins', key: 'suivi', text: 'IPS, rapport albuminurie/créatininurie, suivi cardiologique et angiologique. Diabète : HbA1c ≤ 7 %. ALD n° 3 si ischémie chronique permanente.' },
    ],
    rx: [
      { when: function (c) { return c.has('aomi') && !c.takes('antiagregant') && !c.takes('aod') && !c.takes('avk'); },
        label: 'Clopidogrel 75 mg', sub: 'clopidogrel', strength: '75 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé par jour', note: 'AOMI symptomatique : clopidogrel 75 mg ou aspirine 75-160 mg.' },
      { when: function (c) { return c.has('aomi') && !c.takes('iec') && !c.takes('ara2') && !c.pregnant && !c.childbearing && !kHigh(c) && !(dfg(c) != null && dfg(c) < 30); },
        label: 'Ramipril 2,5 mg', sub: 'ramipril', strength: '2,5 mg', posoInput: '1 x 1/j pendant 3 mois', text: '1 comprimé par jour, à augmenter selon la tension', note: 'IEC systématique dans l\'AOMI. Créatinine et kaliémie à 1-2 semaines.' },
    ],
  });

  /* ================== PHLÉBITE ================== */
  C.fiche({
    id: 'tvp', label: 'Phlébite, mollet douloureux, thrombose veineuse', lib: R + 'thrombose-veineuse-profonde',
    match: [/phlebite/, /thrombose veineuse/, /\btvp\b/, /mollet (douloureux|gonfle|chaud)/, /jambe (gonflee|rouge et chaude)/, /embolie pulmonaire/, /\bep\b/],
    alerts: [
      { sev: 'danger', when: function () { return true; }, title: 'Dyspnée, malaise, tachycardie ou douleur thoracique : suspecter l\'embolie pulmonaire', text: 'Orientation urgente (15).', key: 'ep', dedupe: 'ep-urgence' },
      { sev: 'warning', when: function (c) { return c.pregnant; }, title: 'Grossesse', text: 'Pas d\'apixaban : HBPM (choix pendant la grossesse).', key: 'gross' },
      { sev: 'warning', when: function (c) { return c.takes('contraceptif') || c.takes('thm') || c.takes('tamoxifene'); }, title: 'Traitement thrombogène', text: 'Œstrogènes ou tamoxifène : facteur favorisant à discuter dans l\'enquête étiologique.', key: 'estro' },
    ],
    steps: [
      { phase: 'examen', title: 'Score clinique (Wells ou Constans)', key: 'wells', text: 'Score de probabilité clinique systématique, puis D-dimères ou écho-doppler d\'emblée selon le résultat. Seuil de D-dimères 500 µg/L, adaptable à l\'âge après 50 ans (âge × 10).' },
      { phase: 'examens', title: 'D-dimères puis écho-doppler veineux', key: 'dd', exam: ['D-dimères', 'Écho-doppler veineux des membres inférieurs'], text: 'Écho-doppler si probabilité faible ou intermédiaire avec D-dimères non réalisables, ou D-dimères anormaux.' },
      { phase: 'examens', title: 'Bilan avant anticoagulant', key: 'bio', text: 'NFS, plaquettes, créatinine, bilan hépatique, TP/TCA.', exam: ['NFS', 'Créatinine', 'ASAT, ALAT', 'TP, TCA'] },
      { phase: 'traitement', title: 'Anticoagulant dès la suspicion forte', key: 'ac', text: 'À débuter si TVP proximale ou probabilité forte, ou si le résultat est attendu après 4 heures (probabilité intermédiaire) ou 24 heures (probabilité faible). Contention classe III au moins 6 mois.' },
      { phase: 'suivi', title: 'Réévaluation à 3 mois', key: 'suivi', text: 'Décider de la durée totale de l\'anticoagulation. Enquête étiologique.' },
    ],
    rx: [
      { when: function (c) { return !c.child && !c.pregnant && !c.takes('aod') && !c.takes('avk') && !c.has('cancer') && (dfg(c) == null || dfg(c) >= 15); },
        label: 'Apixaban 5 mg', sub: 'apixaban', strength: '5 mg', posoInput: '2 x 2/j pendant 7 jours puis 1 x 2/j pendant 3 mois',
        text: '2 comprimés matin et soir pendant 7 jours, puis 1 comprimé matin et soir pendant 3 mois',
        note: function (c) { return 'À prescrire si anticoagulation indiquée (voir la prise en charge). Cancer actif ou grossesse : héparine. DFG 15-29 possible. Interactions et saignement à vérifier.' + (c.takes('ains') ? ' AINS au traitement : à arrêter.' : ''); } },
      { when: function (c) { return !c.child && !c.pregnant && !c.takes('aod') && !c.takes('avk') && c.has('cancer'); },
        label: 'Anticoagulation par héparine ou apparentés', kind: 'info', text: 'Cancer actif : HBPM ou fondaparinux (selon le poids) à la place de l\'apixaban.' },
    ],
  });

  /* ================== OBÉSITÉ ================== */
  C.fiche({
    id: 'obesite', label: 'Obésité, surpoids, prise de poids', lib: R + 'obesite-adulte',
    match: [/obesite/, /surpoids/, /prise de poids/, /\bimc\b/, /maigrir/, /perte de poids souhaitee/],
    when: function (c) { return !c.child; },
    alerts: [
      { sev: 'info', when: function (c) { return c.bmi && c.bmi >= 40; }, title: function (c) { return 'IMC ' + fmt(c.bmi) + ' : chirurgie bariatrique à discuter'; }, text: 'IMC ≥ 40, ou ≥ 35 avec comorbidité pouvant s\'améliorer (HTA, SAHOS, diabète de type 2, NASH), après échec des prises en charge antérieures.', key: 'bariat' },
      { sev: 'warning', when: function (c) { return c.bmi && c.bmi >= 50; }, title: 'IMC ≥ 50', text: 'Centre spécialisé de l\'obésité.', key: 'cso' },
    ],
    steps: [
      { phase: 'interrogatoire', title: 'Demander l\'accord de la personne pour aborder le poids', key: 'accord', text: 'Écouter les sensations alimentaires (faim, satiété), la composante émotionnelle, rechercher une hyperphagie boulimique ou un trouble psychiatrique.' },
      { phase: 'examen', title: function (c) { return c.bmi ? 'IMC ' + fmt(c.bmi) + ', tour de taille, tension' : 'Poids, taille, tour de taille, tension'; }, key: 'imc', text: 'Obésité : IMC > 30 (classe 3 à partir de 40). Mesure au moins annuelle (IMC, tour de taille).' },
      { phase: 'examens', title: 'Dépistage des complications', key: 'comp', text: 'Glycémie ou HbA1c, bilan lipidique, transaminases (NASH), tension, apnées du sommeil, retentissement articulaire.', exam: ['Glycémie à jeun', 'Bilan lipidique', 'ASAT, ALAT'] },
      { phase: 'traitement', title: 'Prise en charge', key: 'pec', text: 'Activité physique 150 à 300 minutes d\'intensité modérée par semaine, perte de poids de 5 à 15 % (sauf sujet âgé), avis diététique, TCC, régime méditerranéen, pas d\'interdits alimentaires. Régimes < 1200 kcal/j déconseillés. Les agonistes GLP-1 et GLP-1/GIP relèvent des spécialistes de l\'obésité et ne sont pas remboursés sans diabète.' },
      { phase: 'conseils', title: 'Hypertension chez le patient obèse', key: 'hta', when: function (c) { return c.has('hta'); }, text: 'Privilégier IEC/ARA2 et anticalciques avant les bêtabloquants et thiazidiques.' },
    ],
  });

  return C;
});
