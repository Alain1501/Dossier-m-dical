/*
 * Posologies et durées usuelles par substance : proposition adaptée au patient (âge, poids, fonction rénale, grossesse,
 * terrain) et alerte quand la posologie ou la durée saisie sort de l'usage habituel, avec une explication.
 *
 * Source : posologies usuelles de l'AMM et des recommandations courantes. Ce n'est PAS un extrait des fiches RecoMédicales :
 * toute proposition est à valider par le médecin. L'alerte « inhabituelle » n'interdit rien, elle invite à vérifier.
 *
 * API :
 *   U.propose(line, patient, opts) → { known, name, poso, text, durationDays, why[] } ou null
 *   U.check(line, patient, opts)   → [{ id, severity, title, detail }]
 * opts : { today, motif }
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    require('./care'); require('./care-load');
    module.exports = factory(require('./posology'), require('./rules'), require('./care'));
  } else factory(root.DMPoso, root.DMRules, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (P, R, C) {
  'use strict';
  const norm = R.norm;
  const ENTRIES = [];
  const f1 = function (n) { return String(Math.round(n * 10) / 10).replace('.', ','); };
  const mgTxtBase = function (mg) { return mg >= 1000 && mg % 100 === 0 ? f1(mg / 1000) + ' g' : f1(mg) + ' mg'; };
  const mgTxt = mgTxtBase;

  /* Définition d'une substance.
   * o : { id, name, re, combo?, adult:{intake:[min,max], perDay:[min,max], freq:[min,max], propose:{intake,freq}},
   *       days:{usual:[min,max], propose, by:[[regex, [min,max], propose]]}|null (null = traitement au long cours),
   *       child:{kgDay:[min,max], freq, propose:kg/jour, minMonths}, adapt(ctx, base, why) } */
  function def(o) { ENTRIES.push(o); }

  /* ---------- Antalgiques, anti-inflammatoires ---------- */
  def({ id: 'paracetamol', name: 'Paracétamol', re: /paracetamol/,
    adult: { intake: [500, 1000], perDay: [1500, 4000], freq: [2, 4], propose: { intake: 1000, freq: 3 } },
    days: { usual: [1, 10], propose: 5, symptomatic: true },
    child: { kgDay: [45, 60], freq: 4, propose: 60, minMonths: 0 },
    adapt: function (c, b, why) {
      if (!c.child && ((c.weight && c.weight.value < 50) || c.senior || c.has('cirrhose') || c.has('ethylisme') || c.has('denutrition'))) {
        b.perDay = [1500, 3000]; b.propose = { intake: b.propose.intake > 1000 ? 1000 : b.propose.intake, freq: 3 };
        why.push('paracétamol limité à 3 g par jour' + (c.weight && c.weight.value < 50 ? ' (poids ' + f1(c.weight.value) + ' kg)' : c.senior ? ' (sujet âgé)' : ' (terrain hépatique, dénutrition ou alcool)'));
      }
      if (c.egfr && c.egfr.months < 12 && c.egfr.value < 30) { b.minGapH = 6; why.push('DFG ' + Math.round(c.egfr.value) + ' : au moins 6 heures entre deux prises'); }
    } });

  def({ id: 'ibuprofene', name: 'Ibuprofène', re: /ibuprofene/,
    adult: { intake: [200, 400], perDay: [600, 1200], freq: [2, 3], propose: { intake: 400, freq: 3 } },
    days: { usual: [1, 7], propose: 5, symptomatic: true },
    child: { kgDay: [20, 30], freq: 3, propose: 30, minMonths: 3 },
    adapt: function (c, b, why) {
      if (c.senior) why.push('sujet âgé : plus petite dose efficace, durée la plus courte, protection gastrique à discuter');
      if (c.egfr && c.egfr.months < 12 && c.egfr.value < 60) why.push('DFG ' + Math.round(c.egfr.value) + ' : AINS à éviter (contre-indiqués sous 30)');
    } });

  def({ id: 'ketoprofene', name: 'Kétoprofène', re: /ketoprofene/,
    adult: { intake: [50, 100], perDay: [100, 200], freq: [2, 3], propose: { intake: 50, freq: 3 } },
    days: { usual: [1, 7], propose: 5, symptomatic: true } });
  def({ id: 'diclofenac', name: 'Diclofénac', re: /diclofenac/,
    adult: { intake: [50, 75], perDay: [100, 150], freq: [2, 3], propose: { intake: 50, freq: 3 } },
    days: { usual: [1, 7], propose: 5, symptomatic: true } });
  def({ id: 'naproxene', name: 'Naproxène', re: /naproxene/,
    adult: { intake: [250, 550], perDay: [500, 1100], freq: [2, 2], propose: { intake: 500, freq: 2 } },
    days: { usual: [1, 7], propose: 5, symptomatic: true } });
  def({ id: 'tramadol', name: 'Tramadol', re: /tramadol/, single: true,
    adult: { intake: [50, 100], perDay: [100, 300], freq: [2, 4], propose: { intake: 50, freq: 3 } },
    days: { usual: [1, 14], propose: 5, symptomatic: true },
    adapt: function (c, b, why) {
      if (c.years >= 75) { b.perDay = [50, 300]; why.push('plus de 75 ans : commencer à 50 mg, espacer les prises (maximum 300 mg par jour)'); }
      if (c.egfr && c.egfr.months < 12 && c.egfr.value < 30) { b.perDay = [50, 200]; b.propose = { intake: 50, freq: 2 }; why.push('DFG ' + Math.round(c.egfr.value) + ' : espacer à 12 heures, maximum 200 mg par jour'); }
    } });

  /* ---------- Antibiotiques ---------- */
  def({ id: 'amoxicilline', name: 'Amoxicilline', re: /amoxicilline/, single: true,
    adult: { intake: [500, 1000], perDay: [1500, 3000], freq: [2, 3], propose: { intake: 1000, freq: 3 } },
    days: { usual: [5, 10], propose: 7, by: [
      [/angine|amygdalite|pharyngite|mal de gorge/, [6, 6], 6, 'angine à streptocoque A : 6 jours', { intake: 1000, freq: 2 }],
      [/otite/, [5, 10], 5, 'otite moyenne aiguë : 5 jours après 2 ans, 8 à 10 jours avant 2 ans'],
      [/sinusite/, [7, 7], 7, 'sinusite : 7 jours'],
      [/pneumonie|pneumopathie|bronchopneumopathie/, [5, 7], 5, 'pneumonie : 5 jours si évolution favorable'],
      [/borreliose|lyme|erytheme migrant/, [14, 21], 14, 'borréliose de Lyme : 14 jours'],
    ] },
    child: { kgDay: [50, 100], freq: 3, propose: 80, minMonths: 0, by: [[/angine|amygdalite|pharyngite|mal de gorge/, 50, 2]] },
    adapt: function (c, b, why) {
      if (c.egfr && c.egfr.months < 12 && c.egfr.value < 30) { b.perDay = [500, 2000]; b.propose = { intake: 1000, freq: 2 }; why.push('DFG ' + Math.round(c.egfr.value) + ' : espacer les prises (toutes les 12 heures, toutes les 24 heures sous 10)'); }
    } });

  def({ id: 'amoxclav', name: 'Amoxicilline-acide clavulanique', re: /amoxicilline/, combo: /clavulanique/,
    adult: { intake: [500, 1000], perDay: [1500, 3000], freq: [2, 3], propose: { intake: 1000, freq: 3 } },
    days: { usual: [5, 10], propose: 7, by: [
      [/sinusite/, [7, 7], 7, 'sinusite : 7 jours'],
      [/otite/, [5, 10], 5, 'otite moyenne aiguë : 5 jours après 2 ans'],
      [/pneumonie|pneumopathie/, [5, 7], 5, 'pneumonie : 5 jours'],
      [/morsure|plaie/, [5, 7], 5, 'morsure ou plaie : 5 jours'],
    ] },
    child: { kgDay: [50, 100], freq: 3, propose: 80, minMonths: 0 },
    adapt: function (c, b, why) {
      if (c.egfr && c.egfr.months < 12 && c.egfr.value < 30) { b.perDay = [1000, 2000]; b.propose = { intake: 1000, freq: 2 }; why.push('DFG ' + Math.round(c.egfr.value) + ' : 2 prises par jour au maximum'); }
    } });

  def({ id: 'azithromycine', name: 'Azithromycine', re: /azithromycine/,
    adult: { intake: [250, 1000], perDay: [250, 1000], freq: [1, 1], propose: { intake: 500, freq: 1 } },
    days: { usual: [1, 5], propose: 3 },
    child: { kgDay: [10, 20], freq: 1, propose: 20, minMonths: 0, maxIntakeMg: 500 } });
  def({ id: 'clarithromycine', name: 'Clarithromycine', re: /clarithromycine/,
    adult: { intake: [250, 500], perDay: [500, 1000], freq: [2, 2], propose: { intake: 500, freq: 2 } },
    days: { usual: [5, 14], propose: 7 }, child: { kgDay: [15, 15], freq: 2, propose: 15, minMonths: 0 } });
  def({ id: 'doxycycline', name: 'Doxycycline', re: /doxycycline/,
    adult: { intake: [100, 200], perDay: [100, 200], freq: [1, 2], propose: { intake: 100, freq: 2 } },
    days: { usual: [5, 21], propose: 7, by: [[/borreliose|lyme|erytheme migrant/, [14, 21], 14, 'borréliose de Lyme : 14 jours'], [/chlamydia|urethrite|cervicite/, [7, 7], 7, 'chlamydia : 7 jours']] },
    adapt: function (c, b, why) {
      if (c.pregnant) why.push('grossesse : doxycycline contre-indiquée');
      if (c.child && c.years < 8) why.push('moins de 8 ans : cyclines contre-indiquées');
    } });
  def({ id: 'cefpodoxime', name: 'Céfpodoxime', re: /cefpodoxime/,
    adult: { intake: [100, 200], perDay: [200, 400], freq: [2, 2], propose: { intake: 200, freq: 2 } },
    days: { usual: [5, 10], propose: 5, by: [[/angine|amygdalite|pharyngite/, [5, 5], 5, 'angine : 5 jours'], [/sinusite/, [5, 5], 5, 'sinusite : 5 jours'], [/cystite|pyelonephrite|infection urinaire/, [5, 10], 5, 'infection urinaire']] },
    child: { kgDay: [8, 10], freq: 2, propose: 8, minMonths: 0 } });
  def({ id: 'cefuroxime', name: 'Céfuroxime axétil', re: /cefuroxime/,
    adult: { intake: [250, 500], perDay: [500, 1000], freq: [2, 2], propose: { intake: 500, freq: 2 } }, days: { usual: [5, 10], propose: 5 } });
  def({ id: 'cefixime', name: 'Céfixime', re: /cefixime/,
    adult: { intake: [200, 400], perDay: [400, 400], freq: [1, 2], propose: { intake: 200, freq: 2 } }, days: { usual: [5, 10], propose: 5 } });
  def({ id: 'nitrofurantoine', name: 'Nitrofurantoïne', re: /nitrofurantoine/,
    adult: { intake: [100, 100], perDay: [300, 300], freq: [3, 3], propose: { intake: 100, freq: 3 } }, days: { usual: [5, 5], propose: 5 },
    adapt: function (c, b, why) { if (c.egfr && c.egfr.months < 12 && c.egfr.value < 45) why.push('DFG ' + Math.round(c.egfr.value) + ' : nitrofurantoïne déconseillée sous 45 mL/min'); } });
  def({ id: 'fosfomycine', name: 'Fosfomycine-trométamol', re: /fosfomycine/,
    adult: { intake: [3000, 3000], perDay: [3000, 3000], freq: [1, 1], propose: { intake: 3000, freq: 1 } }, days: { usual: [1, 1], propose: 1 } });
  def({ id: 'pivmecillinam', name: 'Pivmécillinam', re: /pivmecillinam/,
    adult: { intake: [400, 400], perDay: [800, 800], freq: [2, 2], propose: { intake: 400, freq: 2 } }, days: { usual: [3, 3], propose: 3 } });
  def({ id: 'ciprofloxacine', name: 'Ciprofloxacine', re: /ciprofloxacine/,
    adult: { intake: [250, 750], perDay: [500, 1500], freq: [2, 2], propose: { intake: 500, freq: 2 } }, days: { usual: [3, 14], propose: 7 },
    adapt: function (c, b, why) { if (c.senior) why.push('sujet âgé : fluoroquinolones à réserver (tendinopathie, confusion, rupture tendineuse surtout sous corticoïde)'); } });
  def({ id: 'metronidazole', name: 'Métronidazole', re: /metronidazole/, single: true,
    adult: { intake: [250, 500], perDay: [750, 1500], freq: [2, 3], propose: { intake: 500, freq: 3 } }, days: { usual: [5, 10], propose: 7 },
    child: { kgDay: [20, 30], freq: 3, propose: 25, minMonths: 0 } });
  def({ id: 'cotrimoxazole', name: 'Cotrimoxazole', re: /sulfamethoxazole/, combo: /trimethoprime/,
    adult: { intake: [800, 1600], perDay: [1600, 3200], freq: [2, 2], propose: { intake: 800, freq: 2 } }, days: { usual: [3, 14], propose: 5 } });

  /* ---------- Antiviraux, antifongiques ---------- */
  def({ id: 'valaciclovir', name: 'Valaciclovir', re: /valaciclovir/,
    adult: { intake: [500, 1000], perDay: [1000, 3000], freq: [2, 3], propose: { intake: 1000, freq: 3 } },
    days: { usual: [5, 10], propose: 7, by: [[/zona/, [7, 7], 7, 'zona : 7 jours'], [/herpes genital|genital/, [5, 10], 5, 'herpès génital : 5 à 10 jours']] },
    adapt: function (c, b, why) { if (c.egfr && c.egfr.months < 12 && c.egfr.value < 50) { b.perDay = [1000, 2000]; why.push('DFG ' + Math.round(c.egfr.value) + ' : réduire la posologie'); } } });
  def({ id: 'fluconazole', name: 'Fluconazole', re: /fluconazole/,
    adult: { intake: [50, 400], perDay: [50, 400], freq: [1, 1], propose: { intake: 150, freq: 1 } }, days: { usual: [1, 14], propose: 1 } });

  /* ---------- Corticoïdes, antiallergiques ---------- */
  def({ id: 'prednisolone', name: 'Prednisolone / prednisone', re: /prednisolone|prednisone/, single: true,
    adult: { intake: [20, 60], perDay: [20, 60], freq: [1, 2], propose: { intake: 40, freq: 1 } },
    days: { usual: [3, 14], propose: 5, by: [[/asthme|crise d asthme/, [5, 7], 5, 'exacerbation d\'asthme : 5 à 7 jours'], [/bpco/, [5, 5], 5, 'exacerbation de BPCO : 5 jours'], [/laryngite|croup/, [1, 3], 1, 'laryngite : 1 à 3 jours']] },
    child: { kgDay: [1, 2], freq: 1, propose: 1, minMonths: 0, maxIntakeMg: 60 } });
  def({ id: 'cetirizine', name: 'Cétirizine', re: /cetirizine/,
    adult: { intake: [10, 10], perDay: [10, 10], freq: [1, 1], propose: { intake: 10, freq: 1 } }, days: { usual: [1, 30], propose: 7, symptomatic: true },
    adapt: function (c, b, why) { if (c.egfr && c.egfr.months < 12 && c.egfr.value < 50) { b.perDay = [5, 5]; b.propose = { intake: 5, freq: 1 }; why.push('DFG ' + Math.round(c.egfr.value) + ' : 5 mg par jour'); } } });
  def({ id: 'loratadine', name: 'Loratadine', re: /loratadine/,
    adult: { intake: [10, 10], perDay: [10, 10], freq: [1, 1], propose: { intake: 10, freq: 1 } }, days: { usual: [1, 30], propose: 7, symptomatic: true } });

  /* ---------- Digestif ---------- */
  def({ id: 'ipp', name: 'Inhibiteur de la pompe à protons', re: /omeprazole|esomeprazole|pantoprazole|lansoprazole|rabeprazole/, single: true,
    adult: { intake: [10, 40], perDay: [15, 40], freq: [1, 2], propose: { intake: 20, freq: 1 } }, days: { usual: [28, 56], propose: 28, by: [[/reflux|rgo|pyrosis/, [28, 56], 28, 'reflux : 4 à 8 semaines'], [/ulcere/, [28, 56], 56, 'ulcère : 4 à 8 semaines'], [/aine|anti inflammatoire|gastroprotection/, [1, 3650], 28, 'gastroprotection : tant que dure le traitement à risque']] },
    adapt: function (c, b, why) { if (c.years >= 65 || c.takes('antiagregant') || c.takes('aod') || c.takes('avk') || c.takes('ains')) why.push('traitement à risque digestif : prise à 20 mg par jour souvent suffisante en prévention'); } });
  def({ id: 'metoclopramide', name: 'Métoclopramide', re: /metoclopramide/,
    adult: { intake: [10, 10], perDay: [10, 30], freq: [1, 3], propose: { intake: 10, freq: 3 } }, days: { usual: [1, 5], propose: 3, symptomatic: true },
    adapt: function (c, b, why) { if (c.years >= 75 || (c.egfr && c.egfr.months < 12 && c.egfr.value < 60)) { b.perDay = [5, 15]; why.push('sujet âgé ou DFG < 60 : demi-dose'); } } });
  def({ id: 'domperidone', name: 'Dompéridone', re: /domperidone/,
    adult: { intake: [10, 10], perDay: [10, 30], freq: [1, 3], propose: { intake: 10, freq: 3 } }, days: { usual: [1, 7], propose: 5, symptomatic: true } });
  def({ id: 'loperamide', name: 'Lopéramide', re: /loperamide/,
    adult: { intake: [2, 4], perDay: [2, 8], freq: [1, 4], propose: { intake: 2, freq: 3 } }, days: { usual: [1, 2], propose: 2, symptomatic: true } });
  def({ id: 'racecadotril', name: 'Racécadotril', re: /racecadotril/,
    adult: { intake: [100, 100], perDay: [300, 300], freq: [3, 3], propose: { intake: 100, freq: 3 } }, days: { usual: [1, 7], propose: 3, symptomatic: true },
    child: { kgDay: [4.5, 4.5], freq: 3, propose: 4.5, minMonths: 3 } });

  /* ---------- Cardiovasculaire, métabolique (traitements au long cours) ---------- */
  def({ id: 'metformine', name: 'Metformine', re: /metformine/, single: true,
    adult: { intake: [500, 1000], perDay: [500, 3000], freq: [1, 3], propose: { intake: 500, freq: 2 } }, days: null,
    adapt: function (c, b, why) {
      const e = c.egfr && c.egfr.months < 12 ? c.egfr.value : null;
      if (e != null && e < 45) { b.perDay = [500, 1000]; b.propose = { intake: 500, freq: 2 }; why.push('DFG ' + Math.round(e) + ' : 1 g par jour au maximum, arrêt sous 30'); }
      else if (e != null && e < 60) { b.perDay = [500, 2000]; why.push('DFG ' + Math.round(e) + ' : 2 g par jour au maximum'); }
    } });
  def({ id: 'atorvastatine', name: 'Atorvastatine', re: /atorvastatine/,
    adult: { intake: [10, 80], perDay: [10, 80], freq: [1, 1], propose: { intake: 20, freq: 1 } }, days: null });
  def({ id: 'rosuvastatine', name: 'Rosuvastatine', re: /rosuvastatine/,
    adult: { intake: [5, 40], perDay: [5, 40], freq: [1, 1], propose: { intake: 10, freq: 1 } }, days: null,
    adapt: function (c, b, why) { if (c.egfr && c.egfr.months < 12 && c.egfr.value < 30) { b.perDay = [5, 10]; why.push('DFG ' + Math.round(c.egfr.value) + ' : 10 mg par jour au maximum'); } } });
  def({ id: 'simvastatine', name: 'Simvastatine', re: /simvastatine/,
    adult: { intake: [10, 40], perDay: [10, 40], freq: [1, 1], propose: { intake: 20, freq: 1 } }, days: null });
  def({ id: 'ramipril', name: 'Ramipril', re: /ramipril/, single: true,
    adult: { intake: [1.25, 10], perDay: [1.25, 10], freq: [1, 2], propose: { intake: 5, freq: 1 } }, days: null,
    adapt: function (c, b, why) { if (c.senior || (c.egfr && c.egfr.months < 12 && c.egfr.value < 60)) { b.propose = { intake: 2.5, freq: 1 }; why.push('sujet âgé ou DFG < 60 : débuter à 2,5 mg par jour'); } } });
  def({ id: 'perindopril', name: 'Périndopril', re: /perindopril/, single: true,
    adult: { intake: [2, 10], perDay: [2, 10], freq: [1, 1], propose: { intake: 5, freq: 1 } }, days: null,
    adapt: function (c, b, why) { if (c.senior) { b.propose = { intake: 2.5, freq: 1 }; why.push('sujet âgé : débuter à 2,5 mg par jour'); } } });
  def({ id: 'amlodipine', name: 'Amlodipine', re: /amlodipine/, single: true,
    adult: { intake: [2.5, 10], perDay: [2.5, 10], freq: [1, 1], propose: { intake: 5, freq: 1 } }, days: null,
    adapt: function (c, b, why) { if (c.years >= 80) { b.propose = { intake: 2.5, freq: 1 }; why.push('plus de 80 ans : débuter à 2,5 mg par jour'); } } });
  def({ id: 'bisoprolol', name: 'Bisoprolol', re: /bisoprolol/, single: true,
    adult: { intake: [1.25, 10], perDay: [1.25, 10], freq: [1, 1], propose: { intake: 2.5, freq: 1 } }, days: null });
  def({ id: 'losartan', name: 'Losartan', re: /losartan/, single: true,
    adult: { intake: [25, 100], perDay: [25, 100], freq: [1, 2], propose: { intake: 50, freq: 1 } }, days: null });
  def({ id: 'valsartan', name: 'Valsartan', re: /valsartan/, single: true,
    adult: { intake: [40, 320], perDay: [40, 320], freq: [1, 2], propose: { intake: 80, freq: 1 } }, days: null });
  def({ id: 'indapamide', name: 'Indapamide', re: /indapamide/, single: true,
    adult: { intake: [1.5, 2.5], perDay: [1.5, 2.5], freq: [1, 1], propose: { intake: 1.5, freq: 1 } }, days: null });
  def({ id: 'furosemide', name: 'Furosémide', re: /furosemide/,
    adult: { intake: [20, 250], perDay: [20, 250], freq: [1, 2], propose: { intake: 40, freq: 1 } }, days: null });
  def({ id: 'spironolactone', name: 'Spironolactone', re: /spironolactone/,
    adult: { intake: [12.5, 100], perDay: [12.5, 200], freq: [1, 2], propose: { intake: 25, freq: 1 } }, days: null,
    adapt: function (c, b, why) { if (c.egfr && c.egfr.months < 12 && c.egfr.value < 30) why.push('DFG ' + Math.round(c.egfr.value) + ' : risque d\'hyperkaliémie, contrôler le potassium'); } });
  def({ id: 'aspirine', name: 'Aspirine (antiagrégant)', re: /acide acetylsalicylique|aspirine/, single: true,
    adult: { intake: [75, 160], perDay: [75, 160], freq: [1, 1], propose: { intake: 75, freq: 1 } }, days: null });
  def({ id: 'clopidogrel', name: 'Clopidogrel', re: /clopidogrel/,
    adult: { intake: [75, 75], perDay: [75, 75], freq: [1, 1], propose: { intake: 75, freq: 1 } }, days: null });
  def({ id: 'apixaban', name: 'Apixaban', re: /apixaban/,
    adult: { intake: [2.5, 5], perDay: [5, 10], freq: [2, 2], propose: { intake: 5, freq: 2 } }, days: null,
    adapt: function (c, b, why) {
      let crit = 0;
      if (c.years >= 80) crit++;
      if (c.weight && c.weight.value <= 60) crit++;
      const cr = c.bio && c.bio('creat');
      if (cr && cr.value != null && cr.months < 12 && cr.value >= 133) crit++;
      if (crit >= 2) { b.propose = { intake: 2.5, freq: 2 }; b.perDay = [5, 5]; why.push('fibrillation atriale : 2,5 mg deux fois par jour si au moins 2 critères parmi âge ≥ 80 ans, poids ≤ 60 kg, créatininémie ≥ 133 µmol/L (' + crit + ' retrouvé(s))'); }
      if (c.egfr && c.egfr.months < 12 && c.egfr.value < 15) why.push('DFG < 15 : apixaban non recommandé');
    } });
  def({ id: 'rivaroxaban', name: 'Rivaroxaban', re: /rivaroxaban/,
    adult: { intake: [15, 20], perDay: [15, 20], freq: [1, 1], propose: { intake: 20, freq: 1 } }, days: null,
    adapt: function (c, b, why) { if (c.egfr && c.egfr.months < 12 && c.egfr.value >= 15 && c.egfr.value < 50) { b.propose = { intake: 15, freq: 1 }; b.intake = [15, 15]; why.push('fibrillation atriale, DFG ' + Math.round(c.egfr.value) + ' : 15 mg par jour au cours du repas'); } } });
  def({ id: 'levothyroxine', name: 'Lévothyroxine', re: /levothyroxine/, single: true,
    adult: { intake: [25, 300], perDay: [25, 300], freq: [1, 1], propose: { intake: 75, freq: 1 }, unit: 'µg' }, days: null,
    adapt: function (c, b, why) {
      if (c.senior || c.has('coronaropathie') || c.has('ic') || c.has('fa')) { b.propose = { intake: 25, freq: 1 }; why.push('sujet âgé ou cardiopathie : débuter à 25 µg par jour, augmenter par paliers de 12,5 à 25 µg toutes les 4 à 6 semaines'); }
      else if (c.weight) { const TAB = [25, 50, 75, 88, 100, 112, 125, 137, 150, 175, 200]; const want = c.weight.value * 1.6; const mcg = TAB.reduce(function (a, x) { return Math.abs(x - want) < Math.abs(a - want) ? x : a; }, 25); b.propose = { intake: mcg, freq: 1 }; why.push('1,6 µg/kg/jour pour ' + f1(c.weight.value) + ' kg, à ajuster sur la TSH à 6-8 semaines'); }
    } });
  def({ id: 'allopurinol', name: 'Allopurinol', re: /allopurinol/,
    adult: { intake: [100, 300], perDay: [100, 300], freq: [1, 1], propose: { intake: 100, freq: 1 } }, days: null,
    adapt: function (c, b, why) { why.push('débuter à 100 mg par jour (50 mg si DFG < 30), augmenter tous les mois jusqu\'à l\'uricémie cible < 360 µmol/L (300 si goutte sévère)'); } });
  def({ id: 'colchicine', name: 'Colchicine', re: /colchicine/, single: true,
    adult: { intake: [0.5, 1], perDay: [1, 3], freq: [1, 3], propose: { intake: 0.5, freq: 3 } }, days: { usual: [1, 7], propose: 3 },
    adapt: function (c, b, why) { if (c.egfr && c.egfr.months < 12 && c.egfr.value < 60) { b.perDay = [0.5, 1]; why.push('DFG ' + Math.round(c.egfr.value) + ' : dose réduite (risque de toxicité neuromusculaire)'); } if (c.senior) why.push('sujet âgé : réduire la dose'); } });

  /* ---------- Psychotropes, neurologie ---------- */
  def({ id: 'sertraline', name: 'Sertraline', re: /sertraline/,
    adult: { intake: [25, 200], perDay: [25, 200], freq: [1, 1], propose: { intake: 50, freq: 1 } }, days: null,
    adapt: function (c, b, why) { why.push('débuter à 25-50 mg par jour, évaluer à 2-4 semaines, traiter au moins 6 mois après rémission'); } });
  def({ id: 'escitalopram', name: 'Escitalopram', re: /escitalopram/,
    adult: { intake: [5, 20], perDay: [5, 20], freq: [1, 1], propose: { intake: 10, freq: 1 } }, days: null,
    adapt: function (c, b, why) { if (c.years >= 65) { b.perDay = [5, 10]; b.propose = { intake: 5, freq: 1 }; why.push('plus de 65 ans : 5 à 10 mg par jour au maximum (allongement du QT)'); } } });
  def({ id: 'zolpidem', name: 'Zolpidem', re: /zolpidem/,
    adult: { intake: [5, 10], perDay: [5, 10], freq: [1, 1], propose: { intake: 10, freq: 1 } }, days: { usual: [1, 28], propose: 14, max: 28, label: '4 semaines au maximum' },
    adapt: function (c, b, why) { if (c.senior || c.female) { b.perDay = [5, 5]; b.propose = { intake: 5, freq: 1 }; why.push(c.senior ? 'sujet âgé : 5 mg' : 'femme : 5 mg recommandé (risque de somnolence résiduelle)'); } } });
  def({ id: 'zopiclone', name: 'Zopiclone', re: /zopiclone/,
    adult: { intake: [3.75, 7.5], perDay: [3.75, 7.5], freq: [1, 1], propose: { intake: 7.5, freq: 1 } }, days: { usual: [1, 28], propose: 14, max: 28, label: '4 semaines au maximum' },
    adapt: function (c, b, why) { if (c.senior) { b.perDay = [3.75, 3.75]; b.propose = { intake: 3.75, freq: 1 }; why.push('sujet âgé : 3,75 mg'); } } });
  def({ id: 'alprazolam', name: 'Alprazolam', re: /alprazolam/,
    adult: { intake: [0.25, 1], perDay: [0.5, 3], freq: [1, 3], propose: { intake: 0.25, freq: 3 } }, days: { usual: [1, 84], propose: 28, max: 84, label: '12 semaines au maximum' },
    adapt: function (c, b, why) { if (c.senior) { b.perDay = [0.25, 1.5]; why.push('sujet âgé : demi-dose'); } } });
  def({ id: 'lorazepam', name: 'Lorazépam', re: /lorazepam/,
    adult: { intake: [0.5, 2.5], perDay: [1, 4], freq: [1, 3], propose: { intake: 1, freq: 2 } }, days: { usual: [1, 84], propose: 28, max: 84, label: '12 semaines au maximum' },
    adapt: function (c, b, why) { if (c.senior) { b.perDay = [0.5, 2]; why.push('sujet âgé : demi-dose'); } } });
  def({ id: 'bromazepam', name: 'Bromazépam', re: /bromazepam/,
    adult: { intake: [1.5, 6], perDay: [3, 12], freq: [1, 3], propose: { intake: 3, freq: 2 } }, days: { usual: [1, 84], propose: 28, max: 84, label: '12 semaines au maximum' } });
  def({ id: 'hydroxyzine', name: 'Hydroxyzine', re: /hydroxyzine/,
    adult: { intake: [12.5, 100], perDay: [25, 100], freq: [1, 3], propose: { intake: 25, freq: 2 } }, days: { usual: [1, 28], propose: 14, symptomatic: true },
    adapt: function (c, b, why) { if (c.senior) { b.perDay = [12.5, 50]; why.push('sujet âgé : 50 mg par jour au maximum (allongement du QT)'); } } });
  def({ id: 'gabapentine', name: 'Gabapentine', re: /gabapentine/,
    adult: { intake: [100, 1200], perDay: [300, 3600], freq: [1, 3], propose: { intake: 300, freq: 1 } }, days: null,
    adapt: function (c, b, why) { why.push('débuter à 300 mg par jour, augmenter progressivement'); if (c.egfr && c.egfr.months < 12 && c.egfr.value < 60) { b.perDay = [100, 1800]; why.push('DFG ' + Math.round(c.egfr.value) + ' : adapter à la clairance'); } } });
  def({ id: 'pregabaline', name: 'Prégabaline', re: /pregabaline/,
    adult: { intake: [25, 300], perDay: [50, 600], freq: [1, 3], propose: { intake: 75, freq: 2 } }, days: null,
    adapt: function (c, b, why) { if (c.egfr && c.egfr.months < 12 && c.egfr.value < 60) { b.perDay = [25, 300]; b.propose = { intake: 75, freq: 1 }; why.push('DFG ' + Math.round(c.egfr.value) + ' : 25 à 300 mg par jour'); } } });
  def({ id: 'tamsulosine', name: 'Tamsulosine', re: /tamsulosine/,
    adult: { intake: [0.4, 0.4], perDay: [0.4, 0.4], freq: [1, 1], propose: { intake: 0.4, freq: 1 } }, days: null });
  def({ id: 'sildenafil', name: 'Sildénafil', re: /sildenafil/,
    adult: { intake: [25, 100], perDay: [25, 100], freq: [1, 1], propose: { intake: 50, freq: 1 } }, days: { usual: [1, 365], propose: 30, onDemand: true },
    adapt: function (c, b, why) { if (c.years >= 65 || (c.egfr && c.egfr.months < 12 && c.egfr.value < 30)) { b.propose = { intake: 25, freq: 1 }; why.push('plus de 65 ans ou DFG < 30 : débuter à 25 mg ; interdit avec dérivés nitrés'); } } });

  function entryFor(subs) {
    const names = subs.map(function (s) { return norm(s.n); });
    const joined = names.join(' ');
    let best = null;
    ENTRIES.forEach(function (e) {
      if (!e.re.test(joined)) return;
      if (e.combo) { if (!e.combo.test(joined)) return; }
      else if (subs.length > 1 && e.single !== false && !/associ/.test(joined) && names.length > 1) return; // associations non gérées
      if (!best || (e.combo && !best.combo)) best = e;
    });
    return best;
  }

  /* ---------- Calculs sur la ligne ---------- */
  function mgPerUnit(line, sub) {
    const s = line.schedule;
    const u = s && P.UNITS[s.unit];
    if (u && u.kind === 'mass') return u.mg;
    const st = P.parseStrength(sub), ref = P.parseRef(sub && sub.r);
    if (!st || !ref) return null;
    const su = P.UNITS[st.unit];
    if (!su || su.kind !== 'mass') return null;
    return st.value * su.mg / ref.qty;
  }

  function intakesPerDay(s) {
    if (!s) return null;
    if (s.mode === 'perday') return s.perDay;
    if (s.mode === 'slots') return Object.keys(s.slots).filter(function (k) { return s.slots[k] > 0; }).length;
    if (s.mode === 'interval') return s.intervalH ? 24 / s.intervalH : null;
    return null;
  }
  function maxIntakeQty(s) {
    if (s.mode === 'slots') return Math.max.apply(null, Object.keys(s.slots).map(function (k) { return s.slots[k]; }));
    return s.qty;
  }

  function ctxOf(patient, opts) { return C.buildContext(patient, { today: opts && opts.today, motif: opts && opts.motif }); }

  /* Bornes adaptées au patient : { intake, perDay, freq, propose, minGapH, why[] } */
  function baseFor(e, ctx) {
    const why = [];
    const b = { intake: e.adult.intake.slice(), perDay: e.adult.perDay.slice(), freq: e.adult.freq.slice(), propose: Object.assign({}, e.adult.propose) };
    if (e.adapt) { try { e.adapt(ctx, b, why); } catch (_) { /* adaptation défaillante : bornes de base */ } }
    if (e.adult.unit === 'µg') { // valeurs de la table en µg, calculs en mg
      b.intake = b.intake.map(function (x) { return x / 1000; }); b.perDay = b.perDay.map(function (x) { return x / 1000; });
      b.propose = { intake: b.propose.intake / 1000, freq: b.propose.freq };
    }
    b.why = why;
    return b;
  }

  function daysFor(e, motif) {
    if (!e.days) return null;
    const m = norm(motif || '');
    const r = { usual: e.days.usual.slice(), propose: e.days.propose, label: e.days.label || null, symptomatic: !!e.days.symptomatic, max: e.days.max || null, reason: null, freq: null };
    (e.days.by || []).forEach(function (x) {
      if (x[0].test(m)) { r.usual = x[1].slice(); r.propose = x[2]; r.reason = x[3] || null; if (x[4]) r.freq = x[4]; }
    });
    return r;
  }

  /* Texte de posologie pour le champ de saisie : unités entières ou demi-unités si la dose s'y prête, sinon en mg. */
  function posoString(intakeMg, freq, days, sub, unit) {
    const st = P.parseStrength(sub), ref = P.parseRef(sub && sub.r);
    let dose = null;
    if (st && !ref || (st && ref && ref.qty === 1 && /un|1/.test(String(sub.r || '1')))) {
      const su = P.UNITS[st.unit];
      if (su && su.kind === 'mass') {
        const per = st.value * su.mg;
        const u = intakeMg / per;
        if (u >= 0.5 && Math.abs(u * 2 - Math.round(u * 2)) < 0.001) dose = String(Math.round(u * 2) / 2).replace('.', ',');
      }
    }
    if (dose == null) {
      dose = unit === 'µg' ? String(Math.round(intakeMg * 1000 * 100) / 100).replace('.', ',') + ' µg' : (intakeMg >= 1000 && intakeMg % 1000 === 0) ? (intakeMg / 1000) + ' g' : String(Math.round(intakeMg * 100) / 100).replace('.', ',') + ' mg';
    }
    return dose + ' x ' + freq + '/j' + (days ? ' pendant ' + days + (days === 1 ? ' jour' : ' jours') : '');
  }

  function mainSub(line) { return (line.drug && line.drug.s && line.drug.s[0]) || null; }

  /* Proposition de posologie et de durée pour une ligne de médicament. */
  function propose(line, patient, opts) {
    const subs = (line.drug && line.drug.s) || [];
    if (!subs.length) return null;
    const e = entryFor(subs);
    if (!e) return null;
    const sub = subs[0];
    const ctx = ctxOf(patient, opts);
    const motif = (opts && opts.motif) || '';
    const why = [];
    const dy = daysFor(e, motif);
    let intake, freq, kind = 'adulte';
    const b = baseFor(e, ctx);
    why.push.apply(why, b.why);
    const show = function (mg) { return e.adult.unit === 'µg' ? f1(mg * 1000) + ' µg' : mgTxt(mg); };
    if (ctx.child && e.child && ctx.weight) {
      const k = e.child;
      if (k.minMonths && ctx.months != null && ctx.months < k.minMonths) { return { known: true, name: e.name, poso: '', text: '', durationDays: null, why: [e.name + ' : non recommandé avant ' + k.minMonths + ' mois'], blocked: true }; }
      let kgDay = k.propose, kfreq = k.freq;
      (k.by || []).forEach(function (x) { if (x[0].test(norm(motif))) { kgDay = x[1]; if (x[2]) kfreq = x[2]; } });
      freq = kfreq;
      let perIntake = kgDay * ctx.weight.value / freq;
      if (k.maxIntakeMg) perIntake = Math.min(perIntake, k.maxIntakeMg / (freq === 1 ? 1 : 1));
      intake = Math.round(perIntake / 5) * 5 || Math.round(perIntake * 10) / 10;
      kind = 'enfant';
      why.push('enfant de ' + f1(ctx.weight.value) + ' kg : ' + f1(kgDay) + ' mg/kg/jour en ' + freq + ' prise' + (freq > 1 ? 's' : ''));
    } else if (ctx.child && e.child && !ctx.weight) {
      return { known: true, name: e.name, poso: '', text: '', durationDays: dy ? dy.propose : null, why: ['enfant : poids non renseigné, posologie en mg/kg impossible à calculer (saisissez le poids dans les constantes)'], needWeight: true };
    } else if (ctx.child && !e.child) {
      return { known: true, name: e.name, poso: '', text: '', durationDays: null, why: [e.name + ' : pas de posologie pédiatrique intégrée, voir la fiche du médicament'], noChild: true };
    } else {
      intake = b.propose.intake;
      freq = (dy && dy.freq && dy.freq.freq) || b.propose.freq;
      if (dy && dy.freq && dy.freq.intake) intake = dy.freq.intake;
    }
    const durationDays = dy ? dy.propose : null;
    const poso = posoString(intake, freq, durationDays, sub, e.adult.unit);
    const text = e.name + ' : ' + show(intake) + ' par prise, ' + freq + ' fois par jour' + (durationDays ? ', ' + durationDays + (durationDays === 1 ? ' jour' : ' jours') : ', au long cours');
    if (dy && dy.reason) why.push(dy.reason);
    return { known: true, name: e.name, poso: poso, text: text, intakeMg: intake, freq: freq, durationDays: durationDays, why: why, kind: kind };
  }

  /* Alertes : posologie ou durée inhabituelle, avec explication. */
  function check(line, patient, opts) {
    const out = [];
    const subs = (line.drug && line.drug.s) || [];
    const s = line.schedule;
    if (!subs.length || !s) return out;
    const e = entryFor(subs);
    if (!e) return out;
    const sub = subs[0];
    const ctx = ctxOf(patient, opts);
    const motif = (opts && opts.motif) || '';
    const mpu = mgPerUnit(line, sub);
    const al = function (id, sev, title, detail) { out.push({ id: id, severity: sev, title: title, detail: detail }); };
    const mgTxt = function (mg) { return e.adult.unit === 'µg' ? f1(mg * 1000) + ' µg' : mgTxtBase(mg); };
    const b = baseFor(e, ctx);
    const dy = daysFor(e, motif);
    const nIn = intakesPerDay(s);
    const dq = P.dailyQty(s);
    const prop = propose(line, patient, opts);
    const hint = prop && prop.poso ? ' Posologie habituelle proposée : ' + prop.poso + '.' : '';
    const ctxWhy = b.why.length ? ' Éléments pris en compte : ' + b.why.join(' ; ') + '.' : '';

    if (mpu != null && dq != null && !s.prn) {
      const day = dq * mpu;
      const peak = maxIntakeQty(s) * mpu;
      const unit = e.adult.unit === 'µg' ? 'µg' : 'mg';
      if (ctx.child && e.child && ctx.weight) {
        const lo = e.child.kgDay[0] * ctx.weight.value, hi = e.child.kgDay[1] * ctx.weight.value;
        const perKg = day / ctx.weight.value;
        if (day > hi * 1.15) al('u-enfant-haut', 'warning', 'Dose par kilo supérieure à l\'usuelle : ' + e.name, 'Dose saisie : ' + mgTxt(day) + ' par jour, soit ' + f1(perKg) + ' mg/kg/jour pour ' + f1(ctx.weight.value) + ' kg. La dose usuelle chez l\'enfant est de ' + f1(e.child.kgDay[0]) + ' à ' + f1(e.child.kgDay[1]) + ' mg/kg/jour (' + mgTxt(lo) + ' à ' + mgTxt(hi) + ' par jour).' + hint);
        else if (day < lo * 0.7) al('u-enfant-bas', 'warning', 'Dose par kilo inférieure à l\'usuelle : ' + e.name, 'Dose saisie : ' + mgTxt(day) + ' par jour, soit ' + f1(perKg) + ' mg/kg/jour pour ' + f1(ctx.weight.value) + ' kg, en dessous de la dose usuelle de ' + f1(e.child.kgDay[0]) + ' à ' + f1(e.child.kgDay[1]) + ' mg/kg/jour (risque d\'inefficacité).' + hint);
      } else if (!ctx.child) {
        if (peak > e.adult.intake[1] * 1.001 && peak > b.intake[1] * 1.001) al('u-prise-haute', 'warning', 'Dose par prise supérieure à l\'usuelle : ' + e.name, 'Dose par prise saisie : ' + mgTxt(peak) + (unit === 'µg' ? '' : '') + '. La dose usuelle est de ' + mgTxt(b.intake[0]) + ' à ' + mgTxt(b.intake[1]) + ' par prise.' + ctxWhy + hint);
        if (day > b.perDay[1] * 1.001) al('u-jour-haut', 'warning', 'Dose journalière supérieure à l\'usuelle : ' + e.name, 'Dose journalière saisie : ' + mgTxt(day) + '. La fourchette usuelle' + (b.perDay[1] < e.adult.perDay[1] ? ' pour ce patient' : '') + ' est de ' + mgTxt(b.perDay[0]) + ' à ' + mgTxt(b.perDay[1]) + ' par jour.' + ctxWhy + hint);
        else if (day < b.perDay[0] * 0.5 && !(e.id === 'levothyroxine' || e.id === 'allopurinol' || e.id === 'gabapentine' || e.id === 'sertraline' || e.id === 'ramipril' || e.id === 'bisoprolol')) al('u-jour-bas', 'info', 'Dose journalière inférieure à l\'usuelle : ' + e.name, 'Dose journalière saisie : ' + mgTxt(day) + ', alors que la fourchette usuelle est de ' + mgTxt(b.perDay[0]) + ' à ' + mgTxt(b.perDay[1]) + ' par jour. Possible si titration, fragilité ou indication particulière.' + ctxWhy + hint);
      }
      if (nIn != null && !ctx.child && nIn > e.adult.freq[1] + 0.001) al('u-rythme', 'warning', 'Rythme des prises inhabituel : ' + e.name, nIn + ' prise' + (nIn > 1 ? 's' : '') + ' par jour saisie' + (nIn > 1 ? 's' : '') + '. Le rythme usuel est de ' + (e.adult.freq[0] === e.adult.freq[1] ? e.adult.freq[0] : e.adult.freq[0] + ' à ' + e.adult.freq[1]) + ' prise' + (e.adult.freq[1] > 1 ? 's' : '') + ' par jour.' + hint);
      if (b.minGapH && s.mode === 'interval' && s.intervalH < b.minGapH) al('u-intervalle', 'warning', 'Intervalle entre les prises trop court : ' + e.name, 'Intervalle saisi : ' + s.intervalH + ' heures, minimum recommandé ' + b.minGapH + ' heures pour ce patient.' + ctxWhy);
    }

    if (dy) {
      const d = s.durationDays;
      const reason = dy.reason ? ' (' + dy.reason + ')' : '';
      if (d == null) {
        if (!dy.symptomatic && !(dy.onDemand)) al('u-duree-absente', 'info', 'Durée non précisée : ' + e.name, 'Aucune durée de traitement n\'est indiquée. Durée usuelle : ' + (dy.label || (dy.usual[0] === dy.usual[1] ? dy.usual[0] + ' jours' : dy.usual[0] + ' à ' + dy.usual[1] + ' jours')) + reason + '.' + hint);
      } else {
        if (d > dy.usual[1] * 1.0001) al('u-duree-longue', dy.max && d > dy.max ? 'warning' : 'info', 'Durée plus longue que l\'usuelle : ' + e.name, 'Durée saisie : ' + d + ' jours. Durée usuelle : ' + (dy.usual[0] === dy.usual[1] ? dy.usual[0] : dy.usual[0] + ' à ' + dy.usual[1]) + ' jours' + reason + (dy.label ? ' (' + dy.label + ')' : '') + '. Une durée plus longue augmente les effets indésirables sans bénéfice établi, sauf situation particulière.' + hint);
        else if (d < dy.usual[0] * 0.999 && !dy.symptomatic) al('u-duree-courte', 'warning', 'Durée plus courte que l\'usuelle : ' + e.name, 'Durée saisie : ' + d + ' jour' + (d > 1 ? 's' : '') + '. Durée usuelle : ' + (dy.usual[0] === dy.usual[1] ? dy.usual[0] : dy.usual[0] + ' à ' + dy.usual[1]) + ' jours' + reason + '. Une durée trop courte expose à l\'échec thérapeutique.' + hint);
      }
    }
    if (prop && prop.blocked) al('u-age', 'warning', e.name + ' : âge', prop.why.join(' '));
    return out;
  }

  /* ---------- Enregistrement dans les règles de prescription ---------- */
  if (R && R.register && !R.RULES.some(function (r) { return r.id === 'usual-dose'; })) {
    R.register({
      id: 'usual-dose',
      label: 'Posologie ou durée inhabituelle',
      check: function (c) {
        try { return check(c.line, c.patient, { today: c.today, motif: (c.rx && c.rx.motif) || '' }); } catch (_) { return []; }
      },
    });
  }

  return { propose: propose, check: check, ENTRIES: ENTRIES, entryFor: entryFor };
});
