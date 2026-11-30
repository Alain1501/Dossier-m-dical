/*
 * Adaptation des antibiotiques à la fonction rénale (adulte non dialysé).
 * Source : fiche RecoMédicales « Adaptation des antibiotiques à la fonction rénale » (Omedit Pays de la Loire, v2.3).
 * Ajoute une mention à toute prescription d'antibiotique lorsque le DFG est inférieur à 60 mL/min/1,73 m².
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./antibio-renal'));
  else factory(root.DMCare, root.DMAntibioRenal);
})(typeof self !== 'undefined' ? self : this, function (C, DATA) {
  'use strict';
  if (!C || !C.addRxNote || !DATA || C._antibioRenal) return C;
  C._antibioRenal = true;
  const norm = C.norm;
  // [expression sur libellé et substance normalisés, clé du tableau], du plus spécifique au plus général
  const MAP = [
    [/clavulan/, 'Amoxicilline + acide clavulanique'], [/amoxicilline/, 'Amoxicilline'], [/cloxacilline/, 'Cloxacilline'],
    [/phenoxymethyl|penicilline v/, 'Phénoxyméthyl-pénicilline'], [/benzathine/, 'Benzathine benzylpénicilline'], [/pivmecillinam/, 'Pivmécillinam'],
    [/cefixime/, 'Céfixime'], [/cefpodoxime/, 'Cefpodoxime (proxétil)'], [/cefalexine|cephalexine/, 'Céfalexine'], [/cefadroxil/, 'Céfadroxil'],
    [/cefuroxime/, 'Céfuroxime'], [/ceftriaxone/, 'Ceftriaxone'], [/ciprofloxacine/, 'Ciprofloxacine'], [/levofloxacine/, 'Lévofloxacine'],
    [/ofloxacine/, 'Ofloxacine'], [/moxifloxacine/, 'Moxifloxacine'], [/metronidazole/, 'Métronidazole'], [/azithromycine/, 'Azithromycine'],
    [/pristinamycine/, 'Pristinamycine'], [/cotrimoxazole|sulfamethoxazole/, 'Cotrimoxazole'], [/doxycycline/, 'Doxycycline'],
    [/fosfomycine/, 'Fosfomycine trométamol'], [/nitrofurantoine/, 'Nitrofurantoïne'],
  ];
  function stage(v) { return v >= 90 ? 'stage_1' : v >= 60 ? 'stage_2' : v >= 30 ? 'stage_3' : v >= 15 ? 'stage_4' : 'stage_5'; }
  const STAGE_LABEL = { stage_3: 'IRC modérée (30-59)', stage_4: 'IRC sévère (15-29)', stage_5: 'IRC terminale (< 15)' };
  const NOADAPT = /pas d.?adaptation/i;
  const CI = /contre.?indiqu|deconseill/;

  C.addRxNote(function (ctx, rx) {
    if (!ctx.adult || !ctx.egfr || ctx.egfr.value == null || ctx.egfr.value >= 60) return;
    const key = norm((rx.label || '') + ' ' + (rx.sub || ''));
    const hit = MAP.find(function (m) { return m[0].test(key); });
    if (!hit) return;
    const entry = DATA[hit[1]];
    if (!entry) return;
    const st = stage(ctx.egfr.value);
    const routes = Object.keys(entry);
    const route = routes.find(function (r) { return /PO/.test(r); }) || routes[0];
    const regimes = entry[route] || {};
    const lines = [];
    let ci = false;
    Object.keys(regimes).slice(0, 4).forEach(function (reg) {
      const v = regimes[reg][st];
      if (!v) return;
      if (CI.test(norm(v))) ci = true;
      lines.push(NOADAPT.test(v) ? null : reg + ' : ' + v);
    });
    const useful = lines.filter(Boolean);
    if (!useful.length) return;
    const msg = (ci ? 'ATTENTION, fonction rénale : ' : 'Adapter à la fonction rénale : ') + 'DFG ' + Math.round(ctx.egfr.value) + ' mL/min (' + STAGE_LABEL[st] + '). ' + hit[1] + ' (' + route + ') ' + useful.join(' ; ') + '. Source : Omedit Pays de la Loire.';
    rx.renal = msg;
    rx.renalCI = ci;
    rx.note = (rx.note ? rx.note + ' ' : '') + msg;
  });
  return C;
});
